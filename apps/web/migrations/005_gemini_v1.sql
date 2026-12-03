-- Gemini-only V1: API spend tracking, scheduled re-checks and robots-aware crawling. Additive only.

-- Every Gemini API call (answers and analysis steps) with reported token usage and an estimated cost.
-- Kept when an investigation is deleted, so spend history stays complete.
CREATE TABLE IF NOT EXISTS api_calls (
  id               bigserial PRIMARY KEY,
  investigation_id uuid REFERENCES investigations(id) ON DELETE SET NULL,
  job_id           bigint,
  purpose          text NOT NULL CHECK (length(purpose) <= 40),
  model            text NOT NULL,
  status           text NOT NULL CHECK (status IN ('ok','error')),
  http_status      int,
  input_tokens     int NOT NULL DEFAULT 0,
  output_tokens    int NOT NULL DEFAULT 0,
  cost_usd         numeric(12,6) NOT NULL DEFAULT 0,
  latency_ms       int,
  error            text,
  created_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS api_calls_created_idx ON api_calls (created_at DESC);
CREATE INDEX IF NOT EXISTS api_calls_job_idx ON api_calls (job_id) WHERE job_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS api_calls_inv_idx ON api_calls (investigation_id, created_at DESC);

-- Per-answer usage, so a report can state what it cost to produce.
ALTER TABLE ai_queries
  ADD COLUMN IF NOT EXISTS input_tokens int,
  ADD COLUMN IF NOT EXISTS output_tokens int,
  ADD COLUMN IF NOT EXISTS cost_usd numeric(12,6),
  ADD COLUMN IF NOT EXISTS finish_reason text;

-- Automatic re-checks for paid reports. NULL = nothing scheduled.
ALTER TABLE investigations
  ADD COLUMN IF NOT EXISTS next_recheck_at timestamptz,
  ADD COLUMN IF NOT EXISTS auto_recheck boolean NOT NULL DEFAULT true;
CREATE INDEX IF NOT EXISTS investigations_next_recheck_idx ON investigations (next_recheck_at) WHERE next_recheck_at IS NOT NULL;

-- Pages that robots.txt does not allow us to fetch are recorded as skipped (with the reason), not fetched.
ALTER TABLE pages DROP CONSTRAINT IF EXISTS pages_status_check;
ALTER TABLE pages ADD CONSTRAINT pages_status_check CHECK (status IN ('ok','error','skipped'));
