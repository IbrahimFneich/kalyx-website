#!/usr/bin/env python3
"""Builds the Kalyx website into _site/.

    python3 build.py                  the site, served from the root of a domain
    python3 build.py --base /name/    the same, served from a sub-folder (only the not-found page needs to know)

All copy lives in content/en.json and content/ar.json, word for word from the client's two documents.
Text in [square brackets] is a blank the client still has to fill; it is drawn as a marked slot.
Standard library only. Preview: python3 -m http.server 8160 --bind 127.0.0.1 -d _site
"""
import argparse
import datetime
import html
import json
import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "_site"
YEAR = str(datetime.date.today().year)
FORM = "contact.html#request"          # where every "Request a consultation" button leads

# The brand guidelines ask for sentence-case headlines ("How we work"); the copy writes these nine in Title Case.
# Delete a line to show that heading exactly as the copy has it. Names of areas and groups keep their capitals.
SENTENCE = {
    "About Us": "About us", "How We Work": "How we work", "Our Work": "Our work", "Contact Us": "Contact us",
    "Our Name and Philosophy": "Our name and philosophy", "Vision, Mission, and Values": "Vision, mission, and values",
    "Our Team": "Our team", "Service Levels": "Service levels", "Who We Serve": "Who we serve",
}

NAV = [("home", "index.html"), ("about", "about.html"), ("services", "services.html"),
       ("how", "how-we-work.html"), ("work", "work.html"), ("contact", "contact.html")]

# One line style from the brand guidelines: 24 px grid, 1.75 px stroke, round ends.
ICONS = {
    "compass": '<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
    "people": '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.5c1.9.8 3 2.6 3 5.5"/>',
    "bars": '<path d="M4 20h16M7 20v-6M12 20V8M17 20V4"/>',
    "gear": '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.6"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8"/>',
    "mega": '<path d="M4 10v4a1 1 0 0 0 1 1h2l8 4V5L7 9H5a1 1 0 0 0-1 1zM18 9.5a3.5 3.5 0 0 1 0 5M8 15v3.5a1.5 1.5 0 0 0 3 0v-2"/>',
    "trend": '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
    "code": '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M10.5 8l-2 2 2 2M13.5 8l2 2-2 2"/>',
    "shield": '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9.5C7.2 20 4 16.5 4 12V6z"/><path d="M8.8 12.2l2.3 2.3 4.2-4.4"/>',
    "chat": '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
    "list": '<path d="M3.5 6.5L5 8l2.5-3M3.5 12.5L5 14l2.5-3M3.5 18.5L5 20l2.5-3M11 7h10M11 13h10M11 19h10"/>',
    "cap": '<path d="M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5M22 9v6"/>',
    "arrow": '<path d="M5 12h14M13 6l6 6-6 6"/>',
    "phone": '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    "mail": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    "pin": '<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    "wa": '<path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.6-1.2A9 9 0 1 0 12 3z"/>',
    "share": '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
    "map": '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
    "plus": '<path d="M12 5v14M5 12h14"/>',
    "menu": '<path d="M4 7h16M4 12h16M4 17h16"/>',
}
AREA_ICONS = ["compass", "people", "bars", "gear", "mega", "trend", "code", "shield"]
LEVEL_ICONS = ["chat", "list", "cap"]
DETAIL_ICONS = ["pin", "phone", "wa", "mail", "clock", "share", "map"]

# The two arms of the logo's Y with a pointed base, exactly as in the supplied logo file.
ARM = ("M 1250.25 536.25 L 1437.75 661.5 C 1450.75 672 1463.75 672 1476.75 661.5 L 1665 536.25 L 1665 618.75 "
       "C 1665 631.25 1659.25 642.5 1647.75 652.5 L 1457.5 780 L 1267.5 652.5 C 1256 642.5 1250.25 631.25 1250.25 618.75 Z")
RISE_ON_LIGHT = ["#E3B23C", "#6B1E33", "#FBE9C6", "#AA5768"]      # top to bottom, from the guidelines


def e(text):
    return html.escape(str(text), quote=True)


