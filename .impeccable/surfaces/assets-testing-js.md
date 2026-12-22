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

FIRST VIEWPORT: off, a 44 px switch in the bottom corner where reading starts. On, the same bar grows two buttons, Comment and Comments with a count.

FORM: pins on the page, a card beside the pin, a list at the far edge (a sheet and a full screen on a phone). Chosen because a comment is about a place, so the place is the primary view and the list is the index. seed: none (the owner asked for comments "like on an artifact", which fixes the form).

FINISH: driven in a hidden browser at 1440, 1280, 1000 and 390 px in English and Arabic; not sent to the finish reviewer.

Signature: the pin's shape says where it was written. Round and burgundy for a desktop layout, tall and gold for a phone layout.

Layout switch (added later): with Testing on, every section and the footer carries a five-way switch on its top edge, at the end of the content column: a white strip with the word Layout and the numerals 1 to 5, the chosen one filled burgundy. It straddles the section's edge so it never sits on content. Layouts 2 to 5 are in `assets/layouts.css` (23 kinds of section, four each). 2 and 3: rows, tiles, a burgundy or paper or light gold field, a centred column, a row to swipe on phones. 4 and 5 (added on request for more creative ones, his choice: bold, inside the brand): oversized numerals and type, colour blocks that reach the page edge, the step colours blush to burgundy, a gold field, uneven columns, rows that turn burgundy under the pointer, stage cards that pile under the header on scroll, a zigzag timeline, questions with the open answer beside them. They keep the site's tokens (flat colour, no gradients, no shadows) and never hide copy. A pick is shared through the `layouts` table. Checked in a hidden browser: every section in its five layouts at 1440, 1000 and 390 px, English and Arabic, and looked at on sheets.

Unresolved: sign-in; pins are tied to an element's place in the page, so a comment can lose its spot when that part of the page is rebuilt.
