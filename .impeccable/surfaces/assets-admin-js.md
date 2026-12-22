---
version: 1
slug: "assets-admin-js"
primary_target: "assets/admin.js"
related_targets: ["assets/admin.css","admin.py"]
---

# Surface brief: the Our work admin

Scope: `_site/admin/`, written by `build.py`, styled by `assets/admin.css`, run by `assets/admin.js`, saved by `admin.py`. Mode: Operate. Who: one admin who adds or corrects a case a few times a month, on a laptop, sometimes on a phone. Task: add, edit, hide, reorder or delete a case in English and Arabic; pick the three cases on Home; keep the client list. Constraints: no sign-in yet (test build); the copy of the eight original cases is the client's; every text exists in both languages.

## Direction contract

THESIS: the admin is the site's own case sheet turned into a form. It refuses the dashboard default of tiles, boxed panels and a modal editor: one ruled column of facts, and the real page beside it.

OWN-WORLD: the site's tokens unchanged. White form on a paper list and a paper preview column, burgundy numerals for the cases, hairline rows under one 2 px burgundy rule, the gold rule once above the case name, gold underline for the chosen preview tab. No cards, no chips, no shadows.

STORY: the admin sees the eight cases as the site numbers them, types a case in two languages side by side, watches the real page change, and saves once.

FIRST VIEWPORT: bar (wordmark, "Our work admin", save state, Save). Under it one light-gold line that says what saving does. Three columns: numbered case list on paper (272 px), the form (name, actions, fields), the preview at phone width (430 px). On a phone: the list alone, then one case at a time.

FORM: list, sheet and live page (master, detail, preview); first of the structures considered, chosen because the task is editing one record against its rendered result. seed: none (unavailable: the owner asked for the panel directly and settled its scope in three answers, so no concept roll was run)

FINISH: checked in a hidden browser at 1440, 1280, 1024 and 390 px with every action driven; not sent to the finish reviewer.

Signature interaction: typing in either language redraws the real page in the preview without losing its scroll position.

Unresolved: sign-in and publishing from the live page.
