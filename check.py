#!/usr/bin/env python3
"""Checks the built site. Run python3 build.py first.

    python3 check.py                  structure: links, language twins, one h1, title, description, no stray blank,
                                      and the Our work admin page with the templates its preview fills in
    python3 check.py --docs FOLDER    also the copy: every paragraph of the client's two Word documents is on the site

The client's documents are not in this repository. When they sit in ../Kalyx/Docs the copy check runs by itself.
"""
import argparse
import datetime
import html
import json
import pathlib
import re
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent
SITE = ROOT / "_site"
DOCS = {"en": "Kalyx Website Content - Developer Copy (English).docx", "ar": "محتوى موقع كاليكس - نسخة المبرمج (عربي).docx"}
YEAR = str(datetime.date.today().year)
# Blanks of the documents that have been answered since: the site must show the answer in the blank's place.
ANSWERED = {"[whatsapp number]": "+961 81 610 094", "[رقم الواتساب]": "+961 81 610 094"}

# Paragraphs of the documents that speak to the developer (page labels, the site map, the field table, notes),
# by paragraph number. The two documents are written line for line, so the numbers are the same in both.
NOTES = {1, 2, 3, 4, 5, 6, 7, 9, 12, 15, 16, 18, 21, 22, 24, 26, 27, 31, 34, 35, 39, 82, 86, 127, 134, 135, 152, 218, 284,
         290, 315, 321, 322, 324, 361, 420, 426, 430, 431, 434, 437, 440, 446, 449, 452}


def structure():
    pages = sorted(page for lang in ("en", "ar") for page in (SITE / lang).rglob("*.html"))
    problems = []
    for page in pages:
        src = page.read_text(encoding="utf-8")
        rel = page.relative_to(SITE)
        lang = rel.parts[0]
        twin = SITE / ("ar" if lang == "en" else "en") / pathlib.Path(*rel.parts[1:])
        if not twin.exists():
            problems.append(f"{rel}: no page in the other language")
        if len(re.findall(r"<h1[ >]", src)) != 1:
            problems.append(f"{rel}: expected exactly one h1")
        if not re.search(r"<title>[^<]+</title>", src) or not re.search(r'<meta name="description" content="[^"]+">', src):
            problems.append(f"{rel}: missing title or description")
        if f'<html lang="{lang}" dir="{"rtl" if lang == "ar" else "ltr"}">' not in src:
            problems.append(f"{rel}: wrong lang or dir")
        for ref in re.findall(r'(?:href|src)="([^"]+)"', src):
            if ref.startswith(("http", "mailto:", "tel:", "data:")):
                continue
            path, _, fragment = ref.partition("#")
            target = (page.parent / path).resolve() if path else page
            if not target.is_file():
                problems.append(f"{rel}: broken reference {ref}")
            elif fragment and target.suffix == ".html" and f'id="{fragment}"' not in target.read_text(encoding="utf-8"):
                problems.append(f"{rel}: no #{fragment} in {path or rel.name}")
        bare = re.sub(r'<span class="slot"[^>]*>.*?</span>', "", src)
        bare = re.sub(r"<script.*?</script>", "", bare, flags=re.S)
        leaked = re.findall(r">[^<]*(\[[^\]<]+\])", bare)
        if leaked:
            problems.append(f"{rel}: blank outside a slot {leaked[:2]}")
        if re.search(r"\{[a-zA-Z_]+[\[(]|>None<", src):
            problems.append(f"{rel}: template text leaked into the page")
    print(f"structure: {len(pages)} pages checked, {len(problems)} problems")
    print("\n".join(problems))
    return not problems


# The marks each template of the admin's preview must carry (see admin_templates in build.py).
ADMIN_MARKS = {
    "casePage": "slug number name areasText client challenge delivered levelsText result testimonialRow title description "
                "prevSlug prevName nextSlug nextName",
    "workPage": "rows clients", "homePage": "cards", "row": "slug number name areasText levelsText resultLine areas",
    "card": "slug number name areasText resultLine", "testimonialRow": "figure", "figure": "quote caption", "caption": "who",
    "factRow": "label value", "clientsList": "rows", "slot": "text",
}


