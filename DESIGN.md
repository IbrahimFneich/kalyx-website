---
name: Kalyx
description: Business development and executive consulting; the quiet structure around the client's success.
colors:
  burgundy: "#6B1E33"
  gold: "#E3B23C"
  rose: "#AA5768"
  bronze: "#976F1B"
  light-gold: "#FBE9C6"
  white: "#FFFFFF"
  paper: "#F6F4F0"
  ink: "#231B1E"
  muted: "#625A5D"
  line: "#E3DCDE"
typography:
  display:
    fontFamily: "Montserrat, Arial, sans-serif"
    fontSize: "clamp(38px, 3.6vw + 20px, 56px)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Montserrat, Arial, sans-serif"
    fontSize: "clamp(30px, 2.4vw + 18px, 40px)"
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: "Montserrat, Arial, sans-serif"
    fontSize: "clamp(24px, 1vw + 19px, 28px)"
    fontWeight: 600
    lineHeight: 1.29
  subtitle:
    fontFamily: "Montserrat, Arial, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: "28px"
  lead:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: "28px"
  body:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "24px"
  label:
    fontFamily: "Montserrat, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: "16px"
    letterSpacing: "0.14em"
  caption:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "18px"
  numeral:
    fontFamily: "Montserrat, Arial, sans-serif"
    fontSize: "56px"
    fontWeight: 700
    lineHeight: "56px"
    fontFeature: "lnum, tnum"
rounded:
  hairline: "2px"
  slot: "4px"
  base: "6px"
spacing:
  gutter: "24px"
  gutter-phone: "20px"
  container: "1160px"
  band: "clamp(48px, 6vw, 88px)"
  band-cta: "clamp(56px, 8vw, 112px)"
  stack-sm: "16px"
  stack-md: "32px"
  stack-lg: "48px"
components:
  button-primary:
    backgroundColor: "{colors.burgundy}"
    textColor: "{colors.white}"
    rounded: "{rounded.base}"
    padding: "12px 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
  button-ghost:
    backgroundColor: "{colors.white}"
    textColor: "{colors.burgundy}"
    rounded: "{rounded.base}"
    padding: "12px 24px"
    height: "48px"
  button-ghost-hover:
    backgroundColor: "{colors.burgundy}"
    textColor: "{colors.white}"
  button-on-burgundy:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.burgundy}"
    rounded: "{rounded.base}"
    padding: "12px 24px"
    height: "48px"
  button-on-burgundy-hover:
    backgroundColor: "{colors.light-gold}"
    textColor: "{colors.burgundy}"
  chip:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.base}"
    padding: "8px 14px"
    height: "40px"
  chip-pressed:
    backgroundColor: "{colors.burgundy}"
    textColor: "{colors.white}"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.base}"
    padding: "11px 14px"
    height: "48px"
  case-card:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.base}"
    padding: "28px 28px 68px"
  fact-panel:
    backgroundColor: "{colors.light-gold}"
    textColor: "{colors.burgundy}"
    rounded: "{rounded.base}"
    padding: "14px 18px"
  slot:
    backgroundColor: "{colors.light-gold}"
    textColor: "{colors.burgundy}"
    rounded: "{rounded.slot}"
    padding: "1px 6px"
---

# Design System: Kalyx

## Overview

**Creative North Star: "The Quiet Structure"**

Kalyx is the structure around the client's success, so the site is a firm white grid set in burgundy type: calm, solid, precise, never loud. The page is a brand-book page. Paper and white grounds alternate band by band, hairlines divide content instead of boxes, and the one burgundy closing field holds the request. There are no photographs, no stock, and no decoration that the brand guidelines do not supply.

The only drawn shapes come from the logo's Y. The calyx rise is four stacked arms, with ground showing between them, that are set down into place once on load, the top arm first. The arms pattern is the ground of the closing call to action. The gold rule is a 32 x 4 px bar above a headline or a key figure. Every count the firm names (3 levels, 8 areas, 7 stages) is set as a large burgundy numeral. The brand's own line icons are the only pictograms. Missing client data shows as a marked light-gold slot, never as invented content.

Arabic and English are equals. The Arabic pages are a full right-to-left mirror with their own typefaces and roomier leading. Arrows flip to follow the reading direction.

