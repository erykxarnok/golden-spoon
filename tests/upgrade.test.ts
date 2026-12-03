import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { execSync } from "node:child_process";
import { createHmac } from "node:crypto";

// Card payments (Stripe, mocked API), re-check add-ons, the Claude connector (mocked API) and
// like-for-like re-checks. No network, no real keys.
const DB = process.env.TEST_DATABASE_URL;
const WHSEC = "whsec_test_secret_value";

function stripeSig(body: string, t = Math.floor(Date.now() / 1000), secret = WHSEC) {
  return `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${body}`).digest("hex")}`;
}

afterEach(() => vi.unstubAllGlobals());

describe("Stripe signature verification", () => {
  it("accepts a valid signature and rejects forged, stale or empty ones", async () => {
    const { verifyStripeSignature } = await import("@/lib/payments/provider");
    const body = '{"type":"checkout.session.completed"}';
    expect(verifyStripeSignature(body, stripeSig(body), WHSEC)).toBe(true);
    expect(verifyStripeSignature(body + " ", stripeSig(body), WHSEC)).toBe(false);
    expect(verifyStripeSignature(body, stripeSig(body, undefined, "whsec_other"), WHSEC)).toBe(false);
    expect(verifyStripeSignature(body, stripeSig(body, Math.floor(Date.now() / 1000) - 3600), WHSEC)).toBe(false); // replay
    expect(verifyStripeSignature(body, "", WHSEC)).toBe(false);
    expect(verifyStripeSignature(body, stripeSig(body), "")).toBe(false);
  });
});

describe("Claude connector (mocked Messages API)", () => {
  it("sends the web search tool with server-side fallbacks, resumes paused turns and parses citations", async () => {
    process.env.ANTHROPIC_API_KEY = "sk-ant-test-not-real";
    const calls: { url: string; body: Record<string, unknown>; headers: Headers }[] = [];
    const replies = [
      { id: "msg_1", type: "message", role: "assistant", model: "claude-opus-5-5", stop_reason: "pause_turn", stop_sequence: null, usage: { input_tokens: 10, output_tokens: 5 },
        content: [{ type: "web_search_tool_result", tool_use_id: "srvtoolu_1", content: [{ type: "web_search_result", url: "https://www.g2.com/x", title: "G2", encrypted_content: "e", page_age: null }] }] },
      { id: "msg_2", type: "message", role: "assistant", model: "claude-opus-5-5", stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 10, output_tokens: 5 },
        content: [{ type: "text", text: "Northwind Analytics is a popular choice.", citations: [{ type: "web_search_result_location", url: "https://bestbi.example/list", title: "Best BI", cited_text: "Northwind", encrypted_index: "x" }] }] },
    ];
    vi.stubGlobal("fetch", vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), body: JSON.parse(String(init?.body)), headers: new Headers(init?.headers) });
      return new Response(JSON.stringify(replies[calls.length - 1]), { status: 200, headers: { "content-type": "application/json" } });
    }));
    const { claudeConnector } = await import("@/lib/research/connectors");
    const r = await claudeConnector().ask("best BI tool?");
    expect(calls).toHaveLength(2); // paused turn was resumed
    expect(calls[0].url).toMatch(/\/v1\/messages/);
    expect(calls[0].body.tools).toEqual([{ type: "web_search_20260209", name: "web_search", max_uses: 5 }]);
    expect(calls[0].body.fallbacks).toBe("default");
    expect(calls[0].headers.get("anthropic-beta")).toContain("server-side-fallback-2026-07-01");
    expect((calls[1].body.messages as unknown[]).length).toBe(2); // the paused assistant turn was sent back
    expect(r.text).toBe("Northwind Analytics is a popular choice.");
    expect(r.citations.map((c) => c.url).sort()).toEqual(["https://bestbi.example/list", "https://www.g2.com/x"]);
  });

  it("turns a refusal into an error instead of an empty answer", async () => {
    process.env.ANTHROPIC_API_KEY = "sk-ant-test-not-real";
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ id: "m", type: "message", role: "assistant", model: "claude-opus-5-5", stop_reason: "refusal", stop_sequence: null, usage: { input_tokens: 1, output_tokens: 0 }, content: [] }), { status: 200, headers: { "content-type": "application/json" } })));
    const { claudeConnector } = await import("@/lib/research/connectors");
    await expect(claudeConnector().ask("x")).rejects.toThrow(/refusal/);
  });
});

describe("report comparison", () => {
  it("reports visibility, competitor and source changes between runs", async () => {
    const { compareReports } = await import("@/lib/analysis/report");
    const base = {
      generatedAt: "2026-10-01T00:00:00.000Z",
      answers: [{ question: "Q1" }, { question: "Q2" }],
      brandVisibility: { rate: 10, byPlatform: [{ platform: "openai", label: "OpenAI", rate: 10 }] },
      competitors: [{ name: "Northwind", answers: 5 }],
      sources: { topDomains: [{ domain: "g2.com", brandAlongside: false }, { domain: "old.example", brandAlongside: false }] },
    };
    const cur = {
      ...base,
      generatedAt: "2026-11-01T00:00:00.000Z",
      brandVisibility: { rate: 35, byPlatform: [{ platform: "openai", label: "OpenAI", rate: 35 }] },
      competitors: [{ name: "Northwind", answers: 3 }, { name: "Contoso", answers: 2 }],
      sources: { topDomains: [{ domain: "g2.com", brandAlongside: true }, { domain: "new.example", brandAlongside: false }] },
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const p = compareReports(base as any, cur as any);
    expect(p.sameQuestions).toBe(true);
    expect(p.brandRate).toEqual({ before: 10, after: 35 });
    expect(p.competitors).toEqual([{ name: "Northwind", before: 5, after: 3 }, { name: "Contoso", before: 0, after: 2 }]);
    expect(p.nowCitedWithYou).toEqual(["g2.com"]);
    expect(p.newSources).toEqual(["new.example"]);
    expect(p.lostSources).toEqual(["old.example"]);
  });
});

describe.skipIf(!DB)("card payments, re-check add-ons and like-for-like re-checks (database)", () => {
  let q: typeof import("@/lib/db").q;
  beforeAll(async () => {
    process.env.DATABASE_URL = DB;
    process.env.PAYMENT_PROVIDER = "live";
    process.env.STRIPE_SECRET_KEY = "sk_test_not_real";
    process.env.STRIPE_WEBHOOK_SECRET = WHSEC;
    process.env.NOWPAYMENTS_API_KEY = "";
    process.env.SIMULATED_RESEARCH = "true";
    execSync("npx tsx scripts/migrate.ts", { env: { ...process.env, DATABASE_URL: DB }, stdio: "ignore" });
    // env.ts may already be loaded by earlier tests in this file: set the parsed values directly too.
    const { env } = await import("@/lib/env");
    Object.assign(env, { paymentProvider: "live", stripeKey: "sk_test_not_real", stripeWebhookSecret: WHSEC, nowpaymentsKey: "", simulatedResearch: true, anthropicKey: "", openaiKey: "", geminiKey: "", perplexityKey: "" });
    ({ q } = await import("@/lib/db"));
    await q(`UPDATE jobs SET status = 'done' WHERE status IN ('queued','running')`);
  });

  /** Mocks the Stripe API: sessions are created, read back as paid; charges read back as refunded. */
  function mockStripe(orderIdRef: { current: string }, amountCents: number) {
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      const u = String(url);
      const ok = (o: unknown) => new Response(JSON.stringify(o), { status: 200 });
      if (u.endsWith("/checkout/sessions") && init?.method === "POST") {
        orderIdRef.current = new URLSearchParams(String(init.body)).get("metadata[order_id]") ?? "";
        return ok({ id: `cs_test_${orderIdRef.current}`, url: "https://checkout.stripe.com/c/pay/x" });
      }
      if (u.includes("/checkout/sessions/")) return ok({ id: `cs_test_${orderIdRef.current}`, status: "complete", payment_status: "paid", amount_total: amountCents, currency: "usd", metadata: { order_id: orderIdRef.current }, payment_intent: `pi_${orderIdRef.current}` });
      if (u.includes("/charges/")) return ok({ id: u.split("/charges/")[1], refunded: true, amount: amountCents, currency: "usd", payment_intent: `pi_${orderIdRef.current}` });
      if (u.includes("/payment_intents/")) return ok({ id: `pi_${orderIdRef.current}`, metadata: { order_id: orderIdRef.current } });
      return new Response("{}", { status: 404 });
    }));
  }

  async function deliver(type: string, object: Record<string, unknown>) {
    const { handlePaymentNotification } = await import("@/lib/payments/orders");
    const { stripe } = await import("@/lib/payments/provider");
    const raw = JSON.stringify({ id: `evt_${Math.random()}`, type, data: { object } });
    return handlePaymentNotification(stripe(), raw, new Headers({ "stripe-signature": stripeSig(raw) }));
  }

  it("card checkout: unlock once, ignore duplicates, refund removes access; add-on re-checks count", async () => {
    const { createCheckout, createRecheckCheckout } = await import("@/lib/payments/orders");
    const { checkoutStatus } = await import("@/lib/payments/provider");
    expect(checkoutStatus()).toMatchObject({ open: true, testMode: true, methods: ["card"] }); // Stripe test key: not gated

    const [inv] = await q<{ id: string }>(`INSERT INTO investigations (website_url, business_name, industry, country, description, status) VALUES ('https://a.io','CardCo','Other','US','A description that is long enough.','preview_ready') RETURNING id`);
    const ref = { current: "" };
    mockStripe(ref, 29900);
    const order = await createCheckout(inv.id, "agency", null, "card");
    expect(order.provider).toBe("stripe");
    expect(order.pay_currency).toBe("usd");
    expect(order.invoice_url).toContain("checkout.stripe.com");
    await expect(createCheckout(inv.id, "agency", null, "crypto")).rejects.toThrow(/Crypto payment is not available/);

    const session = { id: `cs_test_${order.id}`, metadata: { order_id: order.id } };
    expect(await deliver("checkout.session.completed", session)).toBe("processed");
    expect(await deliver("checkout.session.completed", session)).toBe("duplicate");
    let [row] = await q<{ package: string; rechecks_left: number }>(`SELECT package, rechecks_left FROM investigations WHERE id = $1`, [inv.id]);
    expect(row).toEqual({ package: "agency", rechecks_left: 2 });
    const [paid] = await q<{ provider_payment_id: string }>(`SELECT provider_payment_id FROM orders WHERE id = $1`, [order.id]);
    expect(paid.provider_payment_id).toBe(`pi_${order.id}`);

    // Extra re-check: $49 add-on.
    mockStripe(ref, 4900);
    const addon = await createRecheckCheckout(inv.id, "card");
    expect(Number(addon.price_usd)).toBe(49);
    expect(await deliver("checkout.session.completed", { id: `cs_test_${addon.id}`, metadata: { order_id: addon.id } })).toBe("processed");
    [row] = await q(`SELECT package, rechecks_left FROM investigations WHERE id = $1`, [inv.id]);
    expect(row).toEqual({ package: "agency", rechecks_left: 3 }); // not flagged as a duplicate payment
    expect(await deliver("charge.refunded", { id: `ch_addon_${addon.id}` })).toBe("processed");
    [row] = await q(`SELECT package, rechecks_left FROM investigations WHERE id = $1`, [inv.id]);
    expect(row).toEqual({ package: "agency", rechecks_left: 2 }); // add-on refund: report stays unlocked

    // Refund of the report itself removes access.
    ref.current = order.id;
    mockStripe(ref, 29900);
    expect(await deliver("charge.refunded", { id: `ch_report_${order.id}` })).toBe("processed");
    [row] = await q(`SELECT package, rechecks_left FROM investigations WHERE id = $1`, [inv.id]);
    expect(row.package).toBeNull();
  });

  it("an amount that differs from the order is rejected", async () => {
    const { createCheckout } = await import("@/lib/payments/orders");
    const [inv] = await q<{ id: string }>(`INSERT INTO investigations (website_url, business_name, industry, country, description, status) VALUES ('https://b.io','Short','Other','US','A description that is long enough.','preview_ready') RETURNING id`);
    const ref = { current: "" };
    mockStripe(ref, 100); // Stripe says $1 was paid
    const order = await createCheckout(inv.id, "spot", null, "card");
    expect(await deliver("checkout.session.completed", { id: `cs_test_${order.id}`, metadata: { order_id: order.id } })).toBe("mismatch");
    const [row] = await q<{ package: string | null }>(`SELECT package FROM investigations WHERE id = $1`, [inv.id]);
    expect(row.package).toBeNull();
  });

  it("a re-check asks the same questions as the previous report and records what changed", async () => {
    vi.unstubAllGlobals();
    const { claimJob: claimAny } = await import("@/lib/jobs");
    const { runJob } = await import("@/lib/pipeline");
    await q(`UPDATE jobs SET status = 'done' WHERE status IN ('queued','running')`); // leftovers from earlier tests
    const claimJob = claimAny;
    const [inv] = await q<{ id: string }>(`INSERT INTO investigations (website_url, business_name, industry, country, description, status, package, rechecks_left) VALUES ('https://unreachable.invalid/','Rechecko','SaaS / Software','Global','We sell business software to agencies.','preview_ready','spot',1) RETURNING id`);
    await q(`INSERT INTO jobs (investigation_id, kind) VALUES ($1,'full')`, [inv.id]);
    const first = (await claimJob())!;
    expect(await runJob(first)).toBe("done");
    await q(`INSERT INTO jobs (investigation_id, kind) VALUES ($1,'full')`, [inv.id]);
    const second = (await claimJob())!;
    expect(await runJob(second)).toBe("done");
    const keys = async (run: string) => (await q<{ k: string }>(`SELECT DISTINCT question_key k FROM ai_queries WHERE run_id = $1 ORDER BY 1`, [run])).map((r) => r.k);
    expect(await keys(`full-${second.id}`)).toEqual(await keys(`full-${first.id}`));
    const [latest] = await q<{ content: import("@/lib/analysis/report").Report }>(`SELECT content FROM reports WHERE investigation_id = $1 AND kind = 'full' ORDER BY created_at DESC LIMIT 1`, [inv.id]);
    expect(latest.content.progress?.sameQuestions).toBe(true);
    expect(latest.content.progress?.brandRate).toBeDefined();
    expect(latest.content.heroFinding?.headline).toMatch(/is recommended instead of Rechecko|is cited for/);
  });
});
