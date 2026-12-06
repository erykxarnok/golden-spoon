# Fifty Worlds

**AI is recommending someone. Make it you.**

Fifty Worlds is an AI search visibility and competitive intelligence product. A business enters its website, brand and competitors. Fifty Worlds reads the public pages its robots.txt allows, writes the questions its buyers ask, asks them to **Google Gemini through the official Gemini API**, and records who gets recommended and which websites the answers name. It then sells a one-time, evidence-backed report with a headline finding, ranked opportunities, execution plans and automatic re-checks that show what changed. Customers pay by card (Stripe) or crypto (NOWPayments) and need no account.

**Scope of version 1:** one AI platform, Gemini, through the Gemini API and **without web search** (see `docs/architecture/0008-gemini-only-v1.md`). It does not measure the consumer Gemini app, Google AI Overviews, ChatGPT, Claude or Perplexity, and the site, reports and PDF say so. Other platforms can be added later as further connectors.

Pricing: AI Visibility Report $149 (1 re-check), Agency Pack $299 (2 re-checks, white-label PDF), Growth Pack $499 (4 re-checks), extra re-check $49. Findings guarantee: full refund if the report finds no opportunities. The reasoning for these choices is in `founder/` (board review, competitor map, simulated buyer panel, pricing and CFO model).

## Repository layout

| Path | What |
|---|---|
| `apps/web` | The Next.js app: website, audit funnel, payments, admin. **Run all `npm` commands below from here** |
| `infra/compose.yaml` | Local Postgres 16 and Redis 7 (and optionally the web app) |
| `.github/workflows/ci.yml` | CI: typecheck, unit and Postgres integration tests, build |
| `docs/architecture` | Architecture plan and decision records (ADRs) |
| `founder` | Business research: board, competitors, buyer panel, pricing, CFO, strategy |

Unless a path starts with `apps/`, `docs/`, `infra/` or `founder/`, paths in this README are relative to `apps/web`. A Python intelligence service (`services/intelligence`) is planned. See `docs/architecture/0001-assessment-and-plan.md`.

## Company model and services

Fifty Worlds is positioned as an AI visibility and brand intelligence company (`founder/strategy.md`). The self-serve **AI Visibility Audit** ($149–$499, free preview first) is the product this codebase sells and delivers. The done-for-you services (improvement project $1,000–$2,500, monthly management $750–$2,000/month, enterprise custom) are sold by proposal. `/services` collects enquiries into the `enquiries` table (`migrations/004_enquiries.sql`), and the team works them at `/admin/enquiries` (new → contacted → proposal sent → won/lost). Set `ENQUIRY_WEBHOOK_URL` (Slack or Discord incoming webhook) to get a heads-up for each new enquiry. That alert is untested until a real webhook has received one. Service copy and prices live in `src/lib/services.ts`; the company story is at `/company`.

## Design system

