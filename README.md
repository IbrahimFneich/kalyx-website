# Kalyx website

The website of Kalyx, a business development and executive consulting firm: 22 pages in English and the same 22 in Arabic, plus a not-found page.

| Pages | Count |
|:--|--:|
| Home, About us, Services, How we work, Our work, Contact us | 6 |
| One page per service area | 8 |
| One page per case | 8 |

## Build and preview

Needs Python 3.9 or newer and nothing else.

```sh
python3 build.py                                          # writes _site/
python3 check.py                                          # links, language twins, headings, stray blanks
python3 -m http.server 8160 --bind 127.0.0.1 -d _site     # then open http://127.0.0.1:8160
```

For a site served from a sub-folder, pass it: `python3 build.py --base /kalyx-website/` (only the not-found page needs to know).

## Where things are

| Path | What it holds |
|:--|:--|
| `content/en.json`, `content/ar.json` | Every word on the site, taken word for word from the client's two "Developer Copy" documents |
| `build.py` | Writes every page from the content files |
| `assets/site.css` | The look: every colour, size and shape comes from the brand guidelines, version 1.1 |
| `assets/site.js` | The folding menu, the case filter, the request form |
| `assets/*.svg` | The logo, converted from the supplied logo files, never redrawn |
| `check.py` | Checks the built site, and the copy against the client's documents |
| `PRODUCT.md`, `DESIGN.md` | What the site is for and the rules of its look |

## Blanks the client still has to fill

Text in `[square brackets]` in the content files is a blank: a number, a name, a phone, a testimonial. Each one is drawn on the site as a marked slot, and nothing is invented in its place.

```sh
python3 build.py --blanks      # lists every blank that is still open
```

To fill one, replace the bracketed text in both `content/en.json` and `content/ar.json`, then build again.

## The request form

The form checks the seven fields and shows the client's own confirmation and error lines. It is not connected to an inbox yet: `site.formEndpoint` in the content files is empty, so a valid request shows a note that nothing was sent. Put the address of a form service there (it receives the fields as JSON by POST) and the form sends for real.

## Checking the copy

`python3 check.py --docs <folder>` compares every paragraph of the client's two Word documents with the built pages. The documents are the client's and are not in this repository.

## Decisions that are not in the client's documents

- **Headings in sentence case.** The brand guidelines ask for it ("How we work"); the copy writes nine headings in Title Case. They are listed in `SENTENCE` at the top of `build.py`; delete a line to show that heading as the copy has it.
- **Arabic typefaces.** The guidelines name none. The site uses Alexandria for headlines (drawn as the Arabic partner of Montserrat) and Noto Sans Arabic for text.
- **Case pages** have no page title or search description in the copy. They use the case name and the challenge sentence.
- **Home shows cases 1, 2 and 8** under "Selected work" (`home.work.selected` in the content files).
- **The case filter** on Our work is by service area. Case 8 ("most of the eight service areas") is listed under the six areas its deliverables name.
- **No photographs.** None were supplied, so the site uses none.
- **The site root** opens Arabic for a browser set to Arabic and English for every other.
