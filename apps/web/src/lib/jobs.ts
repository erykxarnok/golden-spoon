import type { PoolClient } from "pg";
import { q, q1 } from "./db";

export type JobKind = "preview" | "full" | "regenerate";

export interface Job {
  id: string;
  investigation_id: string;
  kind: JobKind;
  attempts: number;
  max_attempts: number;
  /** Persisted plan for resumable runs (questions, profile). */
  state: Record<string, unknown>;
}

/**
 * Attempts before a job is marked failed. Paid runs get more, spread over about two hours by the
 * backoff below, so a Gemini outage or quota hiccup heals without anyone stepping in.
 */
export const MAX_ATTEMPTS: Record<JobKind, number> = { preview: 3, full: 8, regenerate: 3 };

/** Enqueues a job. A duplicate active job of the same kind is silently ignored (unique partial index). */
export async function enqueue(investigationId: string, kind: JobKind, db?: PoolClient): Promise<void> {
  const sql = `INSERT INTO jobs (investigation_id, kind, max_attempts) VALUES ($1, $2, $3) ON CONFLICT (investigation_id, kind) WHERE status IN ('queued','running') DO NOTHING`;
  const params = [investigationId, kind, MAX_ATTEMPTS[kind]];
  if (db) await db.query(sql, params);
  else await q(sql, params);
}

/**
 * Claims one runnable job. Running jobs heartbeat on every progress update; a job silent for
 * 5 minutes (crashed worker or killed serverless function) is reclaimed and resumes from saved state.
 */
export async function claimJob(): Promise<Job | null> {
  return q1<Job>(
    `UPDATE jobs SET status = 'running', locked_at = now(), attempts = attempts + 1
     WHERE id = (
       SELECT id FROM jobs
       WHERE (status = 'queued' AND run_after <= now())
          OR (status = 'running' AND locked_at < now() - interval '5 minutes')
       ORDER BY id
       FOR UPDATE SKIP LOCKED
       LIMIT 1)
     RETURNING id, investigation_id, kind, attempts, max_attempts, state`,
  );
}

export async function completeJob(id: string): Promise<void> {
  await q(`UPDATE jobs SET status = 'done', finished_at = now(), last_error = NULL WHERE id = $1`, [id]);
}

/** Seconds before retry number `attempts`: 60s, 2m, 4m ... capped at one hour. */
export function backoffSeconds(attempts: number, minimumSeconds = 0): number {
  return Math.max(minimumSeconds, Math.min(30 * 2 ** attempts, 3600));
}

/** Retries with backoff until max_attempts; returns true when the job is permanently failed. */
export async function failJob(job: Job, message: string, minimumWaitSeconds = 0): Promise<boolean> {
  const final = job.attempts >= job.max_attempts;
  await q(
    `UPDATE jobs SET status = $2, last_error = $3, run_after = now() + ($4 || ' seconds')::interval, locked_at = NULL, finished_at = CASE WHEN $2 = 'failed' THEN now() END WHERE id = $1`,
    [job.id, final ? "failed" : "queued", message.slice(0, 2000), String(backoffSeconds(job.attempts, minimumWaitSeconds))],
  );
  return final;
}

/** Pauses a job until a time (for example when the API budget resets). Not counted as a failed attempt. */
export async function deferJob(id: string, until: Date, reason: string): Promise<void> {
  await q(`UPDATE jobs SET status = 'queued', attempts = GREATEST(attempts - 1, 0), run_after = $2, locked_at = NULL, last_error = $3 WHERE id = $1`, [id, until, reason.slice(0, 2000)]);
}

/** Puts a partially done job back in the queue without counting it as a failed attempt. */
export async function yieldJob(id: string): Promise<void> {
  await q(`UPDATE jobs SET status = 'queued', attempts = GREATEST(attempts - 1, 0), run_after = now(), locked_at = NULL WHERE id = $1`, [id]);
}

export async function saveJobState(id: string, state: Record<string, unknown>): Promise<void> {
  await q(`UPDATE jobs SET state = $2 WHERE id = $1`, [id, state]);
}

/** True when a job is waiting to run (used to decide whether to keep processing). */
export async function hasRunnableJobs(investigationId?: string): Promise<boolean> {
  const row = await q1(
    `SELECT 1 FROM jobs WHERE ($1::uuid IS NULL OR investigation_id = $1)
       AND ((status = 'queued' AND run_after <= now()) OR (status = 'running' AND locked_at < now() - interval '5 minutes')) LIMIT 1`,
    [investigationId ?? null],
  );
  return Boolean(row);
}
