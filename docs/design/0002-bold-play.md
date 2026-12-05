# Design direction: "Bold Play"

Status: Superseded on 2026-12-05 by `0003-night-desk.md` (colour and type). Its layout, illustration, honesty, motion and speed rules still apply. Date: 2026-12-03. Replaces the look in `0001-quiet-premium.md`; its speed rules still apply.

## Why

The founder shared a reference landing page (an AI tutor site) and asked for the whole site in that *type* of style, without copying it.

What defines that style, and what we took from it:

- One huge, ultra-bold, uppercase headline, with a 3D clay character overlapping the type.
- A short, bold, multi-line subheading next to it.
- A centred grey pill navigation, the logo on the left and an arrow link on the right.
- A black, slightly tilted pill button with an arrow.
- Dashed concentric orbit lines, with floating clay objects around the headline.
- A row of bright, tilted cards at the bottom with vertical titles. The front card stands upright, with its illustration popping out of the top. Round, outlined arrow buttons move the row.

What we did not take: the reference's character, artwork, logo, words, exact colours or layout. Every illustration is original and drawn in code (`src/components/art.tsx`):

- **The mascot:** a blue planet with round glasses, a sprout and a yellow ring.
- **Objects tied to the product:**
  - a magnifier (research);
  - a chat bubble (AI answers);
  - a medal (being recommended);
  - bars (visibility);
  - a check badge (the action plan);
  - sparkles and small planets.

## The rules

**Colour.** White paper and near-black ink (`#141414`) carry every page.

- Five bright colours are for cards, stickers, tags and illustrations only: `sun`, `bubble`, `sky`, `mint` and `lilac`.
- Text on a bright colour is always ink, never grey. Muted grey on sky is 2.4:1 and fails.
- Status colours keep their meaning in reports:
  - `accent` (green) for calculated or positive results;
  - `danger`;
  - `warn`;
  - `info`.
