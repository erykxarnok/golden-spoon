# Design direction: "Night Desk"

Status: Implemented across the whole site (marketing pages, investigation and report pages, legal pages, admin, share image). Date: 2026-12-05. Replaces the colour and type of `0002-bold-play.md`. The layout, illustrations, honesty, motion and speed rules from `0002` still apply.

## Why

The founder shared a dark dashboard design (a task and calendar app) and asked for the site in that *type* of text and colour.

What defines that style, and what we took from it:

- A near-black page with dark grey, generously rounded cards and a faint lit top edge instead of shadows.
- White text in a clean geometric sans-serif, at regular and medium weights, in sentence case, with normal tracking.
- A very thin, oversized numeral as the focal point of a card.
- Grey secondary text.
- One golden-yellow gradient card with dark text for the most important thing on screen.
- Small bright dots (green, blue, orange, yellow, pink) for people and categories.
- The active button is a white circle or pill with dark content; the others are thin outlines.
- Dashed outlines.

What we did not take: the reference's layout, content, icons or exact values. The site keeps its own structure, mascot and illustrations.

## The rules

**Colour.**

| Token | Value | Use |
| --- | --- | --- |
| `bg` | `#0b0b0c` | Page |
| `surface-2` | `#161618` | Full-width section panels |
| `surface` | `#1e1e21` | Cards |
| `surface-3` / `pill` | `#2a2a2e` / `#28282c` | Pills, chips, tracks, highlights on panels |
| `line` / `line-strong` | `#2c2c30` / `#3e3e44` | Dividers |
| `field` | `#7c7c84` | Borders that identify a form field |
| `fg` | `#f4f4f2` | Text, and the fill of main actions and selected states |
| `muted` / `subtle` | `#b8b8be` / `#94949c` | Secondary text |
| `ink` | `#141414` | Text on any bright fill or white pill |
| `sun`, `bubble`, `sky`, `mint`, `tangerine` | `#f6d04d`, `#f28ad9`, `#5b84ff`, `#3dd68c`, `#ff9f2e` | Dots, tags, stickers, illustrations, the hero cards |
| `sky-deep` | `#8eabff` | "You" (the customer's business) in text and bars |
| `accent`, `danger`, `warn`, `info` | `#4fd69c`, `#ff8a6b`, `#f2b54a`, `#8eabff` | Status meaning, lightened for dark surfaces |

- **The golden card** (`.golden`, a gradient from `#fbe58a` through `sun` to `#f1c43f`, ink text) is used at most once per view: the page-end band, "What we can and can't promise", the Fifty Worlds column in comparisons, the agency column header, admin messages. Inside it the main button turns ink and the outline button turns ink (rules in `globals.css`).
- **Text on a bright colour is always ink.** White on these colours fails contrast.
- **Main actions and selected states are white with ink text** (the "lit-up" button). Secondary actions are thin white outlines. On raised panels (`.space`) the main action is sun with ink text.
- **Print:** under `@media print` the colour tokens swap back to light values, so reports and pages print on white paper with dark text.

| Pair | Contrast (WCAG 2) |
| --- | --- |
| `fg` on `bg` / `surface` / `surface-3` | 17.9 / 15.1 / 13.0:1 |
| `muted` on `surface` | 8.4:1 |
| `subtle` on `bg` / `surface` / `surface-3` | 6.5 / 5.5 / 4.75:1 |
| Ink on sun / bubble / sky / mint / tangerine | 12.3 / 8.3 / 5.4 / 9.8 / 9.0:1 |
| Ink on the golden gradient (lightest to darkest stop) | 14.6 to 11.2:1 |
| Ink on `fg` (white pills) | 17.9:1 |
| `sky-deep` on `surface` / on the "you" row tint | 7.5 / 6.4:1 |
| `accent` / `danger` / `warn` on `surface` | 9.1 / 7.2 / 9.1:1 |
| Form-field border `field` on `surface` / `surface-3` | 4.0 / 3.45:1 (WCAG 1.4.11 asks 3:1) |

**Type.**

- **Font:** Outfit (variable, SIL OFL, self-hosted from `@fontsource-variable/outfit`, no request to a font service) for headings and reading text. Geist Mono for codes, step numbers and small labels.
- **Weights:** headings 500; reading text 400; the homepage headline 300; big numbers (prices, stats, card numbers) 200–300. No bold or black display weights.
- **Case and tracking:** sentence case everywhere, no uppercase. Tracking −0.01em for headings and card titles, −0.02em for page and section titles, −0.03 to −0.035em only for very large thin numerals and the hero.
- **Phone sizes:** heading sizes still follow the screen width (`clamp`), and the longest title word fits a 320 px screen.

**Shape.** Cards 30 px radius, full-width panels 40 px (32 px on phones), buttons and inputs are pills, badges 12 px. Depth comes from a 1 px lit top edge (`--shadow-soft`), not drop shadows. Raised panels (`.space`) are a lighter dark grey with faint dashed orbits.

## Checks run (2026-12-05)

- **Automated scan:** axe-core 4.10, WCAG 2.0, 2.1 and 2.2 A and AA rules, at 1440 px and 390 px. No violations on the marketing pages, the legal pages, the 404 page, the admin login, the investigation preview, the paid investigation page, the full report, and the admin overview, orders, enquiries and investigation pages.
  - Two findings were fixed during the work: the "(you)" row in the report (blue on a yellow tint, now a blue tint) and a scrollable admin table that could not be reached by keyboard.
- **Visual review** at 1440 px and 390 px of every page above, the open phone menu, and the share image. Two problems found that the scan could not see were fixed: white text on the white menu button, and dark text on the dark step number in print.
- **Keyboard:** every focus stop on the homepage shows a visible focus ring; the carousel works from the keyboard.
- **Reduce motion:** no animation runs and no content stays hidden.
- **Overflow:** no horizontal scrolling at 320, 360, 390 and 1440 px. No text comes within 10 px of the screen edge on a phone, except inside the scrollable comparison table on `/pricing`.
- **Print:** checked on `/services` in print mode: white paper, dark text, readable step numbers.
- **Builds and tests:** type check passes; 77 of 77 unit tests pass; production build succeeds with the free check open and with it closed (`SIMULATED_RESEARCH=false`). With it closed, no page links to `/investigate`.

### Speed

Local production builds of the previous design (commit `0c31ba9`) and this one. Chromium, 390×844, CPU throttled 4×, medians of 5 alternating runs. Lab numbers on one machine, not field data.

| Page | LCP before → after | Blocking time before → after | Layout shift |
| --- | --- | --- | --- |
| `/` | 216 → 216 ms | 164 → 158 ms | 0 → 0 |
| `/services` | 164 → 164 ms | 153 → 117 ms | 0 → 0 |

A second set of runs over five pages gave the same picture: differences of a few tens of milliseconds in both directions, within run-to-run noise. Client navigation from home to `/services`: 238 → 256 ms median, also within noise (single runs 224–367 ms before, 244–283 ms after).

- **Font:** the headline font file went from 44.9 KB (Inter Tight) to 32.3 KB (Outfit).
- **Page weight:** homepage HTML 38.4 → 38.1 KB gzipped; CSS 13.8 → 14.1 KB.

## Keeping it consistent

- Use the tokens in `globals.css`; check the contrast of any new pair first.
- One golden card per view. Everything else is dark grey.
- One main action per view, as a white pill. Secondary actions are thin outlines.
- Bright colours only as small dots, tags, stickers, illustrations and the hero cards, always with ink text.
- Big numbers are thin; headings are medium; nothing is bold-black or uppercase.
