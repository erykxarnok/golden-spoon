# 0003: Python intelligence service, introduced alongside the current app (strangler pattern)

- **Status:** Accepted (2026-12-03)
- **Context:** The roadmap is analytical:
  - repeated sampling and confidence intervals
  - entity resolution
  - labelled evaluation sets
  - research notebooks

  Python's ecosystem is stronger for that work. The current TypeScript pipeline works and carries the only revenue path, the self-serve audit.
- **Decision:** Build `services/intelligence` in Python 3.12 with FastAPI, Pydantic v2, SQLAlchemy 2 and Alembic, managed with uv and checked with ruff, mypy (strict) and pytest. Port the domain logic in this order:
  1. mentions and citations
  2. scoring
  3. questions
  4. connectors

  **Parity tests** run the existing TypeScript fixtures against the Python code. The audit funnel switches to the Python API behind a feature flag once parity holds. After that, the TypeScript copies are deleted (end of Phase 3).
- **Consequences:**
  - There are two engines until Phase 3, a time-boxed duplication.
  - There are two languages in CI.
  - Next.js becomes UI plus BFF only.
- **Rejected:**
  - Big-bang rewrite: risks the revenue path.
  - Staying TypeScript-only: cheaper now, but it fights the analytics roadmap.
