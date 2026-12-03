// Automatic work that runs from the daily cron (Vercel) or the worker loop (self-hosted):
// scheduled re-checks for paid reports, and automatic retries of paid runs that failed.
import type { PoolClient } from "pg";
import { q, q1, tx } from "./db";
import { enqueue } from "./jobs";
import { logError } from "./log";
import { PACKAGES, RECHECK_ADDON, type PackageId } from "./packages";

/**
 * Last day a re-check can be started: the package's window from the first report payment, or a
 * year after the latest extra re-check purchase, whichever is later.
 */
export const RECHECK_UNTIL_SQL = `SELECT GREATEST(
    (SELECT min(paid_at) FROM orders WHERE investigation_id = $1 AND status = 'paid' AND package <> 'recheck') + ($2 || ' days')::interval,
    (SELECT max(paid_at) FROM orders WHERE investigation_id = $1 AND status = 'paid' AND package = 'recheck') + ($3 || ' days')::interval
  ) AS until`;

type Db = Pick<PoolClient, "query">;

async function recheckUntil(db: Db, id: string, pkg: PackageId): Promise<Date | null> {
  const { rows } = await db.query<{ until: Date | null }>(RECHECK_UNTIL_SQL, [id, String(PACKAGES[pkg].limits.recheckWindowDays), String(RECHECK_ADDON.validDays)]);
  return rows[0]?.until ?? null;
}

/**
 * When the next automatic re-check should run: the package's interval after now, kept inside the
 * re-check window. Null when nothing is left to schedule.
 */
export function nextRecheckDate(opts: { now: Date; everyDays: number; until: Date | null; rechecksLeft: number; auto: boolean }): Date | null {
  if (!opts.auto || opts.rechecksLeft <= 0 || !opts.until) return null;
  const until = opts.until.getTime();
  if (until <= opts.now.getTime()) return null;
  const wanted = opts.now.getTime() + opts.everyDays * 86_400_000;
  // Never later than half a day before the window closes, never sooner than an hour from now.
  const latest = until - 12 * 3_600_000;
  const at = Math.max(Math.min(wanted, latest), opts.now.getTime() + 3_600_000);
  return at < until ? new Date(at) : null;
}

/** Sets (or clears) the next automatic re-check after a full report. Returns the date set. */
export async function scheduleNextRecheck(id: string, db?: Db): Promise<Date | null> {
  if (!db) return tx((c) => scheduleNextRecheck(id, c));
  const { rows } = await db.query<{ package: PackageId | null; rechecks_left: number; auto_recheck: boolean }>(`SELECT package, rechecks_left, auto_recheck FROM investigations WHERE id = $1`, [id]);
  const inv = rows[0];
  const next =
    inv?.package
      ? nextRecheckDate({ now: new Date(), everyDays: PACKAGES[inv.package].limits.recheckEveryDays, until: await recheckUntil(db, id, inv.package), rechecksLeft: inv.rechecks_left, auto: inv.auto_recheck })
      : null;
  await db.query(`UPDATE investigations SET next_recheck_at = $2 WHERE id = $1`, [id, next]);
  return next;
}

/** Starts re-checks that are due. Each uses one of the investigation's remaining re-checks. */
export async function enqueueDueRechecks(limit = 20): Promise<string[]> {
  return tx(async (c) => {
    const { rows } = await c.query<{ id: string; package: PackageId; rechecks_left: number }>(
      `SELECT id, package, rechecks_left FROM investigations
        WHERE next_recheck_at <= now() AND auto_recheck AND package IS NOT NULL AND status = 'full_ready'
          AND NOT EXISTS (SELECT 1 FROM jobs j WHERE j.investigation_id = investigations.id AND j.kind = 'full' AND j.status IN ('queued','running'))
        ORDER BY next_recheck_at LIMIT $1 FOR UPDATE SKIP LOCKED`,
      [limit],
    );
    const started: string[] = [];
    for (const inv of rows) {
      const until = await recheckUntil(c, inv.id, inv.package);
      if (inv.rechecks_left <= 0 || !until || until.getTime() <= Date.now()) {
        await c.query(`UPDATE investigations SET next_recheck_at = NULL WHERE id = $1`, [inv.id]);
        continue;
      }
      await c.query(`UPDATE investigations SET rechecks_left = rechecks_left - 1, status = 'full_running', next_recheck_at = NULL, updated_at = now() WHERE id = $1`, [inv.id]);
      await enqueue(inv.id, "full", c);
      started.push(inv.id);
    }
    return started;
  });
}

/** Extra automatic attempts for a paid run that used up its retries (each one six hours after the last). */
export const PAID_RUN_REQUEUES = 3;

/**
 * Paid runs that used up their retries are tried again six hours later, up to PAID_RUN_REQUEUES
 * times, so a long Gemini outage or an exhausted quota does not leave a paying customer without a
 * report. The same job is resumed, so answers it already collected are reused, not paid for twice.
 */
export async function requeueFailedPaidRuns(limit = 10): Promise<string[]> {
  return tx(async (c) => {
    const { rows } = await c.query<{ id: string; investigation_id: string }>(
      `SELECT j.id, j.investigation_id FROM jobs j JOIN investigations i ON i.id = j.investigation_id
        WHERE j.kind = 'full' AND j.status = 'failed' AND i.package IS NOT NULL
          AND j.finished_at < now() - interval '6 hours'
          AND COALESCE((j.state->>'requeues')::int, 0) < $2
          AND j.id = (SELECT max(l.id) FROM jobs l WHERE l.investigation_id = j.investigation_id AND l.kind = 'full')
        ORDER BY j.finished_at LIMIT $1 FOR UPDATE OF j SKIP LOCKED`,
      [limit, PAID_RUN_REQUEUES],
    );
    for (const r of rows) {
      await c.query(
        `UPDATE jobs SET status = 'queued', attempts = 0, run_after = now(), finished_at = NULL, locked_at = NULL,
                state = jsonb_set(state, '{requeues}', to_jsonb(COALESCE((state->>'requeues')::int, 0) + 1))
          WHERE id = $1`,
        [r.id],
      );
      await c.query(`UPDATE investigations SET status = CASE WHEN status = 'failed' THEN 'full_running' ELSE status END, error = NULL, updated_at = now() WHERE id = $1`, [r.investigation_id]);
    }
    return rows.map((r) => r.investigation_id);
  });
}

/** Everything the scheduler does in one pass. Never throws. */
export async function runScheduler(): Promise<{ rechecks: number; retries: number }> {
  let rechecks = 0;
  let retries = 0;
  try {
    rechecks = (await enqueueDueRechecks()).length;
    retries = (await requeueFailedPaidRuns()).length;
    await q(`DELETE FROM rate_limits WHERE window_start < now() - interval '1 day'`);
  } catch (e) {
    await logError("scheduler", e);
  }
  return { rechecks, retries };
}

/** For the customer page: when the next automatic re-check is planned. */
export async function nextRecheckAt(id: string): Promise<Date | null> {
  return (await q1<{ next_recheck_at: Date | null }>(`SELECT next_recheck_at FROM investigations WHERE id = $1`, [id]))?.next_recheck_at ?? null;
}
