# Design direction: "Quiet" (premium, fast)

Status: Superseded by `0002-bold-play.md` for the look (2026-12-03). The speed rules below still apply. Date: 2026-12-03.

## Why

Feedback: the site didn't feel premium, and it felt laggy.

What we found on the previous design ("Aurora"):

- **Too many ideas competing.** The hero had an orbit animation, tilted floating cards, a squiggle, a bento grid, chips and pills, gradient text and glow shadows. The homepage was 10,666 px tall on desktop and 17,512 px on a phone, and made the same point ("people now ask AI") three times.
- **Neon accents read as hype, not trust.** Mint (`#57f2c8`) as a big glowing button fill and mint-to-violet gradient text looked closer to a crypto launch than to an evidence-based intelligence company.
- **A gimmick on every heading.** A serif italic accent word in every headline stops being special.
- **Motion that cost more than it gave.** 21 animations looped forever on the homepage. A headline re-rendered one `<span>` per letter on every scroll frame. Reveals took 0.7 s plus delays, and content waited hidden until JavaScript loaded.
- **Pages that were slow to open.** `/services` and `/investigate` were rendered per request only to read one URL parameter. In production that means a server round trip, sometimes a cold start, and no prefetching.
- **Gaps in the details.** Five different corner radii, heavy shadows, pages without an `<h1>`, and a "Most popular" badge with no sales data behind it.

## What premium B2B sites have in common

From current reviews of B2B SaaS design ([Big Human](https://www.bighuman.com/blog/saas-website-design), [Veza Digital](https://www.vezadigital.com/post/best-b2b-saas-websites-2026), [Huemor](https://huemor.rocks/blog/7-design-rules-for-professional-websites/), [Webstacks](https://webstacks.com/blog/top-saas-website-design-trends)). These are practitioner opinion, not conversion data:

- **Restraint.** Typography and whitespace carry the hierarchy. Two or three colours. Motion only where it means something.
- **One clear above-the-fold story.** A headline, one supporting line, one main action, and the product itself as the image.
- **Proof over decoration.** Real product UI (or a clearly labelled illustration of it), not abstract art.

On timing, interface guidance converges on about 100–150 ms for hover and press feedback, and 200–300 ms for larger changes such as a panel or page entering ([NN/g on animation duration](https://www.nngroup.com/articles/animation-duration/), [Material motion](https://m1.material.io/motion/duration-easing.html), [SAP Fiori timing](https://www.sap.com/design-system/fiori-design-web/v1-154/foundations/interaction/timing)).

Next.js only prefetches a dynamic route fully when it has a `loading` file; static routes are prefetched whole ([Next.js: linking and navigating](https://nextjs.org/docs/app/getting-started/linking-and-navigating)).

## The rules

**Colour.** Neutral paper (`bg #fafafa`, white surfaces, hairline `line #e7e7ea`) and ink (`fg #0b0b0f`) carry the page.

- Ink is the main button.
- Colour is kept for meaning:
  - `accent` (green, 5.5:1 on paper) for small labels;
  - `accent-fill` for data marks;
  - `danger` for "not named".
- Mint stays the brand light. It is used in the logo, on dark panels, and for the brand button on dark panels only.
- All text pairs meet WCAG AA. The ratios are in `globals.css`.

**Type.**
- Geist throughout, medium weight, tight tracking on headings, one heading size scale.
- One serif italic phrase on the whole site: the home headline ("in the age of AI"). The wordmark keeps its serif "Worlds".
- Every page has exactly one `<h1>`. `SectionHeading as="h1"` handles page titles.

**Shape.**
- 16 px radius for cards and panels, 24 px for full-width dark panels, pill buttons.
- Hairline borders instead of shadows. A soft shadow only on the one floating product panel.
- Grids of related items use a single hairline grid (`gap-px` on `bg-line`) rather than separate cards.

**Content.**
- The homepage shows the product: an illustrative report panel, labelled "Illustrative" in the panel and in its caption.
- Sections, in order:
  1. hero
  2. the shift
  3. what we do
  4. inside the audit
  5. how it works
  6. not an SEO agency
  7. services
  8. FAQ
  9. footer call to action
- Segments and the "why the name" story live on the Company page.

**Honesty.**
- No unbacked claims. "Most popular" became "Recommended", our suggestion and not a sales statistic.
- The main call to action follows reality. With no AI platform configured, the site offers "Request an audit" instead of a free check that can't run (`src/lib/free-check.ts`). Pages are pre-built, so redeploy after adding an AI key.

## Motion and speed

| Interaction | Timing |
| --- | --- |
| Hover, press | 150 ms, one easing curve (`--ease-out`, fast start and soft landing); buttons scale to 0.97 when pressed |
| Page change | New page content fades in over 240 ms, on client navigation only, never on first load |
| Scroll reveal | 500 ms fade, at most 160 ms stagger; only for content that starts below the fold (on-screen content is never hidden or delayed) |
| FAQ | Opens and closes smoothly where the browser can animate to `auto` height; elsewhere it snaps |
| Mobile menu | 200 ms fade; closes on Escape, tap outside or navigation |
| Report preview | Bars grow once on load |
| Looping animations | None, except the live progress dot while an investigation runs |

All motion respects "reduce motion".

Speed changes:

- `/services` and `/investigate` are now static. URL parameters are read in the browser, so both pages are served from the CDN and prefetched by links.
- Pages rendered per request (legal pages, investigations) show an instant loading state, so a click always answers immediately.
- The website check form navigates in-app instead of reloading the page.
- The header blur is desktop only. Phones get a near-opaque header, because blurring on every scroll frame costs most there.
- One fewer font file: the unused serif upright.
- Smooth scrolling is switched off during page changes (`data-scroll-behavior`), so a new page opens at the top instantly.

### Measured

Method:
- Local production build, Chromium, 390×844 phone viewport, CPU throttled 4×.
- Medians of 5 alternating runs of the old and new builds.
- These are lab numbers on this machine, not field data from real visitors.
- In production the navigation gain should be larger, because `/services` was previously a server round trip that couldn't be prefetched.

| Page | LCP before → after | Blocking time before → after | Animations running after load |
| --- | --- | --- | --- |
| `/` | 264 → 200 ms | 251 → 136 ms | 21 → 0 |
| `/services` | 204 → 180 ms | 145 → 143 ms | 0 → 0 |
| `/pricing` | 168 → 136 ms | 107 → 99 ms | 0 → 0 |
| `/company` | 196 → 156 ms | 150 → 118 ms | 1 → 0 |
| `/investigate`* | 180 → 180 ms | 162 → 156 ms | 0 → 0 |

\* From a second 5-run pass, after a change to how the page reads its URL parameter.

Other results:
- Client navigation from home to `/services`, until the new title shows: 279 → 216 ms median.
- Homepage height: 10,666 → 7,676 px on desktop, 17,512 → 13,379 px on a phone.
- Layout shift: 0 before and after.

## Keeping it consistent

- New colour? Use a token from `globals.css`. Need a new one? Check its contrast first.
- One main action per view, in ink. Secondary actions are outlined.
- `data-reveal` goes on wrappers, never on elements with their own transitions, and never on content above the fold that matters for first paint.
- No looping animation unless it shows live status.
- Prefer static pages. Read URL parameters in the browser. Add a `loading.tsx` to any page that must render per request.
- Illustrations of results are always labelled "Illustrative" inside the graphic.