def icon(name, cls=""):
    extra = f" {cls}" if cls else ""
    return f'<svg class="icon{extra}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">{ICONS[name]}</svg>'


def rise():
    """The calyx rise: four arms stacked one inside the other. One per page at most."""
    step = 104
    arms = "".join(
        f'<g transform="translate(0 {i * step})"><path class="arm" style="--n:{3 - i}" fill="{colour}" d="{ARM}"/></g>'
        for i, colour in reversed(list(enumerate(RISE_ON_LIGHT))))
    return (f'<svg class="rise" viewBox="1250.25 536.25 414.75 {243.75 + 3 * step}" aria-hidden="true" '
            f'focusable="false">{arms}</svg>')


def sentence_case(node):
    if isinstance(node, dict):
        return {key: sentence_case(value) for key, value in node.items()}
    if isinstance(node, list):
        return [sentence_case(value) for value in node]
    return SENTENCE.get(node, node) if isinstance(node, str) else node


class Page:
    """One page being written: knows its language, its path and how to link from where it sits."""

    def __init__(self, c, path, current):
        self.c, self.path, self.current = c, path, current
        self.lang = c["lang"]
        self.up = "../" * path.count("/")

    def u(self, target):                       # another page in the same language
        return self.up + target

    def a(self, name):                         # a file in assets/
        return f"{self.up}../assets/{name}"

    def twin(self):                            # the same page in the other language
        return f"{self.up}../{'en' if self.lang == 'ar' else 'ar'}/{self.path}"

    def t(self, text):                         # copy as HTML, blanks drawn as slots
        pending = e(self.c["ui"]["pending"])
        return re.sub(r"\[[^\]]+\]", lambda m: f'<span class="slot" title="{pending}">{m.group(0)}</span>',
                      html.escape(str(text), quote=False))

    def group(self, area):                     # (number, name) of the service group an area belongs to
        number = int(area["group"])
        return number, self.c["groups"][number - 1]["name"]


# ---------------------------------------------------------------- shared pieces

def header(p):
    site, ui = p.c["site"], p.c["ui"]
    links = []
    for key, path in NAV:
        mark = ' aria-current="page"' if key == p.current and p.path == path else (' class="here"' if key == p.current else "")
        links.append(f'<a href="{p.u(path)}"{mark}>{e(site["nav"][key])}</a>')
    other = "en" if p.lang == "ar" else "ar"
    return f"""<header class="site-header">
<div class="wrap bar">
<a class="brand" href="{p.u('index.html')}"><img src="{p.a('wordmark.svg')}" alt="{e(site['name'])}" width="104" height="31"></a>
<nav class="nav" id="nav" aria-label="{e(ui['menu'])}">
{''.join(links)}
<a class="lang" href="{p.twin()}" lang="{other}" hreflang="{other}">{e(site['langSwitch'])}</a>
</nav>
<a class="btn btn-small header-cta" href="{p.u(FORM)}">{e(site['cta'])}</a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">{icon('menu')}<span class="sr">{e(ui['menu'])}</span></button>
</div>
</header>"""


def footer(p):
    site = p.c["site"]
    details = "".join(f"<li>{icon(name)}<span>{p.t(value)}</span></li>"
                      for name, value in zip(["phone", "mail", "pin"], site["footerDetails"]))
    copyright_line = site["copyright"].replace("[year]", YEAR).replace("[السنة]", YEAR)
    other = "en" if p.lang == "ar" else "ar"
    return f"""<footer class="site-footer">
<div class="wrap foot">
<div class="foot-brand"><img src="{p.a('logo-reversed.svg')}" alt="" width="240" height="86">
<p>{p.t(site['footerBlurb'])}</p></div>
<ul class="foot-details">{details}</ul>
<a class="lang" href="{p.twin()}" lang="{other}" hreflang="{other}">{e(site['langSwitch'])}</a>
<p class="copyright">{p.t(copyright_line)}</p>
</div>
</footer>"""


