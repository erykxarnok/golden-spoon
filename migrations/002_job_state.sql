-- Resumable jobs: serverless runs work in time-boxed chunks and persist their plan here.
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS state jsonb NOT NULL DEFAULT '{}'::jsonb;
