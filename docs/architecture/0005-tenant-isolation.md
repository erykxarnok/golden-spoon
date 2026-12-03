# 0005: Tenant isolation: org_id on every tenant table, enforced by row-level security

- **Status:** Accepted (2026-12-03)
- **Context:** Customers' brands, competitors and observations are confidential competitive data. A cross-tenant leak is the most damaging failure the product can have.
- **Decision:**
  - Every tenant-owned table in the `intel` schema has `org_id uuid NOT NULL`.
  - Isolation is enforced twice:
    1. Repositories always filter by `org_id`.
    2. Postgres row-level security policies compare `org_id` with `current_setting('app.org_id')`. The API sets that setting per transaction from the verified token.
  - The application connects as a role without `BYPASSRLS`. Migrations use a separate owner role.
  - A CI integration test creates two orgs and asserts that each sees none of the other's rows, through every repository.
- **Consequences:**
  - Every query runs inside a transaction that sets the org.
  - Shared global data (platforms, sources) lives in tables without `org_id` and holds no customer data.