**Key Characteristics:**
- White and paper grounds, burgundy type, gold as a small accent only.
- Flat colour: no gradients, glows, drop shadows or transparency tints.
- Hairline dividers and 2 px burgundy top rules instead of cards and boxes.
- Small corners (6 px) everywhere a corner exists.
- Large burgundy numerals for every named count.
- One calyx rise per page at most.

## Colors

A fixed brand palette: burgundy first, gold as the accent, and about 60% white or paper, 30% burgundy and under 10% gold on any page.

### Primary
- **Kalyx Burgundy** (burgundy): headlines, numerals, icons, primary buttons, the 2 px top rules of lists, the header, full-bleed bands, the closing call to action and the footer. Also the keyboard focus outline, text selection and form caret on light grounds.

### Secondary
- **Calyx Gold** (gold): the 32 x 4 px rule, the top arm of the rise, the main button on a burgundy field, and text or links set on burgundy. Elsewhere it appears only as non-text marks: link underlines, the nav current-page bar, list-tick bars, the pillar II bar, and the focus outline and selection on burgundy.

### Tertiary
- **Rose** (rose): the pillar III bar, the fourth arm of the rise, and the hairlines inside the burgundy footer.
- **Bronze** (bronze): the pillar IV bar and the dashed border of a blank slot.
- **Light Gold** (light-gold): soft panels for key facts and status notes, the fill of blank slots, the third arm of the rise, and the hover state of the gold button.

