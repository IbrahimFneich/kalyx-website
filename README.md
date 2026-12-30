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
| `admin.py` | Runs the Our work admin on this computer and saves what it edits into the content files |
| `assets/admin.css`, `assets/admin.js` | The admin page itself, built into `_site/admin/` |
| `assets/testing.js`, `assets/testing.css` | The Testing switch: comments pinned on the pages, and a layout switch on every section, while the site is being tested |
| `assets/layouts.css` | Layouts 2 to 6 of every section, loaded only while Testing is on |
| `comments.sql`, `layouts.sql` | The two tables the comments and the layout picks are kept in |
| `PRODUCT.md`, `DESIGN.md` | What the site is for and the rules of its look |

## Blanks the client still has to fill

Text in `[square brackets]` in the content files is a blank: a number, a name, a phone, a testimonial. Each one is drawn on the site as a marked slot, and nothing is invented in its place.

```sh
python3 build.py --blanks      # lists every blank that is still open
```

To fill one, replace the bracketed text in both `content/en.json` and `content/ar.json`, then build again.

## The Our work admin (test build, no sign-in)

A page for adding and editing cases without touching the files by hand.

```sh
python3 admin.py               # builds the site, then open http://127.0.0.1:8170/admin/
python3 admin.py --check       # tries the save rules on a throwaway copy of the content: PASS or FAIL
```

| It edits | Where that is kept |
|:--|:--|
| The cases: add, edit, hide, reorder, delete | `cases` in both content files |
| The three cases under "Selected work" on Home | `home.work.selected`, as case ids |
| The client list on Our work, by sector | `work.clients.groups`; while it is empty the site shows the blank from the copy |

- **Both languages side by side.** Every text of a case is typed in English and in Arabic; a case cannot be saved with one of them missing. Something not known yet goes in `[square brackets]` and shows as a blank.
- **The preview is the real page.** The right-hand side draws the case page, Our work and Home, in either language, with what is in the form. `build.py` writes those pages into the admin as templates, so the preview cannot drift from the site. Open `admin/?selftest` to compare them with the built pages, byte for byte.
- **Saving** rewrites only those three parts of `content/en.json` and `content/ar.json`, rebuilds `_site/` and runs `check.py`. A save that would break the site is undone and the reason is shown on the field.
- **A case's number** on the site is its place among the cases that are not hidden. Its `id` in the content files never changes and is never used again.
- **A case's address** (`/work/name.html`) is made from its English name when it is added and cannot change after the first save.

There is no sign-in yet, so `admin.py` listens on `127.0.0.1` only and accepts a save only from the page it served itself. The admin page is also part of the built site (`/admin/`, kept out of search engines). On a plain web server such as GitHub Pages nothing can be saved: a change stays in that browser as a draft and no visitor sees it. Publishing from the live page needs the sign-in that is not built yet; until then, save on this computer and push.

## The Testing switch (while the site is being tested)

Every page has a small Testing switch in the bottom corner. Off, the site is the normal site. On, anyone can pin a comment to a spot on a page, and every section can be shown in six layouts.

- **Adding one.** Press Comment (or the C key), then click the spot. Write the comment, add a name if you like, press Post. A numbered pin stays on that spot.
- **Desktop or Phone.** A comment keeps the layout it was written in: Desktop above 860 px wide, Phone at 860 px and narrower. A desktop comment has a round burgundy pin, a phone comment a tall gold one, and the list can show either kind alone.
- **The list.** Comments opens every comment of this page or of all pages. Choosing one on another page goes there and opens it.
- **Replies, resolve, delete.** A comment can be replied to and resolved by anyone. Delete shows only in the browser that wrote the comment.
- **Copy all** puts every comment on the clipboard as plain text, with its page, layout and the element it sits on.

The comments are shared: they are rows in one Supabase table (`comments.sql`), read and written from the page with a publishable key and no sign-in. The table's rules allow reading, adding, resolving and hiding, and nothing else; a deleted comment is hidden, not removed. Anyone with the site link can comment, so this is for a test address only.

### Six layouts for every section

With Testing on, each section (and the footer) carries a small "Layout 1 to 6" switch on its top edge. Layout 1 is the site as built. Layouts 2 and 3 are other arrangements of the same content. Layouts 4 and 5 are the bold ones: oversized numerals and type, full blocks of burgundy, gold and the step colours (blush, rose, burgundy), uneven columns, rows that turn burgundy under the pointer, a row to swipe. Layout 6 is the one that moves (see below). All of them stay inside the brand rules (flat colour, no gradients or shadows, the two typefaces), and no layout hides copy.

