import { beforeAll, describe, expect, it } from "vitest";
import { execSync } from "node:child_process";

// Serverless chunking: a job past its deadline must save its plan, re-queue without losing an
// attempt, and later resume with the same questions and no duplicated API calls.
const DB = process.env.TEST_DATABASE_URL;

describe.skipIf(!DB)("time-boxed job runner (database)", () => {
  let q: typeof import("@/lib/db").q;
  let claimJob: typeof import("@/lib/jobs").claimJob;
  let runJob: typeof import("@/lib/pipeline").runJob;
  beforeAll(async () => {
    process.env.DATABASE_URL = DB;
    process.env.SIMULATED_RESEARCH = "true";
    execSync("npx tsx scripts/migrate.ts", { env: { ...process.env, DATABASE_URL: DB }, stdio: "ignore" });
    ({ q } = await import("@/lib/db"));
    ({ claimJob } = await import("@/lib/jobs"));
    ({ runJob } = await import("@/lib/pipeline"));
    await q(`UPDATE jobs SET status = 'done' WHERE status IN ('queued','running')`);
  });

  it("yields at the deadline, then resumes to completion with identical questions", async () => {
    const [inv] = await q<{ id: string }>(
      `INSERT INTO investigations (website_url, business_name, industry, country, description) VALUES ('https://unreachable.invalid/','Chunk Test','Other','Global','A long enough description for the test.') RETURNING id`,
    );
    await q(`INSERT INTO jobs (investigation_id, kind) VALUES ($1, 'preview')`, [inv.id]);

    const first = (await claimJob())!;
    expect(await runJob(first, Date.now() - 1)).toBe("yielded");
    const [afterYield] = await q<{ status: string; attempts: number; state: { plan?: { questions: { key: string }[] } } }>(`SELECT status, attempts, state FROM jobs WHERE id = $1`, [first.id]);
    expect(afterYield.status).toBe("queued");
    expect(afterYield.attempts).toBe(0); // a yield is not a failed attempt
    const planned = afterYield.state.plan!.questions.map((x) => x.key);
    expect(planned).toHaveLength(4);
    expect(await q(`SELECT 1 FROM ai_queries WHERE run_id = $1`, [`preview-${first.id}`])).toHaveLength(0);

    const second = (await claimJob())!;
    expect(second.id).toBe(first.id);
    expect(await runJob(second)).toBe("done");
    const rows = await q<{ question_key: string }>(`SELECT question_key FROM ai_queries WHERE run_id = $1`, [`preview-${first.id}`]);
    expect(rows.map((r) => r.question_key).sort()).toEqual([...planned].sort());
    const [invAfter] = await q<{ status: string }>(`SELECT status FROM investigations WHERE id = $1`, [inv.id]);
    expect(invAfter.status).toBe("preview_ready");
  });
});