def cta(p, text, buttons, headline=None):
    """The closing call to action. buttons: [(label, target)], the first one is the main one."""
    head = f"<h2>{p.t(headline)}</h2><p class=\"lead\">{p.t(text)}</p>" if headline else f"<h2>{p.t(text)}</h2>"
    links = "".join(f'<a class="btn{" btn-ghost" if i else ""}" href="{p.u(target)}">{e(label)}</a>'
                    for i, (label, target) in enumerate(buttons))
    return f'<section class="cta"><div class="wrap">{head}<div class="actions">{links}</div></div></section>'


def page_head(p, title, paragraphs=(), extra="", more=""):
    """The top of an inner page. more: HTML under the paragraphs; extra: HTML beside the text."""
    leads = "".join(f'<p class="lead">{p.t(text)}</p>' for text in paragraphs)
    return (f'<section class="page-head"><div class="wrap head-grid"><div class="head-copy">'
            f'<h1 class="ruled">{p.t(title)}</h1>{leads}{more}</div>{extra}</div></section>')


def levels(p, items, tag="h3"):
    rows = "".join(
        f'<li><div class="lv-top"><span class="num">{i}</span>{icon(LEVEL_ICONS[i - 1])}</div>'
        f'<{tag}>{p.t(item["name"])}</{tag}><p>{p.t(item["text"])}</p></li>'
        for i, item in enumerate(items, 1))
    return f'<ol class="levels">{rows}</ol>'


def pillars(p, tag="h3"):
    """The eight areas in their four groups. Each group's colour sits beside its name; numbers stay burgundy."""
    sub = "h4" if tag == "h3" else "h3"
    rows = []
    for number, group in enumerate(p.c["groups"], 1):
        cells = []
        for area_id in group["areas"]:
            area = p.c["areas"][int(area_id) - 1]
            cells.append(
                f'<a class="area" href="{p.u("services/" + area["slug"] + ".html")}"><span class="num">{area["id"]}</span>'
                f'<{sub}>{p.t(area["name"])}{icon("arrow", "go")}</{sub}><p>{p.t(area["short"])}</p></a>')
        rows.append(f'<section class="pillar-row p{number}"><{tag} class="pillar"><i></i>{p.t(group["name"])}</{tag}>'
                    f'{"".join(cells)}</section>')
    return f'<div class="pillars rail">{"".join(rows)}</div>'


def figures(p, items):
    cells = "".join(f'<li><strong>{p.t(item["value"])}</strong> <span>{p.t(item["label"])}</span></li>' for item in items)
    return f'<ul class="figures">{cells}</ul>'


def testimonial(p, text):
    match = re.match(r'^(["“«].*["”»])\s*-\s*(.*)$', text)
    quote, who = (match.group(1), match.group(2)) if match else (text, "")
    caption = f"<figcaption>{p.t(who)}</figcaption>" if who else ""
    return f'<figure class="testimonial"><blockquote><p>{p.t(quote)}</p></blockquote>{caption}</figure>'


def bullets(p, items, cls="ticks"):
    return f'<ul class="{cls}">{"".join(f"<li>{p.t(item)}</li>" for item in items)}</ul>'


def pager(p, items, index, folder):
    """Previous and next neighbour, named by their own titles."""
    prev_item, next_item = items[index - 1], items[(index + 1) % len(items)]
    return (f'<nav class="pager"><div class="wrap">'
            f'<a class="link prev" href="{p.u(folder + "/" + prev_item["slug"] + ".html")}">{icon("arrow", "back")}{p.t(prev_item["name"])}</a>'
            f'<a class="link next" href="{p.u(folder + "/" + next_item["slug"] + ".html")}">{p.t(next_item["name"])}{icon("arrow", "go")}</a>'
            f'</div></nav>')


# ---------------------------------------------------------------- pages

