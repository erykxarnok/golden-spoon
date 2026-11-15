import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { execSync } from "node:child_process";

// End-to-end pipeline at every package size against a mocked OpenAI API (no network, no real keys).
// The mock returns at most 25 extra questions per call, so the 60-question pack needs several rounds.
const DB = process.env.TEST_DATABASE_URL;

let generated = 0;
function fakeOpenAI(body: { input?: string; instructions?: string; tools?: unknown[] }) {
  const input = String(body.input ?? "");
  const instr = String(body.instructions ?? "");
  const message = (text: string, annotations: unknown[] = []) => ({ output: [{ type: "message", content: [{ type: "output_text", text, annotations }] }] });
  if (body.tools) {
    // Recommendations in plain prose only (no lists, no bold) to exercise prose extraction.
    return message(
      `For most teams, popular options include Northwind Analytics, Contoso Metrics and Fabrikam BI. Northwind Analytics is a popular choice for growing companies, although some users find it expensive.`,
      [{ type: "url_citation", url: "https://www.g2.com/categories/bi", title: "G2" }],
    );
  }
  if (instr.includes("classify businesses")) return message(JSON.stringify({ category: "BI software", offerings: [], audiences: [], positioning: "x" }));
  if (instr.includes("realistic questions")) {
    const n = Math.min(25, Number(input.match(/Write (\d+) distinct/)?.[1] ?? 0));
    return message(JSON.stringify(Array.from({ length: n }, () => ({ text: `Which BI software is best for scenario number ${++generated}?`, intent: "best_for" }))));
  }
  if (instr.includes("names of companies") || input.includes("Candidates:")) {
    const c = JSON.parse(input.match(/Candidates: (\[.*\])/)?.[1] ?? "[]");
    return message(JSON.stringify({ businesses: c }));
  }
  return message(JSON.stringify({ insights: [] }));
}

