# 0001: Fifty Worlds Intelligence, architecture assessment and plan

- **Status:** Accepted 2026-12-03. Decisions recorded in §9 and ADRs 0002–0007.
- **Date:** 2026-12-03
- **Scope:** the current repository, and the plan to turn it into *Fifty Worlds Intelligence*, a multi-tenant platform for AI mention, citation, competitor and gap tracking.

Labels used throughout: **Implemented** (code exists and runs), **Tested** (automated tests run against it here), **Simulated** (works only against synthetic data so far), **Pending** (not built).

---

## 1. Current architecture assessment

### What exists

One TypeScript application: Next.js 15 App Router on Node 22, about 9,200 lines of source plus 740 of tests. It serves the website, the API, the intelligence pipeline and the admin console.

| Area | Where | What it does | Status |
|---|---|---|---|
| Marketing site | `src/app/(page, services, company, pricing, faq, methodology, legal)` | Fifty Worlds website, enquiry form | Implemented, browser-tested |
| Self-serve audit funnel | `src/app/investigate`, `src/app/i/[token]` | Form → free preview → checkout → full report → PDF | Implemented, tested on **simulated** research and **test** payments |
| AI platform connectors | `src/lib/research/connectors.ts`, `gemini.ts` | V1: Google Gemini through the Gemini API, no web search, plus a simulated connector (see 0008; the earlier OpenAI, Claude and Perplexity connectors were removed) | Implemented. Tested with mocked HTTP only. **Untested against the real API** |
| Site fetcher | `src/lib/research/fetch-site.ts` | Public page fetch with SSRF guard (DNS-resolved private-IP block, redirect limit, size and time caps), robots-aware UA | Implemented, unit-tested |
| Question generation | `src/lib/research/questions.ts` | Buyer-intent questions by intent category and country | Implemented, tested |
| Extraction & analysis | `src/lib/analysis/mentions.ts`, `scoring.ts`, `interpret.ts`, `report.ts` | Alias/regex brand matching, candidate-name extraction, citation domain classification, opportunity scoring, report assembly, re-check comparison | Implemented, tested (deterministic) |
| Jobs | `src/lib/jobs.ts`, `runner.ts`, `pipeline.ts` | Postgres-backed queue (`jobs` table, `FOR UPDATE SKIP LOCKED`), time-boxed resumable chunks for serverless, retries, Vercel cron fallback | Implemented, tested |
| Payments | `src/lib/payments/*` | Stripe Checkout + webhook (signature, re-fetch, idempotency), NOWPayments (HMAC), test provider, refunds | Implemented, tested with test events. **No real payment yet** |
| Admin | `src/app/admin/*` | Password + signed cookie, optional IP allowlist; overview, orders, investigations, enquiries | Implemented |
| Rate limiting | `src/lib/rate-limit.ts` | Postgres counters with hashed IPs | Implemented |
| Database | `migrations/001–004` (plain SQL, runner in `scripts/migrate.ts`) | 11 tables: `investigations, access_tokens, jobs, ai_queries, pages, reports, orders, payment_events, rate_limits, error_log, enquiries` | Implemented |
| Deploy | `vercel.json` (cron), `Dockerfile` (single Node image) | Vercel serverless today; Docker image exists | Implemented. Production deployment not verified from here |

### How well it fits the new direction

**Strengths worth keeping**

- **The observation record is already close to what the brief asks for.** `ai_queries` stores platform, model, question, intent, raw response, cited URLs, extracted brand and competitor mentions, latency, status and a simulated flag, per run.
- **Honest labelling is built in.** Observed / calculated / interpretation / recommendation, and simulated vs real.
- **The connectors use official APIs only, with timeouts and retries.**
- **The security basics are done properly:** SSRF guard, webhook signature checks, idempotent payments, hashed IPs, no secrets in client code.
- **There is a test suite** (46 tests), and it runs against a real Postgres.

**Gaps against the brief**