def home(p):
    c, h, site = p.c, p.c["home"], p.c["site"]
    cards = []
    for case_id in h["work"]["selected"]:
        case = c["cases"][int(case_id) - 1]
        cards.append(
            f'<li><a class="case-card" href="{p.u("work/" + case["slug"] + ".html")}">'
            f'<span class="eyebrow">{p.t(c["work"]["caseLabel"])} {case["id"]}</span><h3>{p.t(case["name"])}</h3>'
            f'<p class="areas">{p.t(case["areasText"])}</p><p class="result">{p.t(case["resultLine"])}</p>{icon("arrow", "go")}</a></li>')
    reasons = "".join(f'<li><h3>{p.t(item["name"])}</h3><p>{p.t(item["text"])}</p></li>' for item in h["why"]["items"])
    body = f"""<section class="hero"><div class="wrap hero-grid">
<div class="hero-copy"><h1 class="display">{p.t(h['hero']['headline'])}</h1>
<p class="lead">{p.t(h['hero']['text'])}</p>
<div class="actions"><a class="btn" href="{p.u(FORM)}">{e(h['hero']['primary'])}</a><a class="btn btn-ghost" href="{p.u('services.html')}">{e(h['hero']['secondary'])}</a></div></div>
<div class="hero-rise">{rise()}</div>
</div></section>
<section class="band paper"><div class="wrap split">
<h2 class="ruled">{p.t(h['brief']['heading'])}</h2>
<div><p class="lead">{p.t(h['brief']['text'])}</p><a class="link" href="{p.u('about.html')}">{e(h['brief']['link'])}{icon('arrow', 'go')}</a></div>
</div></section>
<section class="band burgundy"><div class="wrap split">
<h2 class="ruled">{p.t(h['philosophy']['heading'])}</h2>
<div><p class="quote">{p.t(h['philosophy']['quote'])}</p><p class="lead">{p.t(h['philosophy']['text'])}</p>
<a class="link" href="{p.u('about.html#our-name')}">{e(h['philosophy']['link'])}{icon('arrow', 'go')}</a></div>
</div></section>
<section class="band"><div class="wrap">
<div class="head"><h2 class="ruled">{p.t(h['levels']['heading'])}</h2><p class="lead">{p.t(h['levels']['intro'])}</p></div>
{levels(p, c['levels'])}
</div></section>
<section class="band paper"><div class="wrap">
<div class="head"><h2 class="ruled">{p.t(h['areas']['heading'])}</h2><p class="lead">{p.t(h['areas']['intro'])} {p.t(h['areas']['note'])}</p></div>
{pillars(p)}
</div></section>
<section class="band"><div class="wrap">
<div class="head"><h2 class="ruled">{p.t(h['why']['heading'])}</h2></div>
<ul class="reasons rail">{reasons}</ul>
</div></section>
<section class="band paper"><div class="wrap split">
<h2 class="ruled">{p.t(h['numbers']['heading'])}</h2>
{figures(p, h['numbers']['items'])}
</div></section>
<section class="band"><div class="wrap">
<div class="head"><h2 class="ruled">{p.t(h['work']['heading'])}</h2></div>
<ul class="cards rail">{''.join(cards)}</ul>
<a class="btn btn-ghost after" href="{p.u('work.html')}">{e(h['work']['button'])}</a>
</div></section>
<section class="band paper"><div class="wrap split">
<h2 class="ruled">{p.t(h['testimonial']['heading'])}</h2>
{testimonial(p, h['testimonial']['text'])}
</div></section>
{cta(p, h['cta']['text'], [(h['cta']['button'], FORM)], headline=h['cta']['headline'])}"""
    return h["title"], h["description"], body