describe.skipIf(!DB)("package tiers end-to-end (database, mocked OpenAI)", () => {
  let q: typeof import("@/lib/db").q;
  let runJob: typeof import("@/lib/pipeline").runJob;
  let claimJob: typeof import("@/lib/jobs").claimJob;

  beforeAll(async () => {
    process.env.DATABASE_URL = DB;
    process.env.SIMULATED_RESEARCH = "false";
    process.env.OPENAI_API_KEY = "test-key-not-real";
    process.env.GEMINI_API_KEY = "";
    process.env.PERPLEXITY_API_KEY = "";
    execSync("npx tsx scripts/migrate.ts", { env: { ...process.env, DATABASE_URL: DB }, stdio: "ignore" });
    vi.stubGlobal("fetch", vi.fn(async (_url: string, init: RequestInit) => new Response(JSON.stringify(fakeOpenAI(JSON.parse(String(init.body)))), { status: 200 })));
    ({ q } = await import("@/lib/db"));
    ({ runJob } = await import("@/lib/pipeline"));
    ({ claimJob } = await import("@/lib/jobs"));
    await q(`UPDATE jobs SET status = 'done' WHERE status IN ('queued','running')`);
  });
  afterAll(() => vi.unstubAllGlobals());

  for (const [pkg, expected] of [["spot", 15], ["agency", 35], ["growth", 60]] as const) {
    it(`${pkg}: asks exactly ${expected} questions per platform, competitors carry evidence`, async () => {
      const [inv] = await q<{ id: string }>(
        `INSERT INTO investigations (website_url, business_name, industry, country, description, status, package) VALUES ('https://unreachable.invalid/','Acme Insight','SaaS / Software','Global','We sell business intelligence dashboards.','preview_ready',$1) RETURNING id`,
        [pkg],
      );
      await q(`INSERT INTO jobs (investigation_id, kind) VALUES ($1, 'full')`, [inv.id]);
      const job = (await claimJob())!;
      expect(await runJob(job)).toBe("done");

      const [{ n }] = await q<{ n: string }>(`SELECT count(DISTINCT question_key) n FROM ai_queries WHERE run_id = $1 AND platform = 'openai' AND status = 'ok'`, [`full-${job.id}`]);
      expect(Number(n)).toBe(expected);

      const [rep] = await q<{ content: import("@/lib/analysis/report").Report }>(`SELECT content FROM reports WHERE investigation_id = $1 AND kind = 'full'`, [inv.id]);
      const r = rep.content;
      expect(r.coverage.questions).toBe(expected);
      expect(r.limitations.some((l) => l.startsWith("This run asked"))).toBe(false);
      const names = r.competitors.map((c) => c.name);
      expect(names).toEqual(expect.arrayContaining(["Northwind Analytics", "Contoso Metrics", "Fabrikam BI"]));
      for (const c of r.competitors) {
        expect(c.evidence.length).toBeGreaterThan(0);
        for (const e of c.evidence) expect(r.answers.some((a) => a.queryId === e.queryId)).toBe(true);
        expect(c.evidence[0].quote).toContain(c.name);
      }
      // Citations come only from the API's annotations.
      expect(r.sources.topDomains.map((d) => d.domain)).toEqual(["g2.com"]);
      expect(r.sources.totalCitations).toBe(r.answers.length);
      // Weakness quotes are verbatim sentences from answers.
      expect(r.weaknesses[0]?.quote).toContain("expensive");
    }, 60_000);
  }

  it("link lifetime follows the paid entitlement; rotation keeps it; refund caps it", async () => {
    const { handlePaymentNotification } = await import("@/lib/payments/orders");
    const { testProvider, hmacHex, testSecret } = await import("@/lib/payments/provider");
    const { issueToken, resolveToken, rotateToken } = await import("@/lib/tokens");
    const [inv] = await q<{ id: string }>(
      `INSERT INTO investigations (website_url, business_name, industry, country, description, status) VALUES ('https://a.io','Ent','Other','US','A description that is long enough.','preview_ready') RETURNING id`,
    );
    const token = await issueToken(inv.id);
    const [o] = await q<{ id: string }>(`INSERT INTO orders (investigation_id, package, price_usd, pay_currency, provider, test_mode, expires_at) VALUES ($1,'growth',999,'usdc','test',true, now() + interval '1 day') RETURNING id`, [inv.id]);
    const send = async (status: "paid" | "refunded") => {
      const raw = JSON.stringify({ paymentId: `p-${o.id}`, invoiceId: null, orderId: o.id, status, priceAmount: 999, priceCurrency: "usd", amountPaid: 999 });
      return handlePaymentNotification(testProvider(), raw, new Headers({ "x-test-signature": hmacHex("sha256", testSecret(), raw) }));
    };
    const days = async () => Number((await q<{ d: string }>(`SELECT round(extract(epoch FROM max(expires_at) - now()) / 86400) d FROM access_tokens WHERE investigation_id = $1 AND revoked_at IS NULL`, [inv.id]))[0].d);

    expect(await days()).toBe(180);
    expect(await send("paid")).toBe("processed");
    expect(await days()).toBe(395); // 365-day re-check window + 30 days

    const fresh = (await rotateToken(inv.id))!;
    expect(await resolveToken(token)).toBeNull(); // old link stops working immediately
    expect(await resolveToken(fresh)).toBe(inv.id);
    expect(await days()).toBe(395); // entitlement preserved

    expect(await send("refunded")).toBe("processed");
    expect(await days()).toBe(180); // back to the standard lifetime
  });

  it("real checkout stays closed until legal approval; test mode is unaffected", async () => {
    const { checkoutStatus } = await import("@/lib/payments/provider");
    const { env } = await import("@/lib/env");
    expect(checkoutStatus().open).toBe(true); // test provider in this suite
    const saved = { ...env };
    Object.assign(env, { paymentProvider: "nowpayments", nowpaymentsKey: "k", nowpaymentsIpnSecret: "s", nowpaymentsSandbox: false });
    delete process.env.LEGAL_DOCS_APPROVED;
    expect(checkoutStatus()).toMatchObject({ open: false, reason: "legal_review_pending" });
    process.env.LEGAL_DOCS_APPROVED = "true";
    expect(checkoutStatus()).toMatchObject({ open: true, testMode: false });
    Object.assign(env, { nowpaymentsSandbox: true });
    delete process.env.LEGAL_DOCS_APPROVED;
    expect(checkoutStatus()).toMatchObject({ open: true, testMode: true });
    Object.assign(env, saved);
  });
});