| Requirement | Today | Gap |
|---|---|---|
| Multi-tenant (organizations, users, roles) | None. Access is by secret link; one admin password | **Missing entirely.** This is the largest piece of work |
| Brand profiles, competitors and prompts as managed data | Derived per investigation, not reusable | Missing: no persistent brand, competitor list or prompt set |
| Scheduled tracking over time | Manual re-checks only | Missing scheduler and history model |
| Observation context: country, language, model version, extraction method, confidence | Country is embedded in the question text. No language field. Model name only. No extraction method or confidence per mention | Partial |
| Repeated sampling (AI answers are non-deterministic) | Each question is asked once per platform | Missing. Single samples overstate certainty |
| Python intelligence backend | All TypeScript | Language change (see §3) |
| Redis, Celery/Dramatiq | Postgres queue and counters | Not present |
| Structured logging, error monitoring | `error_log` table, console logs | Partial: no structured logger, tracing or external error monitoring |
| API-first, versioned API | Next.js route handlers shaped around the funnel | No public or versioned API, no OpenAPI |
| Local dev environment | Manual Postgres | No docker-compose |
| CI | None in repo | Missing |
| E2E tests | Ad-hoc Playwright scripts run by hand | Not in repo or CI |
| Backups and recovery | Depends on the database host | Undocumented |

### Technical risks already present

1. **The Vercel serverless runtime limits long jobs.** The time-boxed runner works, but scheduled tracking for many brands needs real workers.
2. **The real AI APIs have never been called from this code.** Response shapes, citation fields and costs are unverified.
3. **Extraction is heuristic:** regex and capitalised-name candidates. Precision and recall are unmeasured, and there is no labelled evaluation set.
4. **There's no CI,** so tests only run when someone runs them.

---

## 2. Recommended folder structure

A monorepo with three deployable units. It's a modular monolith per language, not microservices.

```
fifty-worlds/
├── apps/
│   └── web/                      # Next.js (moved from repo root): website, customer dashboard, admin UI, audit funnel
│       ├── src/app/              #   routes; dashboard under /app/(dashboard)
│       ├── src/components/
│       ├── src/lib/              #   UI-side helpers, generated API client wrapper, BFF auth
│       └── migrations/           #   existing commerce SQL (orders, payments…) until moved, schema "commerce"
├── services/
│   └── intelligence/             # Python 3.12, FastAPI + Dramatiq workers (one codebase, two entrypoints)
│       ├── pyproject.toml        #   uv-managed, locked
│       ├── src/fw_intel/
│       │   ├── api/              #   FastAPI routers, request/response schemas (Pydantic), auth deps
│       │   ├── domain/           #   pure logic, no I/O: mentions, citations, scoring, gap rules, metrics
│       │   ├── application/      #   use cases: create brand, schedule run, collect, extract, report
│       │   ├── infrastructure/
│       │   │   ├── db/           #   SQLAlchemy 2 models, repositories, tenant session
│       │   │   ├── platforms/    #   one adapter per AI platform (official APIs only)
│       │   │   ├── fetch/        #   SSRF-safe HTTP fetcher; optional Playwright renderer
│       │   │   ├── cache/        #   Redis
│       │   │   └── storage/      #   object storage for large raw payloads / PDFs (later)
│       │   ├── workers/          #   Dramatiq actors + scheduler process
│       │   └── settings.py       #   pydantic-settings, per environment
│       ├── migrations/           #   Alembic, schema "intel"
│       └── tests/{unit,integration,contract,fixtures}/
├── packages/
│   └── api-client/               # TypeScript client generated from the FastAPI OpenAPI spec
├── infra/
│   ├── docker/                   # Dockerfiles: web, intelligence (api + worker share an image)
│   ├── compose.yaml              # local: postgres, redis, api, worker, scheduler, web
│   └── env/                      # .env.example per environment (no secrets)
├── docs/
│   ├── architecture/             # this document + ADRs
│   └── runbooks/                 # deploy, restore, incident, key rotation
├── e2e/                          # Playwright end-to-end tests (web + api)
└── .github/workflows/            # CI: lint, typecheck, unit, integration (Postgres+Redis services), e2e, image build
```