def about(p):
    a = p.c["about"]
    story = "".join(f"<p>{p.t(text)}</p>" for text in a["story"]["paragraphs"])
    values = "".join(f'<li><h4>{p.t(item["name"])}</h4><p>{p.t(item["text"])}</p></li>' for item in a["vmv"]["values"])
    team = a["team"]
    body = f"""{page_head(p, a['heading'], a['paragraphs'])}
<section class="band paper" id="our-name"><div class="wrap split">
<h2 class="ruled">{p.t(a['story']['heading'])}</h2>
<div class="prose">{story}</div>
</div></section>
<section class="band burgundy"><div class="wrap"><p class="quote big ruled">{p.t(a['story']['quote'])}</p></div></section>
<section class="band"><div class="wrap">
<div class="head"><h2 class="ruled">{p.t(a['vmv']['heading'])}</h2></div>
<div class="duo"><div><h3>{p.t(a['vmv']['visionLabel'])}</h3><p class="lead">{p.t(a['vmv']['vision'])}</p></div>
<div><h3>{p.t(a['vmv']['missionLabel'])}</h3><p class="lead">{p.t(a['vmv']['mission'])}</p></div></div>
<h3 class="sub">{p.t(a['vmv']['valuesLabel'])}</h3>
<ul class="values">{values}</ul>
</div></section>
<section class="band paper"><div class="wrap split">
<h2 class="ruled">{p.t(team['heading'])}</h2>
<div><p class="lead">{p.t(team['text'])}</p>
<h3 class="sub">{p.t(team['specLabel'])}</h3>{bullets(p, team['specs'], 'ticks cols')}
<h3 class="sub">{p.t(team['numbersLabel'])}</h3>{figures(p, team['numbers'])}</div>
</div></section>
{cta(p, a['cta']['text'], [(a['cta']['primary'], 'services.html'), (a['cta']['secondary'], FORM)])}"""
    return a["title"], a["description"], body


def services(p):
    c, s = p.c, p.c["services"]
    who = "".join(f'<li><h3>{p.t(item["name"])}</h3><p>{p.t(item["text"])}</p></li>' for item in s["who"]["items"])
    body = f"""{page_head(p, c['site']['nav']['services'], [s['intro']])}
<section class="band paper"><div class="wrap">
<div class="head"><h2 class="ruled">{p.t(s['levels']['heading'])}</h2><p class="lead">{p.t(s['levels']['intro'])}</p></div>
{levels(p, c['levelsLong'])}
</div></section>
<section class="band"><div class="wrap">
<div class="head"><h2 class="ruled">{p.t(s['who']['heading'])}</h2></div>
<ul class="who">{who}</ul>
<p class="fact"><strong>{p.t(s['sectors']['label'])}</strong> {p.t(s['sectors']['value'])}</p>
</div></section>
<section class="band paper"><div class="wrap">
{pillars(p, tag='h2')}
</div></section>"""
    return s["title"], s["description"], body


def area_page(p, index):
    c = p.c
    area = c["areas"][index]
    number, group = p.group(area)
    how = "".join(
        f'<li><div class="lv-top"><span class="num">{i}</span>{icon(LEVEL_ICONS[i - 1])}</div>'
        f'<h3>{p.t(item["name"])}</h3><p>{p.t(item["text"])}</p></li>' for i, item in enumerate(area["how"], 1))
    note = f'<p class="note">{p.t(area["note"])}</p>' if area["note"] else ""
    badge = f'<div class="bignum" aria-hidden="true"><span>{area["id"]}</span>{icon(AREA_ICONS[index])}</div>'
    head = (f'<section class="page-head area-head p{number}"><div class="wrap head-grid"><div class="head-copy">'
            f'<p class="pillar"><i></i>{p.t(group)}</p><h1>{p.t(area["name"])}</h1>'
            f'<p class="lead">{p.t(area["intro"])}</p></div>{badge}</div></section>')
    body = f"""{head}
<section class="band paper"><div class="wrap split">
<h2 class="ruled">{p.t(area['whenLabel'])}</h2>
{bullets(p, area['when'], 'signs')}
</div></section>
<section class="band"><div class="wrap split">
<h2 class="ruled">{p.t(area['whatLabel'])}</h2>
{bullets(p, area['what'], 'ticks cols')}
</div></section>
<section class="band paper"><div class="wrap">
<div class="head"><h2 class="ruled">{p.t(area['howLabel'])}</h2></div>
<ol class="levels">{how}</ol>{note}
</div></section>
{pager(p, c['areas'], index, 'services')}
{cta(p, c['areaCta']['text'], [(c['areaCta']['button'], FORM)])}"""
    return area["name"] + c["site"]["titleSuffix"], area["short"], body