The brand also fixes light rose (#D99AA8) and blush (#F8E1E5). The build declares them but does not use them. If they are ever used, light rose never carries text, and no surface turns pink.

### Neutral
- **White** (white): the default page ground, cards, inputs and the request form. On burgundy: the reversed wordmark and the header links.
- **Paper** (paper): alternating bands. Paper and white alternate band by band down a page.
- **Ink** (ink): body text, and the primary button's hover fill.
- **Muted Ink** (muted): secondary text, hints, case-card area lists, privacy notes, and input borders at rest.
- **Line** (line): every hairline divider and card border. On burgundy (under the header, above the footer) the hairline is rose.

### Named Rules
**The Fixed Shades Rule.** Only the twelve brand colours exist. No tints made with transparency, no new shades, no gradients. The one shade outside the twelve is the pattern's (#793034): the guidelines define the pattern as gold at 12% on burgundy, and the site paints that mix as one flat colour.

**The Gold Never On White Rule.** Gold never carries text on a white or paper ground. On light grounds gold is only a bar, rule or underline. Gold text appears only on burgundy.

**The Pillar Beside Its Name Rule.** The four service groups take burgundy, gold, rose and bronze as a bar (28 x 6 px) set beside the group's name. Numbers and text stay burgundy whatever the pillar.

## Typography

**Display Font:** Montserrat 700 and 600 (with Arial)
**Body Font:** Inter 400 and 600 (with Arial)
**Arabic:** Alexandria for headlines and labels, Noto Sans Arabic for text, each falling back to the Latin stack and then Arial.

**Character:** A geometric, confident sans for headlines and labels over a neutral, highly legible text face. Plain and structural, never ornamental.

### Hierarchy
- **Display** (700, 38 to 56 px, 1.08): the Home hero headline only.
- **Headline** (700, 30 to 40 px, 1.2): the h1 of every inner page.
- **Title** (600, 24 to 28 px, 1.29): section headlines (h2).
- **Subtitle** (600, 20/28): h3, case names in the work list, and the "signs" list.
- **Lead** (400, 18/28): introductions, the intro line under headlines, prose bodies (max 64 to 72ch).
- **Body** (400, 15/24): running text.
- **Label** (600, 12/16, 0.14em, uppercase): pillar names, case numbers, fact and detail terms, the work-table head.
- **Caption** (400, 12/18): hints, privacy notes, copyright.
- **Numeral** (700, lining tabular figures): level and stage numbers at 56 px (44 px on phones), area numbers at 44 px, and the area badge from 96 to 190 px (88 px on phones). Key figures use 40/48.

Arabic overrides: body 16/28, lead and prose 19/34, labels 13/22 with no letter spacing and no capitals, headings at line-height 1.5.

Between two brand steps a size may scale with the screen (the closing headline and the philosophy statement run from 28 to 40 px); every fixed size is a brand step. Form fields and the phone menu use 16 px so a phone does not zoom on focus.

### Named Rules
**The Sentence Case Rule.** Headlines are in sentence case. Capitals appear only in the label role.

**The Burgundy Numeral Rule.** Every count the firm names is a large burgundy Montserrat 700 numeral. It is never coloured by its pillar and never boxed.

**The Label Is Copy Rule.** The uppercase label role carries copy that the content supplies: group names, case numbers, field and fact terms. It is never an invented kicker above a section headline.

## Layout

A single centred column (container 1160 px wide, 24 px gutters, 20 px under 720 px) stacked as full-width bands. Bands pad by `band` vertically. Paper and white alternate. Burgundy appears as full-bleed fields: a quote or philosophy band, the closing call to action, and the footer.

The grid speaks in 12ths. A split puts a section headline in 4 columns beside 8 columns of content. The hero runs 7 to 4 and an inner page head 8 to 4, with the rise or the area badge at the end. Lists run in equal columns: 3 levels, 5 reasons, 4 audiences, 3 values. The areas run as a 3 / 4.5 / 4.5 row per pillar.

Responsive behaviour:
- **Under 1080 px:** the menu folds behind a button. Without scripts it wraps under the bar.
- **Under 860 px:** splits stack. The rise sits beside the headline, at the end of its line, with the text under both; the area badge moves above the headline.
- **Under 720 px:** long sets (areas, reasons, case cards) become a horizontal swipe rail with snap, so the page stays short. Buttons in an action row stretch.

The header is a sticky burgundy bar, 78 px tall (66 px folded), with the reversed wordmark (white letters, gold Y) and a rose hairline under it. The wordmark keeps clear space equal to the height of the x.

### Named Rules
**The One Rise Rule.** At most one calyx rise per page. It appears on Home and How we work.

**The Gold Rule Rule.** A 32 x 4 px gold bar sits 16 px above a section headline, a closing headline or a key figure. It is the only ornament a headline gets.

## Elevation & Depth

Flat. There are no drop shadows, glows or layered surfaces. Depth comes from ground changes (white, paper, burgundy) and from lines: 1 px line hairlines between items and 2 px burgundy top rules that open a list or table. The build has two `box-shadow` uses, and both draw lines rather than depth: a 1 px inset ring that thickens an invalid field's border, and a zero-blur 1 px line under each folded nav link.

### Named Rules
**The Lines Not Lifts Rule.** Separation comes from a hairline or a ground change, never from elevation. Hover changes a border or an underline colour, never the shadow.

## Shapes

Small corners: 6 px on buttons, chips, inputs, cards, panels and the form. Slots take 4 px and focus outlines 2 px. Lists and tables have no corners because they are open rows divided by lines. The only drawn silhouette is the logo's Y arm (two arms meeting in a point), repeated four times in the rise. Bars are plain rectangles: the gold rule (32 x 4), the pillar bar (28 x 6, 14 x 4 in chips) and list ticks (14 x 4).

## Components

### Buttons
Solid, quiet, legible.
- **Shape:** small corners (6 px), a 2 px border in the fill colour, 48 px minimum height (42 px in the small variant).
- **Primary:** burgundy fill, white Montserrat 600 15/20 label, 12 x 24 px padding.
- **Hover / Focus:** the fill and border go to ink over 0.2 s. Focus shows a 2 px burgundy outline offset 3 px (gold on burgundy grounds).
- **Ghost:** a white fill with burgundy border and label. It fills burgundy on hover.
- **On burgundy:** the main button turns gold with a burgundy label (light gold on hover). The ghost becomes a white outline that fills white on hover.

### Text links
A burgundy Montserrat 600 label with a 2 px gold underline offset 7 px and a trailing 20 px arrow. On hover the underline turns burgundy and the arrow slides 4 px in the reading direction. On burgundy grounds the link turns gold.

### Chips
- **Style:** white with a 1 px line border, 6 px corners, Montserrat 600 13/20. No pillar bar: a pillar colour only sits beside its group name.
- **State:** a burgundy border on hover. Pressed fills burgundy with white text.

### Cards / Containers
- **Corner Style:** 6 px.
- **Background:** white on white or paper bands.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** a 1 px line, turning burgundy on hover. The arrow at the end corner slides 4 px.
- **Internal Padding:** 28 px, with 68 px at the bottom to clear the arrow.

### Inputs / Fields
- **Style:** white fill, 1 px muted-ink border, 6 px corners, 48 px minimum height, Inter 16/24. The label sits above in Montserrat 600 14/20, with a "required" or "optional" hint at the end.
- **Focus:** the global 2 px burgundy outline. Hover turns the border burgundy.
- **Error:** a burgundy border with a 1 px inset ring, plus an error message in burgundy 600 13/20 text below. Colour is never the only signal.

### Navigation
Montserrat 600 14/20 in white on the burgundy header, with a 3 px bottom bar that is clear at rest. A link turns gold on hover, and the current page carries a gold bar. The language switch is in gold Alexandria. A gold small button ("Request a consultation") stays in the bar at every width. Under 1080 px the links fold into a full-width burgundy panel of 16/24 rows divided by rose hairlines.

### Signature: The Calyx Rise
Four Y-arms from the logo stacked one under the other, coloured top to bottom gold, burgundy, light gold, rose. The arms do not touch: each sits 128 units under the one above and an arm is 105 deep, so a band of ground shows between two, as in the guidelines' own drawing. On load each arm comes down 130 px into place from above, the top arm first, staggered by 0.14 s, with the brand ease. Reduced motion shows it static. On Home it is about 330 px wide at the hero's end, and on a phone it sits beside the headline (22% of the screen width, 68 to 132 px), where the headline steps down to 9% of the width so its two lines still fit.

### Signature: The Arms Pattern
The exact arms pattern of the guidelines: the logo's arm, 40 px wide, in columns 66 px apart that alternate pointing down and up, in rows 32 px apart (the proportions of the guidelines' cover, 1 : 1.65 : 0.8), painted in #793034, which is gold at 12% on burgundy. It is the ground of the closing call to action on every page and of no other surface, so a page has one patterned band and the header and footer stay plain burgundy, as on the guidelines' cover. Rows are always whole: the tile is fitted to the band's height, so no arm is cut at its top or bottom edge. The file is `assets/arms-pattern.svg`. The guidelines list the pattern for covers; the owner asked for it on the site.

