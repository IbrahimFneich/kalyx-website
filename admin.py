#!/usr/bin/env python3
"""The Our work admin, run on this computer. A test build with no sign-in, so it listens on 127.0.0.1 only.

    python3 admin.py              builds the site and serves it, with the admin at http://127.0.0.1:8170/admin/
    python3 admin.py --port 8171  the same on another port
    python3 admin.py --check      tries the save rules on a throwaway copy of the content and prints PASS or FAIL

Saving in the admin rewrites the cases, the three picks on Home and the client list in content/en.json and
content/ar.json, rebuilds _site/ and runs the site's own checks. A save that would break the site is undone.
Standard library only.
"""
import argparse
import contextlib
import copy
import hmac
import http.server
import io
import json
import pathlib
import re
import secrets
import shutil
import sys
import tempfile
import threading

import build
import check

ROOT = pathlib.Path(__file__).resolve().parent
LANGS = ("en", "ar")
LANGUAGE = {"en": "English", "ar": "Arabic"}
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
LIMITS = {"name": 80, "areasText": 240, "levelsText": 160, "resultLine": 200, "client": 200, "challenge": 500,
          "delivered": 1200, "result": 500, "testimonial": 600}
FIELD = {"name": "Name", "areasText": "Service areas line", "levelsText": "Levels line", "resultLine": "Result in one line",
         "client": "Client", "challenge": "Challenge", "delivered": "What we delivered", "result": "Result",
         "testimonial": "Client testimonial"}
MOST_CASES, MOST_SECTORS, MOST_BYTES = 60, 30, 512 * 1024
BLANK_TIP = "Fill this in. Not known yet? Write it in [square brackets]."
LOCK = threading.Lock()


def read(root):
    return {lang: json.loads((root / "content" / f"{lang}.json").read_text(encoding="utf-8")) for lang in LANGS}


