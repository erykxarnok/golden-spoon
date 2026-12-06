# Design direction: "Clean Slate"

Status: Implemented across the whole site (marketing pages, investigation and report pages, legal pages, admin, share image). Date: 2026-12-06. Replaces the colour, type and component styling of `0003-night-desk.md`. The illustration, honesty, motion and speed rules from `0002-bold-play.md` still apply.

Reference: [SaaSFrame: Cal.com landing page](https://www.saasframe.io/examples/cal-com-landing-page-2). Credit for the visual direction goes to that page's designers.

## How the values were chosen

The founder shared the SaaSFrame example and two screenshots of it, and asked for the site in that visual language. The live page and the SaaSFrame design data could not be read from this environment (the network proxy refused the page, and no SaaSFrame tool was available). **Every colour, size, radius and spacing value below was estimated from the two screenshots, not measured from the reference's code.** Expect small differences from the original.

What we took from the reference, as a visual language:

- A white page with soft grey (`#f1f2f5`) panels and cells, and white cards with a hairline border.
- A grey rounded navigation bar, with the active link as a white pill and one black button.
- A centred hero: a small announcement pill, a very large tight headline, small illustrations set inline in the headline, a short paragraph and one main action.
- The product shown inside a large rounded grey frame under the hero.
- Near-black buttons with white text, about 10 px radius; secondary buttons white with a hairline or plain grey.
- Small grey label chips above headings, in sentence case.
- A near-black footer.
- Headings in a geometric display face at one weight, with tight letter spacing; reading text in a neutral grotesque.

What we did not take: the reference's name, logo, wording, images, customer logos, figures or testimonials. The site keeps its own content, structure, mascot and illustrations, and invents no numbers or customers.

## The rules

**Colour.**

| Token | Value | Use |
| --- | --- | --- |
| `bg` / `surface` | `#ffffff` | Page and cards |
| `surface-2` | `#f1f2f5` | Grey panels, cells, the product frame, highlights |
| `surface-3` | `#e7e9ee` | Tracks, markers, hover on grey |
| `pill` / `pill-hover` | `#f3f4f6` / `#e8eaee` | Nav bar, label chips, grey buttons |
| `line` / `line-strong` | `#e6e8ec` / `#d4d7dd` | Hairlines and dividers |
| `field` | `#80858f` | Borders that identify a form field |
| `fg` / `ink` | `#111111` | Text; the fill of main actions and selected states |
| `muted` / `subtle` | `#4b5059` / `#62676f` | Secondary text |
| `sand` | `#d8d2c4` | Accent words and the giant wordmark on the black footer and panels |
| `sun`, `bubble`, `sky`, `mint`, `tangerine` | `#ffe03b`, `#ffa9ea`, `#5d7dff`, `#86ebb7`, `#ffb86b` | Small dots and the illustrations only |
| `sky-deep` | `#2f5bd3` | "You" (the customer's business) in text and bars |
| `accent`, `danger`, `warn`, `info` | `#0b7458`, `#c4320a`, `#8f5106`, `#2652c9` | Status meaning |

- **One black action per view.** Main actions are black with white text; on the black panels (`.space`) they turn white with black text. Secondary actions are white with a hairline, or plain grey.
- **No gradients, no bright fills behind text.** Bright colours appear only as small dots and in the illustrations.
- **Print:** the black panels print light grey with dark text; black labels inside them keep white text.

| Pair | Contrast (WCAG 2) |
| --- | --- |
| `fg` on white / `surface-2` / `surface-3` | 18.9 / 16.9 / 15.6:1 |
| `muted` on white / `surface-2` | 8.1 / 7.2:1 |
| `subtle` on white / `surface-2` / `surface-3` | 5.7 / 5.1 / 4.7:1 |
| White on `ink` / `ink-2` | 18.9 / 17.0:1 |
| `sand` on `ink` | 12.5:1 |
| White at 70% on `ink` | 9.5:1 |
| `sky-deep` on white / `surface-2` | 5.9 / 5.3:1 |
| `accent` / `danger` / `warn` / `info` on white | 5.8 / 5.5 / 6.3 / 6.7:1 |
| `warn` on its own 15% tint (legal placeholders) | 5.0:1 |
| Form-field border `field` on white / `surface-2` | 3.7 / 3.3:1 (WCAG 1.4.11 asks 3:1) |

**Type.**

- **Headings:** Cal Sans (SIL OFL 1.1, self-hosted from `@fontsource/cal-sans`, no request to a font service). It is the open-licensed typeface the reference uses; swap it in `src/app/layout.tsx` if you want more distance from the reference. It has one weight, so headings are never bolded or thinned. Letter spacing −0.02em for page and section titles, −0.01em or less for card titles, plus a little word spacing (0.05–0.06em) so words don't run together at large sizes.
- **Reading text:** Inter (variable, SIL OFL 1.1, from `@fontsource-variable/inter`). Geist Mono for codes and small technical labels.
- **Numbers:** no tabular figures in the display face; Cal Sans's tabular comma leaves a visible gap ("$1 ,000").
- **Case:** sentence case everywhere.
- **Phone sizes:** heading sizes follow the screen width (`clamp`), and the longest title word fits a 320 px screen.

**Shape.** Cards 20 px radius, large panels 28 px, buttons 10 px (12 px for the largest), label chips 8 px, inputs 10 px. Depth is a 1 px hairline plus, for floating cards, a soft shadow (`--shadow-float`).

**Share image.** `src/app/opengraph-image.tsx` uses Geist Semibold as a stand-in for Cal Sans, because the image renderer reads only TTF/OTF and Cal Sans is installed as woff2 only.

## Checks run (2026-12-06)

- **Automated scan:** axe-core 4.10, WCAG 2.0, 2.1 and 2.2 A and AA rules, at 1440 px and 390 px. No violations on the marketing pages, the legal pages, the 404 page, the admin login, the investigation preview, the paid investigation page, the full report, and the admin overview, orders, enquiries and investigation pages.
  - One finding was fixed during the work: the orange placeholders for missing legal details on the privacy, terms and refund pages (4.2:1, now 5.0:1 after darkening `warn`).
- **Visual review** at 1440 px and 390 px of the pages above, the open phone menu, print and the share image. Problems found that the scan could not see, all fixed: a gap after the comma in prices, the "What we can and can't promise" box disappearing into a grey panel, the phone menu not lining up with the header bar, the announcement pill cut off at 320 px, and a blank black label in print.
- **Keyboard:** every focus stop on the homepage shows a visible focus ring.
- **Reduce motion:** no animation runs and no content stays hidden.
- **Overflow:** no horizontal scrolling at 320, 360, 390 and 1440 px. No text comes within 10 px of the screen edge on a phone, except inside the scrollable comparison table on `/pricing`.
- **Builds and tests:** type check passes; 77 of 77 unit tests pass; production build succeeds with the free check open and with it closed (`SIMULATED_RESEARCH=false`). With it closed, no page links to `/investigate` (checked on `/`, `/services`, `/pricing`, `/company`, `/methodology`, `/faq`, `/privacy`, `/terms`, `/refunds`).

### Speed

Local production builds of the previous design (commit `b83f413`) and this one. Chromium, 390×844, CPU throttled 4×, medians of 5 alternating runs. Lab numbers on one machine, not field data.

| Page | LCP before → after | Blocking time before → after | Layout shift |
| --- | --- | --- | --- |
| `/` | 216 → 184 ms | 126 → 81 ms | 0 → 0 |
| `/services` | 164 → 144 ms | 82 → 85 ms | 0 → 0 |
| `/pricing` | 140 → 144 ms | 83 → 74 ms | 0 → 0 |

Client navigation from home to `/services`: 210 → 204 ms median. Differences of this size are within run-to-run noise.

- **Fonts preloaded on the homepage:** 173 KB → 141 KB (Geist Sans 69.5 KB and Outfit 32.3 KB replaced by Inter 48.3 KB and Cal Sans 21.5 KB; Geist Mono unchanged).
- **Page weight:** homepage HTML 37.5 → 32.5 KB gzipped; CSS 13.8 → 12.5 KB.

## Keeping it consistent

- Use the tokens in `globals.css`; check the contrast of any new pair first.
- Grey panels and cells, white cards with hairlines. One black action per view.
- Bright colours only as small dots and illustrations, never behind text.
- Headings in Cal Sans at its single weight; nothing bold-black, thin or uppercase.