**Why move the web app into `apps/web`?** Two languages at one root creates tooling collisions: test runners, linters, Docker contexts. The move is one mechanical commit with no code changes. It needs the Vercel project's root directory updated, which is why it needs approval.

---

## 3. Technology and dependency decisions

Each decision has a reason. "Popular" is not one.

| Decision | Choice | Why | Rejected / deferred |
|---|---|---|---|
| Intelligence language | **Python 3.12** | Your direction. Also justified: the next work is data-heavy (sampling statistics, evaluation sets, entity resolution, notebook-driven research), where Python's ecosystem (pandas/polars, scipy, rapidfuzz, spaCy if needed) is materially stronger | Keeping TS: cheaper short-term, but the analytics roadmap would be fighting the ecosystem |
| How to get there | **Port, don't rewrite blind.** Port `mentions`, `scoring`, `questions`, `report` and the connectors to Python, with **parity tests** that run the existing TS test fixtures against the Python code. Then point the web funnel at the Python API and delete the TS copies | Keeps a working, tested system while moving, and proves equivalence instead of assuming it | Big-bang rewrite: high risk of breaking the only revenue path |
| API framework | **FastAPI** + Pydantic v2 | Typed request/response models, OpenAPI generation (feeds the TS client), async I/O for many concurrent API calls | Django: heavier, ORM-coupled admin we don't need |
| ORM / migrations | **SQLAlchemy 2.0 (typed) + Alembic** | Explicit SQL control, mature migrations, works with RLS session variables | Raw SQL only: fine today, but painful at ~30 tables with tenancy |
| DB driver | psycopg 3 | Maintained, async-capable, server-side binding | |
| Background jobs | **Dramatiq + Redis broker** | Simpler and safer defaults than Celery: retries with backoff, ack-after-processing, small surface. Our jobs are independent tasks, so we don't need Celery's canvas | Celery: more features than needed. Keeping the Postgres queue: also defensible, but you asked for Redis-based jobs |
| Scheduling | **A small scheduler process reading `tracking_schedules` from Postgres** and enqueuing Dramatiq messages | Schedules are tenant data that customers edit. A static beat config can't express that | Celery beat / cron files |
| Source of truth for jobs | **Postgres** (`collection_runs`, `observations` with unique keys). Redis only carries messages | Redis can lose messages on failover. Idempotent writes keyed on `(run_id, prompt_id, platform, sample_n)` make re-delivery harmless | Trusting the broker for state |
| Cache / rate limits | **Redis** | Per-org and per-API-key limits, platform concurrency limits (stay under each AI provider's quota), short-lived caches | Postgres counters: work now, but add write load |
| Auth | **Decision needed (§6).** Recommended: a managed identity provider for sign-in and SSO, with **our own** organizations, memberships and roles in Postgres | Building password storage, MFA and SSO in-house is high-risk, low-differentiation work | Self-built auth (possible with argon2id + sessions, but you own every flaw) |
| Web ↔ API | Next.js acts as **BFF**: holds the httpOnly session cookie, calls FastAPI server-side with a short-lived signed token (user, org, role) | No API tokens in the browser. One CORS-free origin | Browser calling FastAPI directly |
| TS client | `openapi-typescript` generated into `packages/api-client` | Contract drift becomes a compile error | Hand-written fetch calls |
| Browser automation | **Playwright** for **E2E tests**, and optionally an **isolated renderer** for JS-only *public* pages, respecting robots.txt | Your direction, scoped to legitimate use. **We will not automate consumer AI chat interfaces** (ChatGPT, Gemini web apps). Their terms forbid it, and official APIs exist | Scraping logged-in or ToS-restricted pages |
| Logging | **structlog** (JSON) in Python, pino in Next. Request/run/org IDs on every line | Correlate a report back to every API call | |
| Errors / tracing | **Sentry** (errors) + OpenTelemetry traces. Exporter decided at deploy time | Errors are the first operational need; tracing helps once there are queues | Full observability stack on day one |
| Containers | **Docker**, compose for local, the same images for staging and prod | Reproducible environments | |
| Hosting | **Decision needed.** Web can stay on Vercel. API, workers, scheduler, Postgres and Redis need a container platform (e.g. Fly.io, Render, Railway, AWS ECS/RDS/ElastiCache) | Workers must run continuously, which serverless can't do | |
| Cloudflare | **Recommended for DNS, WAF and Turnstile** on public forms (free preview, enquiries). Cache only marketing pages | Bot protection on the two cost-generating public forms is the concrete benefit | Cloudflare Workers as compute: not needed |
| Python tooling | uv, ruff, mypy (strict), pytest + pytest-asyncio, hypothesis for extraction edge cases | Fast, strict, standard | |
| Rust | **Not introduced** | No measured bottleneck. **Trigger:** profiling shows a CPU-bound step (e.g. parsing or extraction) above about 30% of worker time at real volume, or a throughput target missed by 2× after Python optimisation. Then build a PyO3 extension for that one function, behind the same interface | Rewriting anything pre-emptively |

---

## 4. Database architecture

### Principles

- **Postgres schemas:** `intel` (owned by Python/Alembic), `commerce` (existing orders and payments, owned by the web app's SQL migrations until moved), `public` (legacy, migrated out). Each schema has exactly one migration tool.
- **Tenancy:** every tenant-owned table has `org_id uuid NOT NULL`. Isolation is enforced twice:
  1. Repository code always filters by `org_id`.
  2. **Row-Level Security** policies use `current_setting('app.org_id')`, set per transaction by the API. A dedicated integration test asserts that cross-tenant reads return nothing.
- **Observations are append-only facts.** Metrics are derived and can be recomputed. Nothing derived overwrites raw data.
- **Every extracted fact records how it was extracted** (`method`, `method_version`, `confidence`), so a better extractor can re-run over history.

### Core tables (`intel`)

```
organizations(id, name, slug, plan, created_at)
users(id, idp_subject UNIQUE, email, name, created_at)
memberships(org_id, user_id, role CHECK in ('owner','admin','analyst','viewer'), PRIMARY KEY(org_id,user_id))
api_keys(id, org_id, name, hash, scopes[], last_used_at, revoked_at)
audit_log(id, org_id, actor_user_id, action, target_type, target_id, meta jsonb, at)

clients(id, org_id, name, notes)                       -- an agency org manages several clients; a brand org has one
brands(id, org_id, client_id, name, website, industry, default_country, default_language)
brand_aliases(id, brand_id, alias, kind CHECK in ('name','domain','product'))
competitors(id, org_id, brand_id, name, website, source CHECK in ('user','discovered'))
competitor_aliases(id, competitor_id, alias)

platforms(id TEXT PK, label, vendor, kind CHECK in ('api'))          -- 'openai','anthropic','gemini','perplexity'
platform_models(id, platform_id, model, version_label, released_at, retired_at)

prompt_sets(id, org_id, brand_id, name, country, language, version)
prompts(id, prompt_set_id, text, category, intent_weight, contains_brand bool, active)

tracking_schedules(id, org_id, prompt_set_id, platforms[], samples_per_prompt, cadence, next_run_at, active)
collection_runs(id, org_id, prompt_set_id, schedule_id NULL, status, started_at, finished_at,
                platforms[], samples_per_prompt, cost_usd_estimate, cost_usd_actual, error)

observations(id bigint, org_id, run_id, prompt_id, prompt_text_snapshot, category, country, language,
             platform_id, model, model_version, sample_n, requested_at, latency_ms,
             status CHECK in ('ok','error','refused'), raw_response jsonb, response_text text,
             request_params jsonb, cost_usd, error, simulated bool,
             UNIQUE(run_id, prompt_id, platform_id, sample_n))        -- idempotency key
mentions(id, org_id, observation_id, entity_type CHECK in ('brand','competitor','unknown'),
         entity_id NULL, surface_text, char_start, char_end, list_position NULL,
         sentiment NULL, method, method_version, confidence numeric(4,3))
sources(id, domain UNIQUE, source_type, type_method, first_seen_at)           -- global, not tenant data
citations(id, org_id, observation_id, url, url_normalized, source_id, title, position,
          method, method_version)

metric_snapshots(id, org_id, run_id, brand_id, platform_id NULL, category NULL,
                 metric CHECK in ('mention_rate','avg_position','share_of_voice','citation_share'),
                 value, ci_low, ci_high, n, computed_at, method_version)
gap_findings(id, org_id, run_id, brand_id, kind CHECK in ('content','information','authority','citation'),
             summary, evidence_observation_ids bigint[], evidence_source_ids[], score, label CHECK in
             ('observed','calculated','interpretation'))
recommendations(id, org_id, gap_finding_id, action, effort, status)
reports(id, org_id, brand_id, run_id, compare_run_id NULL, version, content jsonb, pdf_key, created_at)
usage_ledger(id, org_id, run_id, platform_id, calls, tokens_in, tokens_out, cost_usd, at)
```

### Indexes and growth

- `observations (org_id, prompt_id, platform_id, requested_at DESC)` serves history charts. `mentions (org_id, entity_type, entity_id)` and `citations (org_id, source_id)` serve aggregates.
- **Raw responses** stay in `jsonb`/`text` (TOASTed) for now. Move them to object storage when the table passes roughly 100 GB.
- Partition `observations`, `mentions` and `citations` by month **only** when volume demands it (tens of millions of rows). That's not before real customers.
- Size check, as an estimate: 10 clients × 50 prompts × 4 platforms × 3 samples × weekly ≈ 26,000 observations a month. That's trivial for Postgres.

### Mapping from today's tables

`ai_queries` → `observations` + `mentions` + `citations`. `investigations` → `brands` + `prompt_sets` + `collection_runs`. `reports` → `reports`. Orders and payments move to `commerce`. A one-off backfill migrates existing real (non-simulated) data. Simulated rows are not migrated.

---

## 5. API architecture

- **REST, versioned:** `/v1`. OpenAPI generated by FastAPI is the contract, and CI fails if the generated TS client is stale.
- **Resources:** `/orgs/{org}/clients`, `/brands`, `/brands/{id}/aliases`, `/brands/{id}/competitors`, `/prompt-sets`, `/prompt-sets/{id}/prompts`, `/schedules`, `/runs` (POST starts a run), `/runs/{id}`, `/observations?run=&platform=&prompt=`, `/mentions`, `/citations`, `/metrics?brand=&from=&to=&group_by=platform|category`, `/gaps`, `/reports`, `/reports/{id}.pdf`, `/usage`.
- **Conventions:**
  - Cursor pagination.
  - `Idempotency-Key` header on POSTs that spend money (runs).
  - RFC 9457 `application/problem+json` errors.
  - ISO-8601 UTC timestamps.
  - Every response that contains numbers also carries `n`, `method_version` and confidence intervals where they apply.
- **AuthN/Z:** the BFF signs a short-lived token (user, org, role), validated by a FastAPI dependency that also sets the RLS org. API keys (hashed, scoped) come later for SaaS customers. Roles are checked at the router layer, never in the UI only.
- **Limits:**
  - Redis token bucket per org and per API key.
  - A **budget guard** per org (monthly AI-spend cap, checked before a run is enqueued).
  - Per-platform concurrency limits so one tenant can't exhaust a provider quota.
- **Async work:** POST `/runs` returns `202` with the run ID. Clients poll `/runs/{id}`. Outbound webhooks come later.

---

## 6. Security considerations

1. **Tenant isolation:** RLS plus repository scoping, with a cross-tenant leak test in CI. This is the most important control in a multi-tenant intelligence product.
2. **Secrets:**
   - Environment variables or a secrets manager. Nothing is committed.
   - Separate keys per environment, with staging using separate AI provider accounts or limits.
   - Key rotation documented in a runbook.
3. **Cost abuse:** public forms are protected by Cloudflare Turnstile, rate limits and the daily preview cap (exists). Tenant runs are capped by the per-org budget guard.
4. **Prompt injection.** Crawled pages and AI answers are untrusted text. When they are passed to an analysis model:
   - They go in as quoted data, never instructions.
   - Structured output is validated with Pydantic.
   - No tool access for analysis calls.
   - Outputs are labelled "AI interpretation".
5. **SSRF:** port the existing DNS-resolved private-IP guard. The Playwright renderer runs in its own container with no secrets, a restricted egress policy, robots.txt checks and per-domain rate limits.
6. **AuthN:** managed IdP (MFA and SSO available). Sessions are httpOnly, Secure and SameSite=Lax. CSRF is protected on BFF mutations. The admin console moves behind org roles, and the single shared admin password is retired.
7. **Data protection:**
   - Store only the PII we need (user emails, enquiry contacts).
   - Retention periods come from the legal fields (not invented here).
   - Org deletion cascades. An audit log records admin and member actions.
8. **Supply chain:** locked dependencies (uv.lock, package-lock), Dependabot or Renovate, `pip-audit` and `npm audit` in CI, minimal base images, non-root containers.
9. **Third-party terms:** official APIs only for AI platforms. Each platform's usage policy is recorded in `platforms` docs, and features are disabled if a provider's terms change.
10. **Backups:** managed Postgres with point-in-time recovery, a restore drill each quarter, and documented RPO/RTO. Targets are suggested in Phase 5, to be agreed.

---

## 7. Phased implementation roadmap

Estimates are for **one experienced full-stack engineer**, in engineer-weeks. They are uncertain by ±50%. Each milestone ends with tests run in CI and a demo against **real** API calls where the phase touches AI platforms. Simulated runs don't count as evidence.

| Phase | Milestones | Est. | Exit criteria |
|---|---|---|---|
| **0. Groundwork** (after approval) | Move web to `apps/web`. Add CI for the existing tests. compose.yaml with Postgres + Redis. ADRs for the decisions in §3/§6. **10 real audits with live keys** (also the board's condition) to verify connectors and real costs | 1–1.5 | CI green. Real per-platform cost and latency recorded |
| **1. Foundation** | `services/intelligence` skeleton (FastAPI, settings, structlog, Sentry). Alembic `intel` schema: orgs, users, memberships, audit_log. IdP integration and BFF session. RLS plus leak test. Org/client CRUD. Generated TS client | 3–4 | A user signs in, creates an org and a client, and can't see another org's data (tested) |
| **2. Intelligence engine** | Brands, aliases, competitors, prompt sets (with country and language). Platform adapters ported with parity tests. Dramatiq workers. Scheduler. Idempotent observation writes. Mention and citation extraction ported with method/version/confidence. **Labelled evaluation set** (~300 answers) to measure extraction precision and recall | 4–6 | Scheduled run collects real observations on 4 platforms. Extraction precision and recall reported |
| **3. Analytics** | Metric snapshots with **repeated sampling and confidence intervals**. Competitor comparison. History. Gap analyzer (rules first, LLM interpretation labelled). Report generation and PDF from Python. Web audit funnel switched to the Python API; TS copies deleted | 3–4 | A report reproduces from stored observations alone. The funnel runs on the new engine |
| **4. Customer dashboard** | Overview, visibility, citations, competitors, trends, reports, schedules, team and roles, usage and budget | 4–5 | Playwright E2E covers sign-in → brand → run → report |
| **5. Production readiness** | Security review, load test (target volume agreed first), backup/restore drill, dashboards and alerts, deployment automation (staging → prod), runbooks | 2–3 | Restore drill passed. Alerts fire in staging. Documented RPO/RTO |

**Total: roughly 17–24 engineer-weeks** to a production-ready, multi-tenant v1.

### Recommended sequencing against the business plan

`founder/strategy.md` says to validate with real clients before building more software. The two don't conflict if Phases 0–2 are built as **an internal tool first**: Fifty Worlds' own team tracks its first retainer clients. Phase 4, the customer-facing dashboard, should start only once there are paying monthly clients whose needs it is built around.

---

## 8. Complexity and major risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| **Two engines diverge during the TS → Python move** | High | High | Parity tests on shared fixtures. Time-boxed migration. Delete TS code at the end of Phase 3 |
| **Two languages for a small team** | High | Medium | Strict boundaries (web = UI/BFF, Python = everything analytical). Generated client. One CI |
| **Measurements mistaken for rankings** | Medium | High (credibility) | Repeated sampling, confidence intervals, `n` everywhere. Copy says "observed in X of N answers", never "rank #1 on ChatGPT" |
| **Extraction errors** (aliases, ambiguous names, lists vs prose) | High | High | Labelled evaluation set. Method versioning. Re-extraction over history. Confidence shown |
| **Provider API changes, deprecations, terms changes** | High | Medium | One adapter per platform. Contract tests on recorded real responses. `platform_models` retirement tracking |
| **AI cost growth with tracking volume** | Medium | Medium | Usage ledger, per-org budgets, sampling settings per plan. Estimate: ~$45 per client-month at 50 prompts × 4 platforms × weekly, single sample, from `founder/numbers.json` estimates. Verify in Phase 0 |
| **Tenant data leak** | Low | Critical | RLS plus scoping plus leak test in CI. Security review in Phase 5 |
| **Breaking the only live revenue path** (audit funnel) | Medium | High | The funnel keeps running on TS until Phase 3 parity. Feature flag for the switch-over |
| **Vercel → container hosting migration** | Medium | Medium | Web can stay on Vercel. Only the Python services move |
| **Building ahead of demand** | Medium | High | Internal-tool-first sequencing (above). Phase 4 gated on paying retainers |

---

## 9. Decisions needed before Phase 0

1. **Approve the monorepo move** (`apps/web`, `services/intelligence`) and the Vercel root-directory change.
2. **Identity provider:** managed (recommended; candidates include Clerk, Auth0, WorkOS) or self-built.
3. **Container hosting** for the API, workers, Postgres and Redis (e.g. Fly.io, Render, Railway, AWS). This depends on budget and region requirements.
4. **Dramatiq vs Celery:** Dramatiq recommended (§3).
5. **Internal-tool-first sequencing** (§7): build Phases 0–2 for your own team first, and gate Phase 4 on paying monthly clients.

### Decision record (2026-12-03)

| # | Decision | Outcome |
|---|---|---|
| 1 | Monorepo move | **Approved, done in Phase 0** (ADR 0002). The Vercel Root Directory must be changed to `apps/web` by the project owner |
| 2 | Identity provider | **Managed IdP approved in principle.** The vendor choice stays open until Phase 1 starts |
| 3 | Container hosting | **Open.** Needed before the first staging deploy of the Python service (Phase 1) |
| 4 | Dramatiq vs Celery | **Dramatiq** (ADR 0004) |
| 5 | Internal-tool-first sequencing | **Approved.** Phase 4 is gated on paying monthly clients |

ADRs: 0002 monorepo layout · 0003 Python service via strangler · 0004 Dramatiq + Redis, Postgres as source of truth · 0005 tenant isolation with RLS · 0006 measurement method · 0007 no Rust yet.