- **A pick is shared.** It is a row in the `layouts` table (`layouts.sql`), so what is picked on one device shows on every device that has Testing on. With Testing off the site always shows layout 1.
- **One pick per section and page kind.** The two languages share it, the eight service area pages share theirs, and so do the case pages. The key is the page kind and the section's place on it, for example `home/3` or `area/1`.
- **Where the layouts are.** `assets/layouts.css`, one block per kind of section (23 kinds, five layouts each; layouts 4 and 5 are in the second part of the file, layout 6 in the last). `testing.js` names a section's kind by what it holds (`KINDS`) and sets `data-kind` and `data-look` on it; the stylesheet starts every rule from those two. Layout 3 of the questions opens every answer and layout 4 keeps one answer open beside the list; the script does both. Layout 4 of the seven stages piles the stage cards under the header while the page scrolls, on screens wider than 860 px and at least 760 px tall.
- **Layout 6 moves.** Its idea is the firm's own picture, a calyx that opens: fields open from a seam, parts are set down from above like the arms of the mark, and the main sentences are lit as they are read.
  - *Arriving.* `testing.js` marks a section and its parts `data-move="wait"` and sets `"go"` when each one scrolls into view (`MOVERS` lists the parts). `layouts.css` says what waiting looks like. A new part to animate needs its selector in `MOVERS` and a `wait` rule.
  - *Following the scroll.* A sentence being lit, the track of the seven stages pulled sideways (wider than 860 px and at least 620 px tall), the field that widens, the name that comes forward, the mark that opens: these use scroll-driven animations inside `@supports`. A browser without them shows the finished state, and the stages become a row to swipe.
  - *Under the pointer.* An area, a case, a value: a field wipes down over it and its words turn. Only on devices with a pointer.
  - *Reduced motion.* Every `wait` rule and every animation is inside `prefers-reduced-motion: no-preference`. With reduced motion the arrangement is still and complete.
- **A comment says which layout it was made on**, at the end of its "on:" line.
- **The Layouts button** of the bar opens a sheet that lists every kind of page, each of its sections by number and name, and the layout that section is in. A section still on layout 1 is set in grey, and the number on the button is how many sections are off layout 1. **Copy all** puts the list on the clipboard as plain text, each line ending with the section's key in brackets (`[home/3]`); **Download** saves the same text as `kalyx-layouts-<date>.txt`. The sheet names the sections by reading the site's own pages when it is first opened: the pages of the menu, plus the first area page and the first case page they link to. A pick whose section is on no page any more is listed last, under "Not on the site now".
- **To make a pick the real design**, move that layout's rules from `layouts.css` into `site.css` as the section's normal rules, then delete the block and the section's row.

To end testing, take the `testing.js` line out of `shell()` in `build.py`. The switch, the pins, the list, the layout switches and the Layouts sheet go with it.

## The request form

The form checks the seven fields and shows the client's own confirmation and error lines. It is not connected to an inbox yet: `site.formEndpoint` in the content files is empty, so a valid request shows a note that nothing was sent. Put the address of a form service there (it receives the fields as JSON by POST) and the form sends for real.

## Checking the copy

`python3 check.py --docs <folder>` compares every paragraph of the client's two Word documents with the built pages. The documents are the client's and are not in this repository.

## Decisions that are not in the client's documents

- **Headings in sentence case.** The brand guidelines ask for it ("How we work"); the copy writes nine headings in Title Case. They are listed in `SENTENCE` at the top of `build.py`; delete a line to show that heading as the copy has it.
- **Arabic typefaces.** The guidelines name none. The site uses Alexandria for headlines (drawn as the Arabic partner of Montserrat) and Noto Sans Arabic for text.
- **Case pages** have no page title or search description in the copy. They use the case name and the challenge sentence.
- **Home shows cases 1, 2 and 8** under "Selected work" (`home.work.selected` in the content files, editable in the admin).
- **The case filter** on Our work is by service area. Case 8 ("most of the eight service areas") is listed under the six areas its deliverables name.
- **The header is burgundy.** The guidelines do not fix its colour; the owner chose burgundy. It carries the reversed wordmark (`assets/wordmark-reversed.svg`), which is the supplied reversed logo without its tagline, and the gold button the guidelines give for a burgundy field.
- **The footer repeats the menu.** The six links of the header, in the same words and order, asked for by the owner. The copy lists only the footer's blurb, its three contact lines and the copyright.
- **WhatsApp.** The owner gave the number (+961 81 610 094; the documents still show the blank). It is the WhatsApp line of `contact.details` in both content files, and every WhatsApp link is drawn from that one line: the corner button on every page, the button under the Contact intro, the link in Contact details and the line in the footer. Put the blank back and all four disappear. `ANSWERED` in `check.py` tells the copy check which blanks have been answered.
- **The rise is set down from the top.** The owner asked for the mark to build from the top arm down; each arm comes in from above.
- **On a phone the rise sits beside the headline** (Home and How we work), not above it, asked for by the owner.
- **The arms of the rise do not touch.** The owner asked for the gap that the guidelines' own drawing shows. Each arm sits 128 units under the one above (`step` in `rise()`); at 104 they touched.
- **The arms pattern is the ground of the closing band.** The guidelines list the pattern for covers only, as a band behind the title; the owner asked for it on the site. It is on the closing call to action of every page and on no other surface (`assets/arms-pattern.svg`, set in `.cta` in `assets/site.css`). Its colour, #793034, is the guidelines' gold at 12% on burgundy, mixed flat.
- **No photographs.** None were supplied, so the site uses none.
- **The site root** opens Arabic for a browser set to Arabic and English for every other.