def admin():
    page, problems = SITE / "admin" / "index.html", []
    if not page.is_file():
        problems.append("admin/index.html: missing")
    else:
        src = page.read_text(encoding="utf-8")
        for ref in re.findall(r'<(?:link|script|img|a)\b[^>]*?(?:href|src)="([^"]+)"', src.split('<script type="application/json"')[0]):
            if not ref.startswith("http") and not (page.parent / ref).resolve().is_file():
                problems.append(f"admin/index.html: broken reference {ref}")
        for name in ("admin.css", "admin.js"):
            if not (SITE / "assets" / name).is_file():
                problems.append(f"assets/{name}: missing")
        data = json.loads(re.search(r'<script type="application/json" id="kx-data">(.*?)</script>', src, flags=re.S).group(1))
        for lang in ("en", "ar"):
            for name, marks in ADMIN_MARKS.items():
                absent = [mark for mark in marks.split() if f"@@{mark}@@" not in data["templates"][lang][name]]
                if absent:
                    problems.append(f"admin/index.html: the {lang} {name} template has no mark for {', '.join(absent)}")
            for case in data["state"]["cases"]:
                if case["hidden"] == (SITE / lang / "work" / f"{case['slug']}.html").is_file():
                    problems.append(f"admin/index.html: case {case['id']} and its {lang} page disagree on whether it is hidden")
    print(f"admin: 1 page checked, {len(problems)} problems")
    print("\n".join(problems))
    return not problems


def paragraphs(docx):
    xml = zipfile.ZipFile(docx).read("word/document.xml").decode("utf-8")
    out = []
    for paragraph in re.findall(r"<w:p[ >].*?</w:p>", xml, flags=re.S):
        text = html.unescape("".join(re.findall(r"<w:t(?: [^>]*)?>([^<]*)</w:t>", paragraph)))
        text = re.sub(r"\s+", " ", text).strip()
        if text:
            out.append(text)
    return out


def site_text(lang):
    chunks = []
    for page in sorted((SITE / lang).rglob("*.html")) + [SITE / "404.html"]:
        src = page.read_text(encoding="utf-8")
        src = re.sub(r"<(script|style)\b.*?</\1>", " ", src, flags=re.S)
        src = re.sub(r'<meta name="description" content="([^"]*)">', r" \1 ", src)
        src = re.sub(r'<span class="slot"[^>]*>|</span>', "", src)        # a blank sits inside its sentence
        chunks.append(html.unescape(re.sub(r"<[^>]+>", " ", src)))
    return re.sub(r"\s+", " ", " ".join(chunks)).casefold()             # headings are shown in sentence case


def found(line, text):
    line = line.casefold()
    for blank, answer in ANSWERED.items():
        line = line.replace(blank, answer)
    if line in text or line.replace("[year]", YEAR).replace("[السنة]", YEAR) in text:      # the copyright line shows the year
        return True
    quote = re.match(r'^(["“«].*["”»])\s*-\s*(.*)$', line)             # a testimonial: the quote, then who said it
    if quote:
        return quote.group(1) in text and quote.group(2) in text
    for mark in (": ", ":"):
        if mark in line:
            tail = line.split(mark, 1)[1].strip()
            bare = re.sub(r"\s*\([^)]*\)$", "", tail)                    # "(links to the Services page)" is a note
            if tail and (tail in text or bare in text or found(tail, text)):
                return True
    return False


def copy(folder):
    ok = True
    for lang, name in DOCS.items():
        docx = folder / name
        if not docx.exists():
            print(f"copy {lang}: {name} is not in {folder}, nothing to compare")
            ok = False
            continue
        lines, text = paragraphs(docx), site_text(lang)
        missing = [(i, line) for i, line in enumerate(lines, 1) if not found(line, text)]
        real = [(i, line) for i, line in missing if i not in NOTES]
        print(f"copy {lang}: {len(lines)} paragraphs in the document, {len(lines) - len(missing)} on the site, "
              f"{len(missing) - len(real)} notes to the developer, {len(real)} missing")
        for i, line in real:
            ok = False
            print(f"  {i:>3}  {line[:150]}")
    return ok


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--docs", type=pathlib.Path, help="folder with the client's two Word documents")
    args = parser.parse_args()
    if not SITE.exists():
        sys.exit("no _site folder: run python3 build.py first")
    passed = structure()
    passed = admin() and passed
    docs = args.docs or ROOT.parent / "Kalyx" / "Docs"
    if args.docs or docs.exists():
        passed = copy(docs) and passed
    else:
        print("copy: skipped, the client's documents are not here (see --docs)")
    sys.exit(0 if passed else 1)
