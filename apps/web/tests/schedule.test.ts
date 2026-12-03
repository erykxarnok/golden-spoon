import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { execSync } from "node:child_process";
import { nextRecheckDate } from "@/lib/schedule";

// Scheduled re-checks, automatic retries of failed paid runs and the Gemini spend caps.
const DB = process.env.TEST_DATABASE_URL;
const DAY = 86_400_000;

describe("next re-check date", () => {
  const now = new Date("2026-12-01T10:00:00Z");
  it("is the package interval after now, inside the re-check window", () => {
    expect(nextRecheckDate({ now, everyDays: 30, until: new Date(now.getTime() + 60 * DAY), rechecksLeft: 1, auto: true })).toEqual(new Date(now.getTime() + 30 * DAY));
  });
  it("moves earlier when the window closes first, and stops when nothing is left", () => {
    const until = new Date(now.getTime() + 10 * DAY);
    expect(nextRecheckDate({ now, everyDays: 30, until, rechecksLeft: 1, auto: true })).toEqual(new Date(until.getTime() - 12 * 3_600_000));
    expect(nextRecheckDate({ now, everyDays: 30, until, rechecksLeft: 0, auto: true })).toBeNull();
    expect(nextRecheckDate({ now, everyDays: 30, until, rechecksLeft: 1, auto: false })).toBeNull();
    expect(nextRecheckDate({ now, everyDays: 30, until: new Date(now.getTime() - 1), rechecksLeft: 1, auto: true })).toBeNull();
    expect(nextRecheckDate({ now, everyDays: 30, until: null, rechecksLeft: 1, auto: true })).toBeNull();
  });
});