def how(p):
    c, h = p.c, p.c["how"]
    stages = "".join(f'<li><span class="num">{i}</span><div><h3>{p.t(item["name"])}</h3><p>{p.t(item["text"])}</p></div></li>'
                     for i, item in enumerate(h["stages"], 1))
    faq = "".join(f'<details name="faq"><summary><h3>{p.t(item["q"])}</h3>{icon("plus")}</summary><p>{p.t(item["a"])}</p></details>'
                  for item in h["faq"])
    body = f"""{page_head(p, c['site']['nav']['how'], [h['intro']], extra=f'<div class="head-rise">{rise()}</div>')}
<section class="band lined"><div class="wrap split">
<h2 class="ruled">{p.t(h['stagesHeading'])}</h2>
<ol class="stages">{stages}</ol>
</div></section>
<section class="band paper"><div class="wrap split">
<h2 class="ruled">{p.t(h['faqHeading'])}</h2>
<div class="faq">{faq}</div>
</div></section>
{cta(p, h['cta']['text'], [(h['cta']['button'], FORM)])}"""
    return h["title"], h["description"], body


def work(p):
    c, w, ui = p.c, p.c["work"], p.c["ui"]
    chips = [f'<button type="button" class="chip" data-filter="" aria-pressed="true">{e(ui["all"])}</button>']
    chips += [f'<button type="button" class="chip p{area["group"]}" data-filter="{area["id"]}" aria-pressed="false"><i></i>{p.t(area["name"])}</button>'
              for area in c["areas"]]
    rows = []
    for case in c["cases"]:
        rows.append(
            f'<li data-areas="{" ".join(str(i) for i in case["areas"])}"><a class="case-row" href="{p.u("work/" + case["slug"] + ".html")}">'
            f'<div class="c-name"><span class="eyebrow">{p.t(w["caseLabel"])} {case["id"]}</span><h2>{p.t(case["name"])}</h2></div>'
            f'<div class="c-areas"><span class="label">{p.t(w["areasLabel"])}</span><p>{p.t(case["areasText"])}</p></div>'
            f'<div class="c-levels"><span class="label">{p.t(w["levelsLabel"])}</span><p>{p.t(case["levelsText"])}</p></div>'
            f'<div class="c-result"><span class="label">{p.t(w["resultLineLabel"])}</span><p>{p.t(case["resultLine"])}</p></div>'
            f'{icon("arrow", "go")}</a></li>')
    body = f"""{page_head(p, c['site']['nav']['work'], [w['intro']])}
<section class="band tight"><div class="wrap">
<div class="filter" role="group" aria-label="{e(ui['filter'])}">{''.join(chips)}</div>
<div class="case-head" aria-hidden="true"><span>{p.t(w['caseLabel'])}</span><span>{p.t(w['areasLabel'])}</span><span>{p.t(w['levelsLabel'])}</span><span>{p.t(w['resultLineLabel'])}</span></div>
<ol class="case-list">{''.join(rows)}</ol>
<p class="empty" hidden>{e(ui['noCases'])}</p>
</div></section>
<section class="band paper"><div class="wrap split">
<h2 class="ruled">{p.t(w['clients']['heading'])}</h2>
<p class="lead">{p.t(w['clients']['value'])}</p>
</div></section>
{cta(p, w['cta']['text'], [(w['cta']['button'], FORM)])}"""
    return w["title"], w["description"], body


def case_page(p, index):
    c = p.c
    case, labels = c["cases"][index], c["caseLabels"]
    rows = [(labels["client"], p.t(case["client"])), (labels["challenge"], p.t(case["challenge"])),
            (labels["delivered"], p.t(case["delivered"])), (labels["levels"], p.t(case["levelsText"])),
            (labels["result"], f'<strong>{p.t(case["result"])}</strong>'),
            (labels["testimonial"], testimonial(p, case["testimonial"]))]
    facts = "".join(f"<div><dt>{p.t(label)}</dt><dd>{value}</dd></div>" for label, value in rows)
    head = (f'<section class="page-head"><div class="wrap head-grid"><div class="head-copy">'
            f'<p class="eyebrow">{p.t(c["work"]["caseLabel"])} {case["id"]}</p><h1 class="ruled">{p.t(case["name"])}</h1>'
            f'<p class="lead">{p.t(case["areasText"])}</p></div></div></section>')
    body = f"""{head}
<section class="band tight"><div class="wrap"><dl class="facts">{facts}</dl></div></section>
{pager(p, c['cases'], index, 'work')}"""
    return case["name"] + c["site"]["titleSuffix"], case["challenge"], body


