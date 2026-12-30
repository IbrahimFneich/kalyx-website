---
version: 1
slug: "assets-testing-js"
primary_target: "assets/testing.js"
related_targets: ["assets/testing.css","assets/layouts.css","comments.sql","layouts.sql"]
---

# Surface brief: the Testing switch

Scope: `assets/testing.js` and `assets/testing.css`, loaded on every public page by `shell()` in `build.py`; the table in `comments.sql`. Mode: Operate. Who: the owner and the client's people looking over the test site, on a laptop and on a phone. Task: point at a spot on a page and say what is wrong with it; read what others said; mark it done. Constraints: with the switch off the site must be exactly the site; no sign-in; the page keeps working while comments are on it.

## Direction contract

THESIS: a reviewer's pencil over the real page. It refuses the chat-widget default (a round floating bubble, a gradient, a branded launcher): one flat bar in the corner, pins on the page, and the site's own paper, burgundy and gold.

OWN-WORLD: the site's tokens unchanged. White bar, card and list with hairlines and one soft shadow so they lift off any band; a 2 px burgundy rule on the card and under the list's title; gold underline for the chosen filter, as in the site menu; text buttons underlined in gold, as the site's links.

STORY: switch on, press Comment, click the spot, write, post. The pin stays where it was put, on the element, at every width.

FIRST VIEWPORT: off, a 44 px switch in the bottom corner where reading starts. On, the same bar grows three buttons: Comment, Comments with a count, and Layouts with a count.

FORM: pins on the page, a card beside the pin, a list at the far edge (a sheet and a full screen on a phone). Chosen because a comment is about a place, so the place is the primary view and the list is the index. seed: none (the owner asked for comments "like on an artifact", which fixes the form).

FINISH: driven in a hidden browser at 1440, 1280, 1000 and 390 px in English and Arabic; not sent to the finish reviewer.

Signature: the pin's shape says where it was written. Round and burgundy for a desktop layout, tall and gold for a phone layout.

Layout switch (added later): with Testing on, every section and the footer carries a six-way switch on its top edge, at the end of the content column: a white strip with the word Layout and the numerals 1 to 6, the chosen one filled burgundy. It straddles the section's edge so it never sits on content. Layouts 2 to 6 are in `assets/layouts.css` (23 kinds of section, five each). 2 and 3: rows, tiles, a burgundy or paper or light gold field, a centred column, a row to swipe on phones. 4 and 5 (added on request for more creative ones, his choice: bold, inside the brand): oversized numerals and type, colour blocks that reach the page edge, the step colours blush to burgundy, a gold field, uneven columns, rows that turn burgundy under the pointer, stage cards that pile under the header on scroll, a zigzag timeline, questions with the open answer beside them. 6 (added on request for one "really creative, with motion and transitions"; his choice: wild motion, brand colours) is the one that moves. Motion thesis: the calyx opens. Focal moments: the hero's burgundy field set down with the V of the mark leading and the mark opening as the page scrolls on; the philosophy sentence lit as it is read; the seven stages on one track the page pulls sideways. Materials by meaning: clip-path for fields that open from a seam, a drop from above for parts that arrive (the arms of the mark arrive this way), a two-tone fill for sentences being read. Each kind of section has its own arrival, none is a generic fade. Parts wait and go by `data-move`, set by the script through an IntersectionObserver; scroll-linked effects are scroll-driven animations behind `@supports`; everything that moves is inside `prefers-reduced-motion: no-preference`. They keep the site's tokens (flat colour, no gradients, no shadows) and never hide copy. A pick is shared through the `layouts` table. Checked in a hidden browser: every section in its six layouts at 1440, 1000 and 390 px; layout 6 also scrolled from top to bottom with motion on, frames looked at on sheets, English and Arabic, and looked at on sheets.

Layouts sheet (added later, on the owner's request for an export of what is chosen "by page, by section, which layout"; his choices: a list with Copy and Download, every section listed). A fourth bar button, Layouts, with the number of sections off layout 1. It opens in the list's place, and the two take turns: a 2 px burgundy rule under the title, one line with the count of changed sections, then a group for each kind of page in the menu's order (the shared kinds, area and case pages, say so in a line under their name). A row is the section's number, its name and its layout at the end of the line; burgundy for a changed section, grey for one still on layout 1, so the changed ones read first. Foot: Copy all, Download, Refresh, as the list's text buttons. On a phone the bar keeps its words: the three drawings and the word beside the switch give the room, and under 340 px the counts go too.

Unresolved: sign-in; pins are tied to an element's place in the page, so a comment can lose its spot when that part of the page is rebuilt.