describe.skipIf(!DB)("scheduler and spend caps (database)", () => {
  let q: typeof import("@/lib/db").q;
  let env: typeof import("@/lib/env").env;
  let saved: Record<string, unknown>;

  beforeAll(async () => {
    process.env.DATABASE_URL = DB;
    process.env.SIMULATED_RESEARCH = "true";
    execSync("npx tsx scripts/migrate.ts", { env: { ...process.env, DATABASE_URL: DB }, stdio: "ignore" });
    ({ env } = await import("@/lib/env"));
    saved = { ...env };
    Object.assign(env, { simulatedResearch: true, geminiKey: "" });
    ({ q } = await import("@/lib/db"));
    await q(`UPDATE jobs SET status = 'done' WHERE status IN ('queued','running')`);
  });
  afterAll(() => {
    Object.assign(env, saved);
    vi.unstubAllGlobals();
  });

  async function paidInvestigation(pkg: "spot" | "agency", rechecks: number) {
    const [inv] = await q<{ id: string }>(
      `INSERT INTO investigations (website_url, business_name, industry, country, description, status, package, rechecks_left)
       VALUES ('https://unreachable.invalid/','Sched Co','SaaS / Software','Global','We sell scheduling software to clinics.','preview_ready',$1,$2) RETURNING id`,
      [pkg, rechecks],
    );
    await q(`INSERT INTO orders (investigation_id, package, price_usd, pay_currency, provider, test_mode, status, paid_at, expires_at) VALUES ($1,$2,99,'usd','test',true,'paid',now(),now() + interval '1 day')`, [inv.id, pkg]);
    return inv.id;
  }
  const runNext = async () => {
    const { claimJob } = await import("@/lib/jobs");
    const { runJob } = await import("@/lib/pipeline");
    const job = (await claimJob())!;
    expect(job).toBeTruthy();
    return { job, outcome: await runJob(job) };
  };
  const inv = async (id: string) =>
    (await q<{ status: string; rechecks_left: number; next_recheck_at: Date | null; error: string | null }>(`SELECT status, rechecks_left, next_recheck_at, error FROM investigations WHERE id = $1`, [id]))[0];

  it("a full report schedules the next re-check; the scheduler starts it when due; it stops when none are left", async () => {
    const { runScheduler } = await import("@/lib/schedule");
    const { setAutoRecheck } = await import("@/lib/investigations");
    const id = await paidInvestigation("spot", 1);
    await q(`INSERT INTO jobs (investigation_id, kind) VALUES ($1,'full')`, [id]);
    expect((await runNext()).outcome).toBe("done");
    let row = await inv(id);
    expect(row.status).toBe("full_ready");
    const days = (row.next_recheck_at!.getTime() - Date.now()) / DAY;
    expect(days).toBeGreaterThan(29.9); // Spot: 30 days after the report
    expect(days).toBeLessThan(30.1);

    // Turning automatic re-checks off clears the date; back on schedules it again.
    expect(await setAutoRecheck(id, false)).toEqual({ ok: true, nextRecheckAt: null });
    expect((await inv(id)).next_recheck_at).toBeNull();
    const on = await setAutoRecheck(id, true);
    expect(on.ok && on.nextRecheckAt).toBeTruthy();

    // Not due yet: nothing happens.
    await runScheduler();
    expect((await inv(id)).status).toBe("full_ready");

    await q(`UPDATE investigations SET next_recheck_at = now() - interval '1 minute' WHERE id = $1`, [id]);
    const pass = await runScheduler();
    expect(pass.rechecks).toBeGreaterThanOrEqual(1);
    row = await inv(id);
    expect(row).toMatchObject({ status: "full_running", rechecks_left: 0, next_recheck_at: null });

    expect((await runNext()).outcome).toBe("done");
    row = await inv(id);
    expect(row.status).toBe("full_ready");
    expect(row.next_recheck_at).toBeNull(); // no re-checks left
    const reports = await q<{ content: import("@/lib/analysis/report").Report }>(`SELECT content FROM reports WHERE investigation_id = $1 AND kind = 'full' ORDER BY created_at`, [id]);
    expect(reports).toHaveLength(2);
    expect(reports[1].content.progress?.sameQuestions).toBe(true);
  }, 60_000);

  it("a paid run that used up its retries is resumed (same job, answers kept) six hours later, at most three times", async () => {
    const { runScheduler, PAID_RUN_REQUEUES } = await import("@/lib/schedule");
    const id = await paidInvestigation("spot", 1);
    await q(`UPDATE investigations SET status = 'failed', error = 'Gemini rate limit' WHERE id = $1`, [id]);
    const [job] = await q<{ id: string }>(
      `INSERT INTO jobs (investigation_id, kind, status, attempts, max_attempts, finished_at, state) VALUES ($1,'full','failed',8,8, now() - interval '7 hours', '{"plan":null}') RETURNING id`,
      [id],
    );
    await runScheduler();
    const [after] = await q<{ status: string; attempts: number; state: { requeues?: number } }>(`SELECT status, attempts, state FROM jobs WHERE id = $1`, [job.id]);
    expect(after).toMatchObject({ status: "queued", attempts: 0, state: { requeues: 1 } });
    expect((await inv(id)).status).toBe("full_running");

    // Out of automatic attempts: left for a person to look at.
    await q(`UPDATE jobs SET status = 'failed', finished_at = now() - interval '7 hours', state = jsonb_build_object('requeues', $2::int) WHERE id = $1`, [job.id, PAID_RUN_REQUEUES]);
    await q(`UPDATE investigations SET status = 'failed' WHERE id = $1`, [id]);
    await runScheduler();
    expect((await q<{ status: string }>(`SELECT status FROM jobs WHERE id = $1`, [job.id]))[0].status).toBe("failed");
  });

  it("a failed re-check keeps the previous report visible and gives the re-check back when no retry is left", async () => {
    const { PAID_RUN_REQUEUES } = await import("@/lib/schedule");
    const id = await paidInvestigation("spot", 1);
    await q(`INSERT INTO jobs (investigation_id, kind) VALUES ($1,'full')`, [id]);
    expect((await runNext()).outcome).toBe("done");
    // The re-check starts, then fails for good (simulated by a job on its last attempt that throws).
    await q(`UPDATE investigations SET status = 'full_running', rechecks_left = 0 WHERE id = $1`, [id]);
    await q(`INSERT INTO jobs (investigation_id, kind, attempts, max_attempts, state) VALUES ($1,'full',0,1, jsonb_build_object('requeues', $2::int))`, [id, PAID_RUN_REQUEUES]);
    Object.assign(env, { simulatedResearch: false, geminiKey: "" }); // the run fails: "Gemini is not configured"
    try {
      expect((await runNext()).outcome).toBe("failed");
    } finally {
      Object.assign(env, { simulatedResearch: true });
    }
    const row = await inv(id);
    expect(row.status).toBe("full_ready");
    expect(row.rechecks_left).toBe(1);
    expect(row.error).toMatch(/Gemini is not configured/);
  });

  describe("Gemini spend caps", () => {
    const geminiReply = { candidates: [{ content: { parts: [{ text: "Northwind is popular." }] }, finishReason: "STOP" }], usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 20 }, modelVersion: "gemini-3.1-flash-lite" };

    it("records each call's cost and pauses (not fails) a job when the daily cap is reached", async () => {
      const cost = await import("@/lib/cost");
      Object.assign(env, { simulatedResearch: false, geminiKey: "test-key-not-real", geminiMonthlyBudgetUsd: 0 });
      vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(geminiReply), { status: 200 })));
      try {
        const before = await cost.spend();
        await cost.recordCall({ purpose: "answer", model: "gemini-3.1-flash-lite", status: "ok", usage: { inputTokens: 1_000_000, outputTokens: 0 }, latencyMs: 1 });
        expect((await cost.spend()).today).toBeCloseTo(before.today + 0.25, 6);

        // Cap just above today's spend: the next call would cross it.
        env.geminiDailyBudgetUsd = (await cost.spend()).today + cost.nextCallEstimate() / 2;
        await expect(cost.assertBudget()).rejects.toBeInstanceOf(cost.BudgetExceededError);
        expect(await cost.freeCheckCapacity()).toBe(false);

        const [row] = await q<{ id: string }>(`INSERT INTO investigations (website_url, business_name, industry, country, description) VALUES ('https://unreachable.invalid/','Capped','Other','Global','A long enough description for the test.') RETURNING id`);
        await q(`INSERT INTO jobs (investigation_id, kind) VALUES ($1,'preview')`, [row.id]);
        const { job, outcome } = await runNext();
        expect(outcome).toBe("deferred");
        const [j] = await q<{ status: string; attempts: number; run_after: Date }>(`SELECT status, attempts, run_after FROM jobs WHERE id = $1`, [job.id]);
        expect(j.status).toBe("queued");
        expect(j.attempts).toBe(0); // a pause is not a failed attempt
        expect(j.run_after.getTime()).toBe(cost.nextUtcDay().getTime());
        const [i] = await q<{ status: string; progress: { note?: string } }>(`SELECT status, progress FROM investigations WHERE id = $1`, [row.id]);
        expect(i.status).not.toBe("failed");
        expect(i.progress.note).toMatch(/^Paused: today's research capacity is used up/);
        expect(await q(`SELECT 1 FROM api_calls WHERE job_id = $1`, [job.id])).toHaveLength(0); // no call was made over the cap

        // With room under the cap, free checks open again.
        env.geminiDailyBudgetUsd = (await cost.spend()).today * 10 + 1;
        expect(await cost.freeCheckCapacity()).toBe(true);
        await q(`UPDATE jobs SET status = 'done' WHERE id = $1`, [job.id]);
      } finally {
        Object.assign(env, { simulatedResearch: true, geminiKey: "", geminiDailyBudgetUsd: saved.geminiDailyBudgetUsd, geminiMonthlyBudgetUsd: saved.geminiMonthlyBudgetUsd });
        vi.unstubAllGlobals();
      }
    });

    it("stops a runaway run at its call ceiling", async () => {
      const cost = await import("@/lib/cost");
      const [job] = await q<{ id: string }>(`INSERT INTO jobs (investigation_id, kind, status) SELECT id, 'regenerate', 'done' FROM investigations LIMIT 1 RETURNING id`);
      for (let i = 0; i < 2; i++) await cost.recordCall({ jobId: job.id, purpose: "answer", model: "gemini-3.1-flash-lite", status: "ok", latencyMs: 1 });
      await expect(cost.assertRunCeiling(job.id, 2)).rejects.toThrow(/Safety stop/);
      await expect(cost.assertRunCeiling(job.id, 3)).resolves.toBeUndefined();
    });
  });
});
