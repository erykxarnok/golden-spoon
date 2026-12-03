# 0004: Background jobs: Dramatiq on Redis, with Postgres as the source of truth

- **Status:** Accepted (2026-12-03)
- **Context:** Scheduled tracking calls 4 AI platforms × N prompts × k samples per client. Jobs must retry safely, be idempotent, respect per-provider concurrency and be observable. Serverless request time-boxing (today's Vercel runner) doesn't scale to continuous tracking.
- **Decision:**
  - Use **Dramatiq** with a **Redis** broker for the Python service's workers.
  - The broker carries only messages. All state lives in Postgres: `collection_runs`, and `observations` with `UNIQUE(run_id, prompt_id, platform_id, sample_n)`. A redelivered message therefore does no harm.
  - A small scheduler process reads `tracking_schedules` from Postgres and enqueues work, because schedules are tenant data.
  - Redis also holds rate-limit buckets and short-lived caches.
- **Consequences:**
  - Redis is required infrastructure for the service, and is in `infra/compose.yaml` now.
  - The web app keeps its Postgres queue until the funnel moves to the service (0003).
- **Rejected:**
  - Celery: more surface (canvas, beat) than these independent tasks need.
  - Trusting broker state: Redis can lose messages on failover.
