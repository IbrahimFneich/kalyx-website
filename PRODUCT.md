# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML, one stylesheet, one script, no framework. `build.py` (Python standard library only) writes every page from `content/en.json` and `content/ar.json` into `_site/`, so the 46 pages share one header, footer and layout and any host can serve them.

## Users

Owners and senior managers of businesses in the Arab market who are deciding whether to contact a consulting firm: entrepreneurs, family businesses, small and medium companies, groups, retailers, government entities, nonprofits and individual leaders. They read in Arabic or in English, often on a phone.

## Product Purpose

Introduce Kalyx, a business development and executive consulting firm, and get the visitor to request a consultation. Success is a submitted consultation request.

## Positioning

One firm delivers consulting, implementation and training across eight service areas, so the people who make the recommendation also carry it out and train the team on it.

## Operating Context

Six main pages (Home, About us, Services, How we work, Our work, Contact us), one page per service area (8), one page per case (8), plus a not-found page, in English (left to right) and Arabic (right to left). Every "Request a consultation" button leads to the request form on the Contact page.

## Capabilities and Constraints

- Copy is fixed by the client's two "Developer Copy" documents (English and Arabic). It is imported word for word; nothing is reworded. `check.py` compares every paragraph of the documents with the built pages.
- Anything in square brackets in the copy is a blank for real data (numbers, client names, testimonials, phone, email, address, founding year, city, region). Blanks stay visible as marked slots until the client supplies them. Nothing is invented.
- The eight cases are layout templates; their names, figures and testimonials are not real yet.
- The consultation form has no backend yet: `site.formEndpoint` in the content files is empty, so a valid submit shows an honest "nothing was sent" note.
- No photographs were supplied. The site uses none, and no stock.

## Brand Commitments

Source: "Kalyx - Brand Guidelines", version 1.1.

- Idea: Kalyx is the quiet structure around the client's success. Calm, solid, precise, never loud.
- Logo: supplied files only, never retyped, recoloured, boxed or rotated. Full logo at 160 px wide or more, wordmark down to 80 px, the Y alone down to 16 px. Clear space on every side equals the height of the letter x.
- Colour: burgundy #6B1E33 first, gold #E3B23C as the accent; about 60% white or paper, 30% burgundy, under 10% gold. Fixed shades only: rose #AA5768, light rose #D99AA8, blush #F8E1E5, bronze #976F1B, light gold #FBE9C6. Neutrals: white, paper #F6F4F0, ink #231B1E, muted ink #625A5D, line #E3DCDE. No other tints, no transparency, no gradients, glows or drop shadows.
- Gold never carries text on white. Light rose never carries text.
- Pillar colours mark the four service groups (burgundy, gold, rose, bronze) on bars and tabs; the group's name always sits beside its colour; numbers and text stay burgundy.
- Type: Montserrat 700 and 600 for headlines and labels, Inter 400 and 600 for text, Arial as fallback. Scale in px: display 56/60, H1 40/48, H2 28/36, H3 20/28, eyebrow 12/16, lead 18/28, body 15/24, caption 12/18. Headlines in sentence case; capitals only for eyebrows.
- Graphics come from the arms of the logo's Y: the calyx rise (four stacked chevrons that do not touch, one per page at most), the gold rule (32 x 4 px above a headline or key figure), large burgundy numerals for the areas (1 to 8), levels (1 to 3) and stages (1 to 7). The arms pattern is the ground of the closing call to action on every page and of no other surface (the guidelines list it for covers; the owner asked for it on the site on 2026-12-23). Corners are small.
- Icons (guidelines section 06): one line style, 24 px grid, 1.75 px stroke, round ends, burgundy (white on burgundy); gold for one highlighted icon only. The guidelines draw one icon for each of the eight service areas and one for each of the three service levels, shown beside its number and name. The site shows them that way at every width.
- Voice: plain and specific, the client is the subject, no urgency words, no exclamation marks, no emoji. English addresses "you" and starts buttons with a verb; Arabic addresses the visitor in the plural and writes buttons as nouns.
- Site owner's standing preferences: professional, not decorative; no flowers or petals; no pink surfaces; strong on a phone; a short Home page; one visible creative idea inside the professional frame.

## Evidence on Hand

- The client's documents (kept outside this repository): website copy in English and Arabic, catalog in English and Arabic, brand guidelines, two logo PDFs.
- No photographs, no client logos, no real testimonials, no real figures.

## Product Principles

- The firm stays in the background: the client's business is the bloom, Kalyx is the structure that holds it.
- Say what is delivered, at which level, in plain words.
- Never show a claim the client has not supplied.
- Arabic and English are equals: neither is a translation layer over the other.

## Accessibility & Inclusion

WCAG 2.2 AA: text contrast 4.5:1 or more using only the pairs the brand guidelines pass, visible keyboard focus, one h1 per page, labelled form fields with errors in text, reduced motion respected, full right-to-left layout for Arabic.