def contact(p):
    c, k, ui = p.c, p.c["contact"], p.c["ui"]
    form, fields, errors = k["form"], k["form"]["fields"], ui["errors"]
    req = f'<span class="hint">{e(form["required"])}</span>'
    opt = f'<span class="hint">{e(ui["optional"])}</span>'

    def field(name, control, required, missing="", invalid=""):
        data = (f' data-missing="{e(missing)}"' if missing else "") + (f' data-invalid="{e(invalid)}"' if invalid else "")
        return (f'<div class="field"{data}><label for="f-{name}">{p.t(fields[name])}{req if required else opt}</label>'
                f'{control}<p class="err" id="e-{name}" hidden></p></div>')

    def options(items):
        first = f'<option value="">{e(ui["select"])}</option>'
        return first + "".join(f"<option>{e(item)}</option>" for item in items) + f'<option>{e(form["notSure"])}</option>'

    controls = "".join([
        field("name", '<input id="f-name" name="name" type="text" autocomplete="name" required aria-describedby="e-name">', True, errors["name"]),
        field("company", '<input id="f-company" name="company" type="text" autocomplete="organization">', False),
        field("email", '<input id="f-email" name="email" type="email" autocomplete="email" inputmode="email" required aria-describedby="e-email">', True, errors["email"], ui["errEmail"]),
        field("phone", '<input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required aria-describedby="e-phone">', True, errors["phone"], ui["errPhone"]),
        field("area", f'<select id="f-area" name="area" required aria-describedby="e-area">{options(a["name"] for a in c["areas"])}</select>', True, errors["area"]),
        field("level", f'<select id="f-level" name="level">{options(lv["name"] for lv in c["levels"])}</select>', False),
        field("needs", '<textarea id="f-needs" name="needs" rows="5" required aria-describedby="e-needs"></textarea>', True, errors["needs"]),
    ])
    details = "".join(f'<div>{icon(name)}<dt>{p.t(item["label"])}</dt><dd>{p.t(item["value"])}</dd></div>'
                      for name, item in zip(DETAIL_ICONS, k["details"]))
    response = f'<p class="fact">{p.t(k["response"])}</p>'
    body = f"""{page_head(p, c['site']['nav']['contact'], [k['intro']], more=response)}
<section class="band paper tight" id="request"><div class="wrap contact-grid">
<form class="request" novalidate data-endpoint="{e(c['site']['formEndpoint'])}" data-sending="{e(ui['sending'])}">
<h2 class="ruled">{p.t(form['heading'])}</h2>
{controls}
<button class="btn" type="submit">{e(form['submit'])}</button>
<p class="privacy">{p.t(form['privacy'])}</p>
<div class="form-status" role="status"></div>
<p class="status ok" data-status="ok" hidden>{p.t(form['confirm'])}</p>
<p class="status bad" data-status="bad" hidden>{p.t(form['error'])}</p>
<p class="status note" data-status="note" hidden>{p.t(ui['preview'])}</p>
</form>
<aside class="details"><h2 class="ruled">{p.t(k['detailsHeading'])}</h2><dl>{details}</dl></aside>
</div></section>"""
    return k["title"], k["description"], body


# ---------------------------------------------------------------- the page shell

FONTS = {
    "en": "https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Montserrat:wght@600;700&display=swap",
    "ar": "https://fonts.googleapis.com/css2?family=Alexandria:wght@600;700&family=Noto+Sans+Arabic:wght@400;600&display=swap",
}


