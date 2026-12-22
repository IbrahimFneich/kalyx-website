---
version: 1
slug: "assets-testing-js"
primary_target: "assets/testing.js"
related_targets: ["assets/testing.css","comments.sql"]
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

Unresolved: sign-in; pins are tied to an element's place in the page, so a comment can lose its spot when that part of the page is rebuilt.
