# 0002: Monorepo layout

- **Status:** Accepted (2026-12-03)
- **Context:** The platform is adding a Python service next to the existing Next.js app (0003). With both languages at the repository root, their tooling collides: test discovery, linters, Docker build contexts and lockfiles.
- **Decision:** One repository, one folder per deployable unit:
  - `apps/web`: the Next.js app (moved from the root in Phase 0, unchanged).
  - `services/intelligence`: the Python service (Phase 1).
  - `packages/api-client`: the generated TypeScript client (Phase 1).
  - `infra`: local compose file and container config.
  - `docs/architecture`: plan and ADRs.
  - `founder`: business research.

  Each unit keeps its own lockfile. There are no npm workspaces until a second TypeScript package exists.
- **Consequences:**
  - Run web commands from `apps/web`.
  - **The Vercel project's Root Directory must be set to `apps/web`.** Until then, Vercel builds from this branch fail.
  - Production is unaffected until the branch is merged.