def shell(p, title, description, body):
    other = "en" if p.lang == "ar" else "ar"
    return f"""<!doctype html>
<html lang="{p.lang}" dir="{p.c['dir']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(description)}">
<meta name="theme-color" content="#6B1E33">
<link rel="alternate" hreflang="{other}" href="{p.twin()}">
<link rel="icon" href="{p.a('favicon.svg')}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{FONTS[p.lang]}">
<link rel="stylesheet" href="{p.a('site.css')}">
<script>document.documentElement.classList.add("js")</script>
</head>
<body>
<a class="skip" href="#main">{e(p.c['ui']['skip'])}</a>
{header(p)}
<main id="main">
{body}
</main>
{footer(p)}
<script src="{p.a('site.js')}" defer></script>
</body>
</html>
"""


def not_found(content, base):
    blocks = []
    for lang in ("en", "ar"):
        site = content[lang]["site"]
        blocks.append(
            f'<div lang="{lang}" dir="{content[lang]["dir"]}"><h1 class="ruled">{html.escape(site["notFound"])}</h1>'
            f'<div class="actions"><a class="btn" href="{base}{lang}/index.html">{e(site["nav"]["home"])}</a>'
            f'<a class="btn btn-ghost" href="{base}{lang}/contact.html">{e(site["nav"]["contact"])}</a></div></div>')
    return f"""<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(content['en']['site']['name'])}</title>
<meta name="robots" content="noindex">
<link rel="icon" href="{base}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="{FONTS['en']}">
<link rel="stylesheet" href="{FONTS['ar']}">
<link rel="stylesheet" href="{base}assets/site.css">
</head>
<body class="lost">
<header class="site-header"><div class="wrap bar"><a class="brand" href="{base}"><img src="{base}assets/wordmark.svg" alt="{e(content['en']['site']['name'])}" width="104" height="31"></a></div></header>
<main id="main"><div class="wrap">{''.join(blocks)}</div></main>
</body>
</html>
"""


INDEX = """<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<title>Kalyx</title>
<script>location.replace((navigator.language || "").toLowerCase().startsWith("ar") ? "ar/index.html" : "en/index.html")</script>
<noscript><meta http-equiv="refresh" content="0; url=en/index.html"></noscript>
</head>
<body><p><a href="en/index.html">English</a> · <a href="ar/index.html" lang="ar">العربية</a></p></body>
</html>
"""


def build(base="/"):
    content = {lang: json.loads((ROOT / "content" / f"{lang}.json").read_text(encoding="utf-8")) for lang in ("en", "ar")}
    content["en"] = sentence_case(content["en"])
    if OUT.exists():
        shutil.rmtree(OUT)
    shutil.copytree(ROOT / "assets", OUT / "assets")
    blanks = {}
    for lang, c in content.items():
        pages = [("index.html", "home", home), ("about.html", "about", about), ("services.html", "services", services),
                 ("how-we-work.html", "how", how), ("work.html", "work", work), ("contact.html", "contact", contact)]
        pages += [(f"services/{area['slug']}.html", "services", lambda p, i=i: area_page(p, i)) for i, area in enumerate(c["areas"])]
        pages += [(f"work/{case['slug']}.html", "work", lambda p, i=i: case_page(p, i)) for i, case in enumerate(c["cases"])]
        for path, current, render in pages:
            page = Page(c, path, current)
            title, description, body = render(page)
            target = OUT / lang / path
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(shell(page, title, description, body), encoding="utf-8")
        blanks[lang] = sorted(set(re.findall(r"\[[^\]]+\]", json.dumps(c, ensure_ascii=False))))
        print(f"{lang}: {len(pages)} pages, {len(blanks[lang])} different blanks still open")
    (OUT / "404.html").write_text(not_found(content, base), encoding="utf-8")
    (OUT / "index.html").write_text(INDEX, encoding="utf-8")
    (OUT / ".nojekyll").write_text("", encoding="utf-8")
    return blanks


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--base", default="/", help="the folder the site is served from, such as /kalyx-website/")
    parser.add_argument("--blanks", action="store_true", help="list every blank the client still has to fill")
    args = parser.parse_args()
    open_blanks = build(args.base if args.base.endswith("/") else args.base + "/")
    if args.blanks:
        print("\n".join(open_blanks["en"]))