- "You" (the customer's own business) is `sky-deep` everywhere: label and bar, in the homepage illustration and in the real preview and report.
- A selected state is shown in ink (filled or bordered). A sun-yellow border on white is only 1.5:1, too faint to signal state.

| Pair | Contrast (WCAG 2) |
| --- | --- |
| `fg` on white | 18.4:1 |
| `muted` on white | 8.7:1 |
| `subtle` on white / `surface-2` / `pill` | 5.4 / 4.9 / 4.6:1 |
| Ink on sun / bubble / sky / mint / lilac | 14.0 / 10.6 / 5.1 / 12.8 / 10.7:1 |
| White on `sky-deep`, `sky-deep` on white | 6.0:1 |
| Sun on ink (dark panels) | 14.0:1 |
| `accent` / `danger` / `warn` on white | 5.8 / 5.5 / 5.2:1 |
| Form-field border `field` (`#8a8a85`) on white / `surface-2` | 3.5 / 3.2:1 (WCAG 1.4.11 asks 3:1) |
| Dark-panel field border (white 40% on ink) | 3.8:1 |
| Legal placeholder text (`#7d4500` on its tint) | 6.3:1 |

**Type.**

- **Fonts:**
  - Inter Tight (variable, self-hosted from `@fontsource-variable/inter-tight`, no font request to another site) for headlines, big numbers and card titles;
  - Geist Sans for reading text;
  - Geist Mono for codes and step numbers.
- **Weights:** headlines 800–900; the homepage headline is 900 and uppercase.
- **Tracking is never tighter than −0.04em.** At −0.05em and tighter, Black-weight letters touch, and at some sub-pixel positions the joins show hairline seams.

  | Text | Tracking |
  | --- | --- |
  | Hero | −0.04em |
  | Page titles | −0.04em |
  | Section titles | −0.036em |
  | Card titles | about −0.025em |
  | Small display text | −0.01 to −0.015em |

- **Word spacing:** headings get `word-spacing: 0.04em`. Inter Tight's word space is narrow, and tight tracking narrows it further.
- **Phone sizes:** heading sizes follow the screen width (`clamp`), so the longest title word ("recommendations") fits a 320 px screen. `break-words` only splits a word that cannot fit on a line of its own.
- **Headings per page:** every page has exactly one `<h1>`.

**Shape.**

- **Radii:** cards 28 px; full-width panels 40 px (32 px on phones); buttons and inputs are pills.
- **Badges:** 12 px radius. On their 24 px height that is a full pill, and a badge that wraps on a phone becomes a tidy rounded box instead of spilling out.
- **Dark "space" panels:** ink with faint dashed white orbits. Used for the footer, the featured package and "Your biggest gap".
- **Form fields:** 2 px `field` borders, ink on focus, 16 px text so phones don't zoom.

**Illustration.**

- **Inline SVG, no image files.** Every piece is `aria-hidden`.
- **Unique IDs:** each instance takes an `id` prop. Gradient IDs must be unique per page; a duplicate ID silently breaks the second copy's gradients.
- **Inner page heroes (`PageHero`):** art is shown only from `lg` up. On phones the title gets the full width.
- **Motion:** pieces pop in once on first paint (`animate-pop`, transform and opacity only, staggered with `--pop-delay`). Text is never animated, so the headline, usually the largest paint, is never delayed.

**The homepage hero.**

- **The headline:** "BE [mascot] THE / ANSWER!". The mascot and orbits sit in the middle cell of a three-column grid, so they stay centred between the words at every width.
- **Stacking:** the headline is positioned (`z-0`), which creates a stacking context. Its siblings (subheading, intro, cards) therefore need `relative z-10`, or the orbit lines paint over them.
- **The card carousel (`src/components/hero-cards.tsx`):**
  - five cards that wrap around;
  - arrow buttons and the keyboard's left and right arrow keys move it;
  - a polite live region announces "3 of 5: Sources";
  - cards that aren't in front are `inert` and `aria-hidden`, so keyboard focus never lands inside a hidden card;
  - the cards describe what an audit contains, not results.

## Honesty

- **Illustrative graphics:** graphics that look like results are labelled "Illustrative" inside the graphic.
- **Gemini-only disclosure:** a strip under the homepage hero states what is measured: Google Gemini through the official Gemini API, not the consumer Gemini app or other assistants.
- **Calls to action follow reality** (`src/lib/free-check.ts`):
  - With no AI platform configured, every main button and the footer link become "Request an audit". No page links to the free check while it is closed.
  - Pages are pre-built, so redeploy after adding the key.
- **Share image:** it says only "AI visibility audits". It makes no claim about a free check.
- **Legal placeholders** ("[LEGAL ENTITY NAME]", "[DATE]") stay visible and highlighted until real, reviewed details are set. Nothing is invented.

## Motion and speed

`0001` still applies:

- 150 ms hover and press;
- 240 ms page change;
- reveals only below the fold;
- everything respects "reduce motion".

New in this design:

| Interaction | Timing |
| --- | --- |
| Carousel move | 300 ms on position and tilt, with the shared easing; titles cross-fade in 200 ms |
| Card illustration popping out of the front card | 420 ms, slight overshoot (`--ease-spring`) |
| Decorative pieces on first paint | 700 ms, once, staggered |
| Looping animations | None, except live status: the progress dot and the submit spinner |

### Measured

**Method:**

- Local production builds of the previous design (commit `9d58a39`) and this one.
- Chromium, 390×844 phone viewport, CPU throttled 4×.
- Medians of 5 alternating runs.
- Lab numbers on one machine, not field data. Differences of a few tens of milliseconds are within run-to-run noise: on `/pricing`, single runs ranged from 132 to 260 ms on the old build and from 144 to 216 ms on the new one.

| Page | LCP before → after | Blocking time before → after | Animations running after load | Layout shift |
| --- | --- | --- | --- | --- |
| `/` | 272 → 216 ms | 301 → 154 ms | 0 → 0 | 0 → 0 |
| `/services` | 192 → 184 ms | 204 → 220 ms | 0 → 0 | 0 → 0 |
| `/pricing` | 180 → 220 ms | 120 → 149 ms | 0 → 0 | 0 → 0 |
| `/company` | 240 → 204 ms | 205 → 165 ms | 0 → 0 | 0 → 0 |
| `/investigate` | 180 → 164 ms | 135 → 151 ms | 0 → 0 | 0 → 0 |

**Other results:**

- **Client navigation:** from home to `/services`, until the new title shows, 343 → 295 ms median.
- **Page weight:** the art is inline SVG, so pages got heavier. The homepage HTML went from 24 KB to 38 KB gzipped; the CSS from 11 KB to 14 KB.
  - The measured paint and blocking times on the homepage still improved.
  - If page weight ever matters more, move the art into cached SVG files.
- **Page height:** on a phone the homepage is 13,554 → 16,484 px. Larger type and the card row take more room.

### Accessibility checks run

- **Automated scan:** axe-core 4.10 WCAG 2.0, 2.1 and 2.2 A and AA rules, at 1440 px and 390 px. No violations on:
  - the marketing pages;
  - the legal pages;
  - the 404 page;
  - the investigation preview;
  - the full report;
  - the admin pages.
- **Keyboard:** every focus stop on the homepage shows a visible focus ring, and the carousel works from the keyboard.
- **Reduce motion:** no animation runs and no content stays hidden.
- **Overflow:** no horizontal scrolling at 320, 360, 390 and 1440 px. No text comes within 10 px of the screen edge on a phone, except inside the scrollable comparison tables. Those keep their row labels pinned on phones and can be scrolled with the keyboard.

## Keeping it consistent

- **Colours:** use the tokens in `globals.css`. Check the contrast of any new pair first.
- **Calls to action:** one main action per view, as an ink pill. Secondary actions are outlined. On dark panels, the main action is sun with ink text.
- **New illustrations:** add them to `art.tsx` with an `id` prop, `aria-hidden`, and transform-only motion.
- **No decorative looping animation.**
- **Display text:** set it in `font-display`, with tracking from the table above.
- **Pages:** prefer static pages, and read URL parameters in the browser. Add a `loading.tsx` to any page that must render per request.