"Clean Slate", defined as tokens in `src/app/globals.css` and explained in `docs/design/0004-clean-slate.md`. The visual direction follows the [SaaSFrame Cal.com landing page example](https://www.saasframe.io/examples/cal-com-landing-page-2), with values estimated from screenshots; the content is our own, and the reference's logo, wording, images, customer logos and testimonials are not used. A white page with soft grey panels and cells, white cards with hairline borders, a grey rounded navigation bar, near-black buttons with white text, and a near-black footer. Headings are Cal Sans (one weight, self-hosted from `@fontsource/cal-sans`), reading text is Inter (`@fontsource-variable/inter`), codes are Geist Mono. There are no illustrations or bright colours: feature sections are grey cells holding small monochrome product views (fictional companies, labelled as such) in `src/components/mini-mocks.tsx`. The homepage hero is a centred headline with two small icon chips set inline, followed by the illustrative report inside a large grey frame, and every page ends with a white call-to-action block over the black footer. Reports print on white. No image files, and no looping animation except live status indicators. Text colours meet WCAG AA. The favicon is `src/app/icon.svg` and the share image is `src/app/opengraph-image.tsx`.

Internal identifiers (database names such as `stealmyspot`, the `spot` package id) keep their old names so existing deployments and orders keep working. Only the user-facing brand changed.

## Customer journey

Homepage → `/investigate` (form) → `/i/<token>` (live progress → free preview → package selection) → card or crypto checkout → `/order/<id>` (return page) → verified webhook unlocks → `/i/<token>/report` (full report) → PDF (`/api/i/<token>/report.pdf`).

## Architecture

| Layer | Where |
|---|---|
| Frontend (Next.js 15 App Router, Tailwind 4) | `src/app`, `src/components` |
| Gemini API client (model fallback, retries, error codes, usage) | `src/lib/research/gemini.ts` |
| Research connectors (Gemini; simulated for development and tests) | `src/lib/research/connectors.ts` |
| API cost controls (per-call ledger, daily/monthly caps, free-check share, run ceiling) | `src/lib/cost.ts` |
| Website crawling (robots.txt per RFC 9309, polite delays, page selection) | `src/lib/research/crawl.ts`, `src/lib/research/robots.ts` |
| Website fetching (SSRF-safe, redirects re-validated) | `src/lib/research/fetch-site.ts` |
| Scheduler (automatic re-checks, retries of failed paid runs, housekeeping) | `src/lib/schedule.ts` |
| Question generation | `src/lib/research/questions.ts` |
| Analysis engine (mentions, sources, scoring, report, actions, plans) | `src/lib/analysis/*` |
| Pipeline and background jobs (Postgres queue, `FOR UPDATE SKIP LOCKED`, retries) | `src/lib/pipeline.ts`, `src/lib/jobs.ts`, `src/lib/worker.ts` |
| Payments (provider adapter: NOWPayments and test; idempotent webhook processing) | `src/lib/payments/*` |
| PDF generation (pdfkit) | `src/lib/pdf.ts` |
| Admin (separate auth, 404 when unauthenticated) | `src/app/admin`, `src/middleware.ts`, `src/lib/admin-auth.ts` |
| Database schema | `migrations/*.sql` (applied in order by `npm run migrate`) |

### Evidence model

Every statement in a report is tagged with one of four labels:

- **Observed**: stored answers, quotes and the websites they name.
- **Calculated**: rates, share of voice and scores.
- **AI interpretation**: must cite answer IDs; any insight that cites an unknown ID is dropped.
- **Recommendation**: rule-based actions tied to opportunities.

Competitors are either the ones the user listed or names found in collected answers; nothing else is ever added. Every answer is stored with the model version Google reports, timestamp, token counts and cost. The opportunity score is a published, configurable formula (`src/lib/analysis/scoring.ts`) and is shown on `/methodology`. It is labelled a priority index, never a probability.

### Free vs paid

- The **preview** reads up to 3 pages of the site and asks Gemini 4 questions. The client receives only the `toPreview()` subset: locked items are counted, never sent.
- A **paid run** reads up to 6, 8 or 10 pages and asks 15, 35 or 60 questions, depending on the package. It also reads competitor pages (same robots.txt rules) and adds the AI interpretation.
- Every package includes **automatic re-checks** (Spot: 1 after 30 days; Agency: 2, every 45 days; Growth: 4, every 90 days) that ask the same questions again and show what changed. Customers can turn them off, or start one early.
- **Agency and Growth** packs add a "Prepared by" line on the PDF.

### Gemini usage and cost controls

- Questions are sent as typed, without a system instruction and **without the Google Search tool** (see ADR 0008 for why). Websites in a report are the ones named in the answer text.
- Preferred model `GEMINI_MODEL` (default `gemini-3.1-flash-lite`); on HTTP 404 the next model in `GEMINI_FALLBACK_MODELS` is used. Transient errors (429 with Google's retry delay, 5xx, timeouts) are retried; bad keys and blocked prompts are not.
- Every call is recorded in `api_calls` with tokens and an estimated cost. `GEMINI_DAILY_BUDGET_USD` (default 5) and `GEMINI_MONTHLY_BUDGET_USD` (default 50) are hard caps: when one is reached, jobs **pause** until the next UTC day or month and the customer's page says so. Free checks only start while today's spend is under `FREE_CHECK_BUDGET_SHARE` (60%) of the daily cap. Each run also has a call ceiling. `/admin` shows spend today, this month and by step.
- A paid run that fails retries with backoff (8 attempts over about 2 hours), then the scheduler resumes the same job every 6 hours, up to 3 more times, reusing the answers already collected. A failed re-check keeps the previous report visible.

### Crawling

The crawler identifies itself as `FiftyWorldsBot/1.0 (+<APP_URL>/methodology)` and follows robots.txt (RFC 9309): rules for `FiftyWorldsBot`, else `*`; 4xx means allow all, 5xx means fetch nothing. It waits at least 0.5 s between pages (Crawl-delay honoured up to 5 s), reads the homepage plus the most relevant linked pages (pricing, comparisons, FAQ, reviews), and records skipped pages with the reason.

### Security

- **Access links:** random 256-bit tokens. Only their SHA-256 hash is stored. They expire after 180 days and an admin can revoke or reissue them.
- **Rate limits** live in Postgres, so they hold across all instances.
- **Spam and CSRF protection:** a honeypot field, zod validation shared by client and server, and same-origin checks on every POST.
- **SSRF protection:** private, loopback and link-local addresses are blocked when the connection is made, so DNS rebinding can't get around it.
- **Webhook verification:** NOWPayments IPN must carry a valid HMAC-SHA512 over the key-sorted body. The payment is then **re-read from the NOWPayments API**, and amount and currency are checked against the order.
- **Payment processing:** idempotent on `(payment_id, status)`. Out-of-order status regressions are ignored, and a second paid order on the same investigation is flagged for refund.
- **Admin access:** an HMAC-signed, httpOnly, SameSite=Strict cookie, plus an optional IP allowlist. Unauthenticated requests get a 404.
- **Headers:** security headers on every response, and `noindex` on private pages.
- **Tenant isolation:** every customer route resolves the private token to one investigation id and every query is scoped to it; there is no endpoint that lists or reads another customer's data without the admin session.
- **Secrets** are only read server-side (`src/lib/env.ts`). No `NEXT_PUBLIC_` secrets exist. The Gemini key is sent in the `x-goog-api-key` header, never in a URL, and error messages never include it.

## Local setup

Requirements: Node 22+ and PostgreSQL 14+ (or Docker: `docker compose -f infra/compose.yaml up -d postgres redis` gives you both, plus a `fifty_worlds_test` database for integration tests).

```bash
cd apps/web
npm install
cp .env.example .env          # fill in DATABASE_URL, TOKEN_SECRET, ADMIN_PASSWORD, GEMINI_API_KEY
npm run migrate
npm run gemini:check          # verifies the key and model with one small request (never prints the key)
npm run dev                   # http://localhost:3000 (worker runs in-process if RUN_WORKER_IN_PROCESS=true)
```

Without a Gemini key, set these to try the whole journey locally:

```
SIMULATED_RESEARCH=true
PAYMENT_PROVIDER=test
UNSAFE_ALLOW_PRIVATE_FETCH=true   # only if you point it at a localhost site
```

Every simulated artefact is stamped "SIMULATED DATA", and every test payment is stamped "TEST MODE", in the UI, the PDF and the admin.

### Tests

```bash
npm test                                                         # unit tests (Gemini client with mocked HTTP, robots, crawler)
TEST_DATABASE_URL=postgres://.../fifty_worlds_test npm test      # + database tests: pipeline, payments, scheduler, spend caps
npm run typecheck && npm run build
```

## Deployment

The app needs one long-running worker for investigations. Pick one of these setups:

**A. Single Node service (Render, Railway, Fly.io or a VM): simplest**

1. Create a managed PostgreSQL database.
2. Deploy with the included `Dockerfile`, which runs migrations and then `next start`. Without Docker, use build `npm ci && npm run build` and start `npm run migrate && npm start`.
3. Set these environment variables:
   - `DATABASE_URL`
   - `APP_URL=https://stealmyspot.com`
   - `TOKEN_SECRET` (`openssl rand -base64 48`)
   - `ADMIN_PASSWORD`
   - `TRUST_PROXY=true`
   - `RUN_WORKER_IN_PROCESS=true`
   - `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`, `GEMINI_DAILY_BUDGET_USD`, `GEMINI_MONTHLY_BUDGET_USD`; see `.env.example`). Until it is set, the site offers “Request an audit” instead of the free check. The marketing pages are pre-built, so **redeploy after adding or removing the key** to switch the whole site over. Also set a budget alert on the Google Cloud project that owns the key.
   - `PAYMENT_PROVIDER=live`, then `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` (card) and/or `NOWPAYMENTS_API_KEY` + `NOWPAYMENTS_IPN_SECRET` (crypto)
   - The business and legal details listed in `.env.example` (`LEGAL_ENTITY_NAME`, `SUPPORT_EMAIL`, …)
   - `PAY_CURRENCY` (`usdc`, or e.g. `usdcsol` / `usdcmatic` for cheaper networks)
4. Leave `SIMULATED_RESEARCH`, `ALLOW_TEST_PAYMENTS`, `UNSAFE_ALLOW_PRIVATE_FETCH` and `NOWPAYMENTS_SANDBOX` **unset**.
5. Real-money checkout stays closed until you set `LEGAL_DOCS_APPROVED=true`, after the legal pages are completed and reviewed. `/admin` shows a production configuration checklist: which variables are set (never their values), which unsafe flags are on, pending migrations, and whether real checkout is open.

**B. Vercel (serverless)**

Vercel can't keep a background worker alive, so on Vercel jobs run automatically in time-boxed chunks inside requests (Next.js `after()`). Each chunk stops starting new API calls after about 110 seconds, saves its progress, and the next chunk resumes from there.

The next chunk is started by:

- the request that created the work (a new investigation, a payment webhook, a re-check or an admin action)
- the customer's status polling while their page is open
- a self-chained call to `/api/jobs/run`
- a daily Vercel Cron (`vercel.json`), which also runs the scheduler: due automatic re-checks and retries of failed paid runs. On the Hobby plan that means a re-check starts within a day of its due date.

Setup:

0. In the Vercel project settings, set **Root Directory** to `apps/web`.
1. **Fluid compute** must be on (the default for new projects). The job routes use `maxDuration = 300`.
2. Set `CRON_SECRET` (16+ random characters, e.g. `openssl rand -hex 24`). It authorises `/api/jobs/run` for the cron and for the self-chained calls, so long paid reports keep running after the customer closes the tab.
3. Set `APP_URL` to the production URL: it is used for self-chaining and payment callbacks.
4. Use a **pooled** Postgres connection string (Neon, Supabase or Vercel Postgres pooler). The app uses at most 3 connections per function instance. For Supabase, use the transaction pooler (port 6543) and set `DATABASE_CA_CERT` to Supabase's CA certificate: its pooler certificate is signed by Supabase's own CA, so verification fails without it.
5. The `vercel-build` script runs `scripts/migrate.ts` before `next build`, so schema changes apply on every deploy (it skips with a warning if `DATABASE_URL` isn't available at build time).
6. Client IP detection for rate limits is automatic on Vercel. You don't need to set `TRUST_PROXY`.
7. On the Pro plan you can change the cron schedule in `vercel.json` to every minute (`* * * * *`) for faster recovery. Hobby only allows daily crons.

**Stripe setup (card payments)**

1. In the Stripe Dashboard, copy the secret key into `STRIPE_SECRET_KEY` (start with an `sk_test_` key: test mode moves no real money and is not gated).
2. Add a webhook endpoint `<APP_URL>/api/payments/stripe/webhook` with the events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired` and `charge.refunded`. Copy its signing secret into `STRIPE_WEBHOOK_SECRET`.
3. Buy a report with a [Stripe test card](https://docs.stripe.com/testing), check it unlocks, then refund it from `/admin/orders` ("Refund via Stripe") and check access is removed.
4. Switch to live keys only after the legal pages are complete, and set `LEGAL_DOCS_APPROVED=true` after a lawyer's review.

**NOWPayments setup (crypto, optional)**

1. Create an account and generate an API key.
2. Under Store Settings → IPN, generate the IPN secret key.
3. Choose your payout wallet. The IPN callback URL is sent automatically with each invoice (`<APP_URL>/api/payments/nowpayments/webhook`). It must be publicly reachable over HTTPS.
4. Test end to end with `NOWPAYMENTS_SANDBOX=true` and sandbox keys before going live.
5. Check the current field names in the [NOWPayments API docs](https://documenter.getpostman.com/view/7907941/2s93JusNJt). The integration was written from the documented invoice, IPN and payment-status APIs but has not been run against the live service.

**After deploying:** open `/admin/login`. The overview lists any configuration warnings (test payments on, simulated research, missing keys) and the live API status.

## API reference

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/investigations` | Create an investigation. Body `{websiteUrl, businessName, industry, country, description, competitors[]}`. Returns `{token}` with status 201, 400 with `fields` on validation errors, or 429 when rate limited. |
| GET | `/api/i/:token` | Status, progress, preview (preview subset only), orders and unlock state. |
| POST | `/api/i/:token/checkout` | `{package: spot\|agency\|growth\|recheck, method: card\|crypto, preparedBy?}`. `recheck` buys a $49 extra re-check for an unlocked report. Returns `{orderId, invoiceUrl, testMode}`. Reuses an open invoice. |
| POST | `/api/i/:token/recheck` | Starts a re-check run now (any paid package with re-checks left). |
| POST | `/api/i/:token/schedule` | `{auto: boolean}` turns automatic re-checks on or off. Returns `{ok, nextRecheckAt}`. |
| POST | `/api/i/:token/rotate` | Replaces the customer's private link: all old links stop working; the new one keeps the same expiry. |
| GET | `/api/i/:token/report.pdf` | PDF of the full report (403 until paid). |
| GET | `/api/order/:orderId` | Minimal public order status for the payment return page. |
| POST | `/api/payments/stripe/webhook` | Stripe events (signature verified, then re-read from the Stripe API). |
| POST | `/api/payments/nowpayments/webhook` | NOWPayments IPN (signature verified, then re-confirmed through the API). |
| POST | `/api/payments/test/simulate` | Test mode only: `{orderId, outcome}` sends a signed event through the real handler. |
| GET | `/api/health` | Database health check. |
| GET/POST | `/api/jobs/run` | Processes queued jobs; GET (the cron) also runs the scheduler. Requires `Authorization: Bearer CRON_SECRET`; 404 otherwise. |
| POST | `/api/admin/login`, `/api/admin/logout`, `/api/admin/actions` | Admin session and actions: regenerate, rerun, reissue/revoke link, refund status. |

## Known limitations

- **Gemini API:** the request and response handling follows Google's public API reference and is tested with mocked HTTP only. It has not been exercised against a live key yet. After adding `GEMINI_API_KEY`, run `npm run gemini:check`, then one real free check, and check `/admin` (API status and spend). Token prices for cost estimates come from `.env` and must be kept in line with Google's pricing page.
- **One platform, no web search:** V1 measures Gemini API answers from the model's training. It does not measure the Gemini app, AI Overviews or other assistants. Grounding with Google Search is not used because of Google's terms on storing and analysing grounded results (ADR 0008); revisit only after legal review.
- **Report delivery:** reports are delivered on the private link and as a PDF. There is no email delivery or notification when a report or re-check is ready.
- **Competitor discovery:** the deterministic extractor uses list items and bold names in answers. It can miss competitors named only in plain prose; the user-supplied competitor list covers that.
- **Refunds:** crypto refunds are sent manually from the NOWPayments dashboard or your wallet. Admin records the refund status, which revokes access.
- **Customer email:** there is none, by design (no login). Customers must keep their link. Admin can reissue a link after the customer proves the payment with their order ID.
- **Link lifetime:** links last 180 days. For paid packages they last until 30 days after the re-check window ends (Agency: 120 days, Growth: 395 days from payment). A refund caps them back to 180 days from creation. Customers can replace a leaked link from their investigation page, and admins can revoke or reissue links; reissued links keep the paid entitlement.
- **Legal pages:** these are templates with `[PLACEHOLDERS]` and need review by a lawyer for your jurisdiction.