### Signature: Numbered rows
Levels, stages and areas share one shape: a large burgundy numeral, a heading and a short text, opened by a 2 px burgundy rule and divided by line hairlines. Levels add a 32 px line icon. Area page heads carry a giant numeral badge with the area's 48 px icon.

### Blank slot
Missing client data appears as an inline light-gold slot: a 1 px dashed bronze border, 4 px corners, a burgundy 600 label in square brackets. On a light-gold panel the slot turns white.

## Do's and Don'ts

### Do:
- **Do** open each section with the 32 x 4 px gold rule above the headline, 16 px of space between them.
- **Do** set every named count as a large burgundy Montserrat 700 numeral with lining tabular figures.
- **Do** keep corners at 6 px (4 px for slots).
- **Do** separate items with 1 px line hairlines and open lists with a 2 px burgundy top rule.
- **Do** place a pillar's colour bar beside its group name, and keep the numbers and text burgundy.
- **Do** put gold text and the gold button only on burgundy grounds.
- **Do** mirror the whole layout for Arabic and flip directional arrows.
- **Do** show missing client data as a light-gold slot.

### Don't:
- **Don't** use gradients, glows, drop shadows or transparency tints. Colour stays flat.
- **Don't** set gold text on white or paper. Don't set any text in light rose.
- **Don't** place more than one calyx rise on a page. Don't let the arms of the rise touch.
- **Don't** put the arms pattern on a second surface. It belongs to the closing call to action only; every other burgundy field is plain.
- **Don't** add photographs, stock imagery, flowers, petals or pink surfaces.
- **Don't** set an uppercase kicker above a section headline. The label role carries supplied copy only.
- **Don't** retype, recolour, box or rotate the logo. Use only the supplied files, with the wordmark at 80 px wide or more.
- **Don't** colour a numeral by its pillar.
