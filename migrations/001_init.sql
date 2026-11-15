-- StealMySpot initial schema.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE investigations (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_url   text NOT NULL CHECK (length(website_url) <= 2048),
  business_name text NOT NULL CHECK (length(business_name) BETWEEN 1 AND 120),
  industry      text NOT NULL CHECK (length(industry) BETWEEN 1 AND 80),
  country       text NOT NULL CHECK (length(country) BETWEEN 2 AND 80),
  description   text NOT NULL CHECK (length(description) BETWEEN 20 AND 1500),
  competitors_input text[] NOT NULL DEFAULT '{}',
  -- queued | running | preview_ready | full_running | full_ready | failed
  status        text NOT NULL DEFAULT 'queued'
                CHECK (status IN ('queued','running','preview_ready','full_running','full_ready','failed')),
  progress      jsonb NOT NULL DEFAULT '{}'::jsonb,
  site_profile  jsonb,
  package       text CHECK (package IN ('spot','agency','growth')),
  prepared_by   text CHECK (length(prepared_by) <= 80),
  rechecks_left int NOT NULL DEFAULT 0 CHECK (rechecks_left >= 0),
  simulated     boolean NOT NULL DEFAULT false,
  error         text,
  client_ip_hash text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX investigations_status_idx ON investigations (status, created_at DESC);

-- Random access tokens; only the SHA-256 hash is stored.
CREATE TABLE access_tokens (
  token_hash       bytea PRIMARY KEY,
  investigation_id uuid NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
  expires_at       timestamptz NOT NULL,
  revoked_at       timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX access_tokens_inv_idx ON access_tokens (investigation_id);

CREATE TABLE jobs (
  id               bigserial PRIMARY KEY,
  investigation_id uuid NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
  kind             text NOT NULL CHECK (kind IN ('preview','full','regenerate')),
  status           text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','done','failed')),
  attempts         int NOT NULL DEFAULT 0,
  max_attempts     int NOT NULL DEFAULT 3,
  run_after        timestamptz NOT NULL DEFAULT now(),
  locked_at        timestamptz,
  last_error       text,
  created_at       timestamptz NOT NULL DEFAULT now(),
  finished_at      timestamptz
);
CREATE INDEX jobs_claim_idx ON jobs (status, run_after);
-- At most one active job of each kind per investigation.
CREATE UNIQUE INDEX jobs_one_active ON jobs (investigation_id, kind) WHERE status IN ('queued','running');

-- One row per (question, platform) per research run. Raw, observed evidence.
CREATE TABLE ai_queries (
  id               bigserial PRIMARY KEY,
  investigation_id uuid NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
  run_id           text NOT NULL,
  question_key     text NOT NULL,
  question         text NOT NULL,
  intent           text NOT NULL,
  platform         text NOT NULL,
  model            text NOT NULL,
  status           text NOT NULL CHECK (status IN ('ok','error')),
  response_text    text,
  cited_urls       jsonb NOT NULL DEFAULT '[]'::jsonb,
  brand_mentioned  boolean NOT NULL DEFAULT false,
  brand_mentions   jsonb NOT NULL DEFAULT '[]'::jsonb,
  competitor_mentions jsonb NOT NULL DEFAULT '[]'::jsonb,
  raw              jsonb,
  error            text,
  latency_ms       int,
  simulated        boolean NOT NULL DEFAULT false,
  created_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE (run_id, question_key, platform)
);
CREATE INDEX ai_queries_inv_idx ON ai_queries (investigation_id, run_id);
CREATE INDEX ai_queries_platform_idx ON ai_queries (platform, created_at DESC);

CREATE TABLE pages (
  id               bigserial PRIMARY KEY,
  investigation_id uuid NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
  run_id           text NOT NULL,
  owner            text NOT NULL CHECK (owner IN ('customer','competitor')),
  competitor       text,
  url              text NOT NULL,
  status           text NOT NULL CHECK (status IN ('ok','error')),
  data             jsonb,
  error            text,
  fetched_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE (run_id, url)
);

CREATE TABLE reports (
  id               bigserial PRIMARY KEY,
  investigation_id uuid NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
  kind             text NOT NULL CHECK (kind IN ('preview','full')),
  run_id           text NOT NULL,
  content          jsonb NOT NULL,
  created_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reports_inv_idx ON reports (investigation_id, kind, created_at DESC);

CREATE TABLE orders (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  investigation_id uuid NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
  package          text NOT NULL CHECK (package IN ('spot','agency','growth')),
  price_usd        numeric(10,2) NOT NULL CHECK (price_usd > 0),
  pay_currency     text NOT NULL,
  provider         text NOT NULL CHECK (provider IN ('nowpayments','test')),
  test_mode        boolean NOT NULL,
  provider_invoice_id text,
  provider_payment_id text,
  invoice_url      text,
  -- pending (invoice created) | waiting | confirming | partially_paid | paid | failed | expired | refunded
  status           text NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending','waiting','confirming','partially_paid','paid','failed','expired','refunded')),
  refund_status    text NOT NULL DEFAULT 'none'
                   CHECK (refund_status IN ('none','requested','processing','refunded','denied')),
  prepared_by      text CHECK (length(prepared_by) <= 80),
  duplicate_of     uuid REFERENCES orders(id),
  amount_paid      numeric(20,8),
  admin_note       text,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  paid_at          timestamptz,
  expires_at       timestamptz NOT NULL
);
CREATE UNIQUE INDEX orders_provider_invoice_uq ON orders (provider, provider_invoice_id) WHERE provider_invoice_id IS NOT NULL;
CREATE INDEX orders_inv_idx ON orders (investigation_id, created_at DESC);
CREATE INDEX orders_status_idx ON orders (status, created_at DESC);

-- Every webhook delivery, verified or not. event_key makes processing idempotent.
CREATE TABLE payment_events (
  id               bigserial PRIMARY KEY,
  provider         text NOT NULL,
  event_key        text NOT NULL,
  order_id         uuid REFERENCES orders(id),
  signature_valid  boolean NOT NULL,
  payload          jsonb NOT NULL,
  result           text,
  received_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, event_key)
);

CREATE TABLE rate_limits (
  key          text NOT NULL,
  window_start timestamptz NOT NULL,
  count        int NOT NULL DEFAULT 0,
  PRIMARY KEY (key, window_start)
);

CREATE TABLE error_log (
  id         bigserial PRIMARY KEY,
  scope      text NOT NULL,
  message    text NOT NULL,
  context    jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX error_log_created_idx ON error_log (created_at DESC);
