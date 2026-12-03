-- Service enquiries (improvement projects, monthly management, enterprise). Contact details are given
-- by the person enquiring so we can reply; nothing here is linked to investigations or payments.
CREATE TABLE enquiries (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  timestamptz NOT NULL DEFAULT now(),
  name        text NOT NULL,
  email       text NOT NULL,
  company     text NOT NULL,
  website     text,
  service     text NOT NULL CHECK (service IN ('audit', 'improvement', 'management', 'enterprise', 'not_sure')),
  message     text NOT NULL,
  status      text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'proposal_sent', 'won', 'lost', 'spam')),
  ip_hash     text
);
CREATE INDEX enquiries_created_idx ON enquiries (created_at DESC);