def write(root, content):
    """The same layout the files already have, so a save changes only the lines it means to."""
    for lang in LANGS:
        path = root / "content" / f"{lang}.json"
        fresh = path.with_suffix(".json.new")
        fresh.write_text(json.dumps(content[lang], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        fresh.replace(path)


def tidy(doc):
    """One line per text, no stray spaces. Raises on anything that is not the shape the admin sends."""
    def text(value):
        if not isinstance(value, str):
            raise ValueError("a text is missing")
        return re.sub(r"\s+", " ", value).strip()

    def whole(value):
        if not isinstance(value, int) or isinstance(value, bool):
            raise ValueError("a number is missing")
        return value

    cases = [{"id": whole(item["id"]), "slug": text(item["slug"]), "hidden": item["hidden"] is True,
              "areas": [whole(i) for i in item["areas"]], "levels": [whole(i) for i in item["levels"]],
              **{lang: {key: text(item[lang][key]) for key in build.CASE_TEXT} for lang in LANGS}}
             for item in doc["cases"]]
    clients = [{lang: {"sector": text(group[lang]["sector"]), "names": text(group[lang]["names"])} for lang in LANGS}
               for group in doc["clients"]]
    return {"cases": cases, "selected": [whole(i) for i in doc["selected"]], "clients": clients}


def problems(doc, raw):
    """Why this state cannot go on the site: a list of {where, field, title, message}. Empty when it can."""
    found = []

    def no(where, field, title, message):
        found.append({"where": where, "field": field, "title": title, "message": message})

    cases, before = doc["cases"], {case["id"]: case["slug"] for case in raw["en"]["cases"]}
    area_ids, level_ids = {area["id"] for area in raw["en"]["areas"]}, set(range(1, len(raw["en"]["levels"]) + 1))
    if not 1 <= len(cases) <= MOST_CASES or len(doc["clients"]) > MOST_SECTORS:
        return [{"where": "site", "field": "", "title": "The lists", "message": f"Keep 1 to {MOST_CASES} cases and at most {MOST_SECTORS} sectors."}]
    if len({case["id"] for case in cases}) != len(cases) or any(case["id"] < 1 for case in cases):
        return [{"where": "site", "field": "", "title": "The cases", "message": "Two cases share one number. Reload the admin and try again."}]
    for case in cases:
        where, name = f"case:{case['id']}", case["en"]["name"] or case["ar"]["name"] or "New case"
        slug = case["slug"]
        if case["id"] in before and slug != before[case["id"]]:
            no(where, "slug", f"{name}, page address", "The address of a saved case cannot change: links to it would break.")
        elif not SLUG.fullmatch(slug) or len(slug) > 60:
            no(where, "slug", f"{name}, page address", "Use small letters, digits and single hyphens, such as hospital-group.")
        elif sum(other["slug"] == slug for other in cases) > 1:
            no(where, "slug", f"{name}, page address", "Another case already has this address.")
        for kind, allowed, label in (("areas", area_ids, "service area"), ("levels", level_ids, "level")):
            picked = case[kind]
            if not picked or len(set(picked)) != len(picked) or not set(picked) <= allowed:
                no(where, kind, f"{name}, {label}s", f"Tick at least one {label}.")
        for lang in LANGS:
            for key in build.CASE_TEXT:
                value, title = case[lang][key], f"{name}, {LANGUAGE[lang]}, {FIELD[key]}"
                if len(value) > LIMITS[key]:
                    no(where, f"{lang}.{key}", title, f"Keep it under {LIMITS[key]} characters. It has {len(value)}.")
                elif key == "name" and re.search(r"[\[\]]", value):
                    no(where, f"{lang}.{key}", title, "A name cannot hold a blank: it is also the page's title.")
                elif not value and key != "testimonial":
                    no(where, f"{lang}.{key}", title, "Fill in the name." if key == "name" else BLANK_TIP)
            if not case[lang]["testimonial"] and case["ar" if lang == "en" else "en"]["testimonial"]:
                no(where, f"{lang}.testimonial", f"{name}, {LANGUAGE[lang]}, {FIELD['testimonial']}",
                   "The other language has a testimonial. Write it here too, or clear both.")
    shown = [case["id"] for case in cases if not case["hidden"]]
    if not shown:
        no("site", "", "The cases", "At least one case stays on the site.")
    picks = doc["selected"]
    if not 1 <= len(picks) <= 3 or len(set(picks)) != len(picks) or not set(picks) <= set(shown):
        no("home", "selected", "Selected work on Home", "Pick one to three different cases that are not hidden.")
    for i, group in enumerate(doc["clients"]):
        for lang in LANGS:
            for key, label in (("sector", "sector name"), ("names", "client names")):
                value = group[lang][key]
                if not value or len(value) > 300:
                    no("clients", f"{i}.{lang}.{key}", f"Our clients, sector {i + 1}, {LANGUAGE[lang]}",
                       f"Fill in the {label}, in at most 300 characters.")
    return found


def merged(raw, doc):
    """The two content files with the admin's state written in. Nothing else in them is touched."""
    out = copy.deepcopy(raw)
    for lang in LANGS:
        c, cases = out[lang], []
        for item in doc["cases"]:
            text = item[lang]
            case = {"id": item["id"], "slug": item["slug"], "name": text["name"], "areas": item["areas"],
                    "areasText": text["areasText"], "levels": item["levels"], "levelsText": text["levelsText"],
                    **{key: text[key] for key in ("resultLine", "client", "challenge", "delivered", "result", "testimonial")}}
            if item["hidden"]:
                case["hidden"] = True
            cases.append(case)
        c["cases"] = cases
        c["home"]["work"]["selected"] = doc["selected"]
        if doc["clients"]:
            c["work"]["clients"]["groups"] = [group[lang] for group in doc["clients"]]
        else:
            c["work"]["clients"].pop("groups", None)
    return out


def rebuild(root):
    """Builds the site in root and runs its checks. Returns (passed, what the build and the checks printed)."""
    build.ROOT, build.OUT, check.SITE = root, root / "_site", root / "_site"
    printed = io.StringIO()
    with contextlib.redirect_stdout(printed):
        build.build("/")
        passed = check.structure() and check.admin()
    return passed, [line for line in printed.getvalue().splitlines() if line.strip()]


def save(root, doc):
    """Checks the state, writes both files, rebuilds and checks the site. Returns (True, state, pages) or (False, problems)."""
    try:
        doc = tidy(doc)
    except (KeyError, TypeError, ValueError):
        return False, [{"where": "site", "field": "", "title": "The admin", "message": "This is not a state the admin sends. Reload the page."}]
    raw = read(root)
    found = problems(doc, raw)
    if found:
        return False, found
    try:
        write(root, merged(raw, doc))
        passed, lines = rebuild(root)
    except Exception as error:                              # a build that cannot finish must not leave the files changed
        passed, lines = False, [f"{type(error).__name__}: {error}"]
    if not passed:
        write(root, raw)
        rebuild(root)
        bad = [line for line in lines if ":" in line and not line.startswith(("en:", "ar:", "structure:", "admin:"))]
        return False, [{"where": "site", "field": "", "title": "The site's own check", "message": line} for line in bad or lines]
    return True, build.admin_state(read(root)), sum(1 for lang in LANGS for _ in (root / "_site" / lang).rglob("*.html"))


def handler(root, token, hosts):
    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(root / "_site"), **kwargs)

        def log_message(self, pattern, *args):              # only saves are worth a line
            pass

        def end_headers(self):
            self.send_header("Cache-Control", "no-store")   # the pages change under this server on every save
            super().end_headers()

        def answer(self, code, body, kind="application/json"):
            data = body if isinstance(body, bytes) else json.dumps(body, ensure_ascii=False).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", f"{kind}; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def known_host(self):                               # a web page elsewhere must not reach this server by name tricks
            return self.headers.get("Host", "") in hosts

        def do_GET(self):
            if not self.known_host():
                return self.answer(403, {"ok": False})
            path = self.path.split("?", 1)[0]
            if path == "/admin":
                self.send_response(301)
                self.send_header("Location", "/admin/")
                return self.end_headers()
            if path in ("/admin/", "/admin/index.html"):
                page = (root / "_site" / "admin" / "index.html").read_text(encoding="utf-8")
                page = page.replace('data-mode="static"', f'data-mode="local" data-token="{token}"', 1)
                return self.answer(200, page.encode("utf-8"), "text/html")
            return super().do_GET()

        def do_POST(self):
            # No sign-in, so three locks instead: the Host this server was started on, a JSON body (a plain web form
            # cannot send one) and the token that only the admin page served from here has been given.
            sent = self.headers.get("X-Admin-Token", "")
            if (self.path != "/admin/api/save" or not self.known_host() or not hmac.compare_digest(sent, token)
                    or not self.headers.get("Content-Type", "").startswith("application/json")):
                return self.answer(403, {"ok": False, "errors": [{"where": "site", "field": "", "title": "The admin",
                                                                  "message": "This page is out of date. Reload it and save again."}]})
            size = int(self.headers.get("Content-Length") or 0)
            if not 0 < size <= MOST_BYTES:
                return self.answer(413, {"ok": False, "errors": []})
            try:
                doc = json.loads(self.rfile.read(size).decode("utf-8"))
            except ValueError:
                return self.answer(400, {"ok": False, "errors": []})
            with LOCK:
                result = save(root, doc)
            if result[0]:
                print(f"saved: {len(result[1]['cases'])} cases, {result[2]} pages")
                return self.answer(200, {"ok": True, "state": result[1], "pages": result[2]})
            print(f"not saved: {len(result[1])} problems")
            return self.answer(422, {"ok": False, "errors": result[1]})

    return Handler


def serve(port):
    passed, lines = rebuild(ROOT)
    print("\n".join(lines))
    if not passed:
        sys.exit("the site does not pass its own checks; fix that before editing in the admin")
    hosts = {f"127.0.0.1:{port}", f"localhost:{port}"}
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler(ROOT, secrets.token_urlsafe(24), hosts))
    print(f"\nOur work admin:  http://127.0.0.1:{port}/admin/\nThe site:        http://127.0.0.1:{port}/\nStop with Ctrl+C.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print()


def self_check():
    """Runs the save rules on a copy of the content in a temporary folder. The real files are only read."""
    done, failed = 0, []

    def expect(name, condition):
        nonlocal done
        done += 1
        if not condition:
            failed.append(name)

    with tempfile.TemporaryDirectory() as folder:
        root = pathlib.Path(folder)
        shutil.copytree(ROOT / "content", root / "content")
        shutil.copytree(ROOT / "assets", root / "assets")
        original = {lang: (root / "content" / f"{lang}.json").read_bytes() for lang in LANGS}
        state = build.admin_state(read(root))

        result = save(root, copy.deepcopy(state))
        expect("saving without a change is accepted", result[0])
        expect("saving without a change leaves both files byte for byte as they were",
               all((root / "content" / f"{lang}.json").read_bytes() == original[lang] for lang in LANGS))

        new = copy.deepcopy(state)
        number = max(case["id"] for case in new["cases"]) + 1
        text = {key: f"Test {key} [number]" for key in build.CASE_TEXT}
        text.update(name="Hospital group", testimonial='"It worked." - A client')
        new["cases"].append({"id": number, "slug": "hospital-group", "hidden": False, "areas": [2, 4], "levels": [1, 3],
                             "en": dict(text), "ar": dict(text, name="مجموعة مستشفيات")})
        new["selected"] = [number, new["selected"][0]]
        new["clients"] = [{"en": {"sector": "Health", "names": "One, Two"}, "ar": {"sector": "الصحة", "names": "واحد، اثنان"}}]
        result = save(root, new)
        expect("a new case is accepted", result[0])
        site = root / "_site"
        expect("the new case has a page in both languages", all((site / lang / "work" / "hospital-group.html").is_file() for lang in LANGS))
        work = (site / "en" / "work.html").read_text(encoding="utf-8")
        expect("the new case is listed on Our work with the next number", f">Case {len(state['cases']) + 1}</span><h2>Hospital group<" in work)
        expect("the client list replaces the blank", '<dl class="facts"><div><dt>Health</dt><dd>One, Two</dd></div></dl>' in work)
        home = (site / "en" / "index.html").read_text(encoding="utf-8")
        expect("Home shows the picked cases in the picked order",
               0 < home.find("work/hospital-group.html") < home.find(f"work/{state['cases'][0]['slug']}.html"))
        expect("the saved state reads back as it was sent", result[0] and result[1] == tidy(new))

        hidden = tidy(new)
        hidden["cases"][1]["hidden"] = True
        hidden["selected"] = [number]
        result = save(root, hidden)
        gone = hidden["cases"][1]["slug"]
        expect("a hidden case loses its page and the next case takes its number",
               result[0] and not (site / "en" / "work" / f"{gone}.html").exists()
               and f">Case 2</span><h2>{hidden['cases'][2]['en']['name']}<" in (site / "en" / "work.html").read_text(encoding="utf-8"))
        kept = {lang: (root / "content" / f"{lang}.json").read_bytes() for lang in LANGS}

        def refused(name, change, field):
            bad = copy.deepcopy(hidden)
            change(bad)
            answer = save(root, bad)
            expect(name, not answer[0] and any(problem["field"] == field for problem in answer[1]))

        refused("an address that climbs out of the folder is refused",
                lambda d: d["cases"].append(dict(copy.deepcopy(d["cases"][-1]), id=number + 1, slug="../../x")), "slug")
        refused("a saved case cannot change its address", lambda d: d["cases"][0].update(slug="other-name"), "slug")
        refused("a name with a blank in it is refused", lambda d: d["cases"][0]["en"].update(name="A [blank] name"), "en.name")
        refused("an empty text is refused", lambda d: d["cases"][0]["ar"].update(result=" "), "ar.result")
        refused("a testimonial in one language only is refused", lambda d: d["cases"][0]["ar"].update(testimonial=""), "ar.testimonial")
        refused("a case with no service area is refused", lambda d: d["cases"][0].update(areas=[]), "areas")
        refused("Home cannot show a hidden case", lambda d: d.update(selected=[d["cases"][1]["id"]]), "selected")
        expect("a refused save leaves both files alone",
               all((root / "content" / f"{lang}.json").read_bytes() == kept[lang] for lang in LANGS))
        expect("something that is not the admin's state is refused", not save(root, {"cases": "x"})[0])

    build.ROOT, build.OUT, check.SITE = ROOT, ROOT / "_site", ROOT / "_site"
    print(f"admin check: {'FAIL' if failed else 'PASS'}, {done - len(failed)} of {done} rules hold")
    print("\n".join(f"  broken: {name}" for name in failed), end="\n" if failed else "")
    return not failed


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--port", type=int, default=8170)
    parser.add_argument("--check", action="store_true", help="try the save rules on a throwaway copy and stop")
    args = parser.parse_args()
    if args.check:
        sys.exit(0 if self_check() else 1)
    serve(args.port)
