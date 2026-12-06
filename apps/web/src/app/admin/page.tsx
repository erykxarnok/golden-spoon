import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell, StatusPill, Td, Th, requireAdmin } from "@/components/admin";
import { Card, Notice, Stat, cx } from "@/components/ui";
import { q } from "@/lib/db";
import { env } from "@/lib/env";
import { platformStatus } from "@/lib/research/connectors";
import { freeCheckCapacity, spend } from "@/lib/cost";
import { checkoutStatus, testPaymentsAllowed } from "@/lib/payments/provider";
import { missingCompanyFields } from "@/lib/company";
import fs from "node:fs";
import path from "node:path";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  await requireAdmin();
  const { msg } = await searchParams;

  const [revenue] = await q<{ total: string; d30: string; orders: string; test_total: string }>(
    `SELECT COALESCE(SUM(price_usd) FILTER (WHERE status='paid' AND NOT test_mode),0) AS total,
            COALESCE(SUM(price_usd) FILTER (WHERE status='paid' AND NOT test_mode AND paid_at > now() - interval '30 days'),0) AS d30,
            COUNT(*) FILTER (WHERE status='paid' AND NOT test_mode) AS orders,
            COALESCE(SUM(price_usd) FILTER (WHERE status='paid' AND test_mode),0) AS test_total
     FROM orders`,
  );
  const byPkg = await q<{ package: string; n: string; usd: string }>(`SELECT package, COUNT(*) n, SUM(price_usd) usd FROM orders WHERE status='paid' AND NOT test_mode GROUP BY package ORDER BY package`);
  const refunds = await q<{ n: string }>(`SELECT COUNT(*) n FROM orders WHERE refund_status IN ('requested','processing')`);
  const enquiries = await q<{ n: string; open: string }>(`SELECT COUNT(*) FILTER (WHERE status='new') n, COUNT(*) FILTER (WHERE status IN ('contacted','proposal_sent')) open FROM enquiries`);
  const invStats = await q<{ status: string; n: string }>(`SELECT status, COUNT(*) n FROM investigations GROUP BY status`);
  const queue = await q<{ status: string; n: string }>(`SELECT status, COUNT(*) n FROM jobs WHERE created_at > now() - interval '7 days' GROUP BY status`);
  const api = await q<{ platform: string; ok: string; err: string; avg_ms: string | null; last_error: string | null; last_at: Date | null }>(
    `SELECT platform, COUNT(*) FILTER (WHERE status='ok') ok, COUNT(*) FILTER (WHERE status='error') err, ROUND(AVG(latency_ms))::text avg_ms,
            (ARRAY_AGG(error ORDER BY created_at DESC) FILTER (WHERE status='error'))[1] last_error, MAX(created_at) last_at
     FROM ai_queries WHERE created_at > now() - interval '24 hours' GROUP BY platform`,
  );
  const failed = await q<{ id: string; business_name: string; website_url: string; error: string | null; package: string | null; updated_at: Date }>(
    `SELECT id, business_name, website_url, error, package, updated_at FROM investigations WHERE status='failed' ORDER BY (package IS NOT NULL) DESC, updated_at DESC LIMIT 20`,
  );
  const recent = await q<{ id: string; business_name: string; status: string; package: string | null; simulated: boolean; created_at: Date }>(
    `SELECT id, business_name, status, package, simulated, created_at FROM investigations ORDER BY created_at DESC LIMIT 15`,
  );
  const errors = await q<{ scope: string; message: string; created_at: Date }>(`SELECT scope, message, created_at FROM error_log ORDER BY created_at DESC LIMIT 10`);
  const webhooks = await q<{ n: string; invalid: string }>(`SELECT COUNT(*) n, COUNT(*) FILTER (WHERE NOT signature_valid) invalid FROM payment_events WHERE received_at > now() - interval '7 days'`);

  const platforms = platformStatus();
  const usage = await spend();
  const freeOpen = await freeCheckCapacity();
  const [paused] = await q<{ n: string }>(`SELECT COUNT(*) n FROM jobs WHERE status = 'queued' AND run_after > now() + interval '10 minutes'`);
  const byPurpose = await q<{ purpose: string; calls: string; cost: string; tokens_in: string; tokens_out: string }>(
    `SELECT purpose, COUNT(*) calls, SUM(cost_usd) cost, SUM(input_tokens) tokens_in, SUM(output_tokens) tokens_out
       FROM api_calls WHERE created_at >= date_trunc('month', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' GROUP BY purpose ORDER BY SUM(cost_usd) DESC`,
  );
  const usd = (n: number) => `$${n.toFixed(n < 1 ? 4 : 2)}`;
  const warnings: string[] = [];
  if (env.simulatedResearch) warnings.push("SIMULATED_RESEARCH is on: investigations use synthetic data.");
  if (testPaymentsAllowed()) warnings.push("Test payments are enabled: anyone can unlock reports with simulated payments. Never enable in production.");
  if (env.paymentProvider === "live" && !(env.stripeKey && env.stripeWebhookSecret)) warnings.push("Card payments are off: set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET. 19 of 20 panel buyers asked for card payment.");
  if (env.paymentProvider === "live" && env.stripeKey.startsWith("sk_test_")) warnings.push("Stripe is in test mode (sk_test_ key): card payments are not real.");
  if (env.paymentProvider === "live" && env.nowpaymentsSandbox) warnings.push("NOWPayments sandbox is on: crypto payments are not real.");
  if (!platforms.some((p) => p.configured)) warnings.push("Gemini is not configured (GEMINI_API_KEY is not set): the free check stays closed and investigations cannot run.");
  if (env.geminiDailyBudgetUsd > 0 && usage.today >= env.geminiDailyBudgetUsd * 0.9) warnings.push(`Today's Gemini spend is at ${Math.round((100 * usage.today) / env.geminiDailyBudgetUsd)}% of the daily cap: new work pauses until 00:05 UTC.`);
  if (env.geminiMonthlyBudgetUsd > 0 && usage.month >= env.geminiMonthlyBudgetUsd * 0.8) warnings.push(`This month's Gemini spend is at ${Math.round((100 * usage.month) / env.geminiMonthlyBudgetUsd)}% of the monthly cap.`);
  if (env.geminiDailyBudgetUsd === 0 || env.geminiMonthlyBudgetUsd === 0) warnings.push("A Gemini spend cap is disabled (set to 0). Set GEMINI_DAILY_BUDGET_USD and GEMINI_MONTHLY_BUDGET_USD.");
  if (!env.trustProxy && process.env.NODE_ENV === "production") warnings.push("TRUST_PROXY is off: behind a load balancer every visitor shares one rate-limit bucket. Set TRUST_PROXY=true when a proxy sets X-Forwarded-For.");
  // Jobs run inside requests on Vercel, or whenever no in-process worker is configured.
  const inlineJobs = process.env.VERCEL === "1" || !env.runWorkerInProcess;
  if (inlineJobs && !process.env.CRON_SECRET) warnings.push("CRON_SECRET is not set: jobs run inside requests, so long paid reports only progress while the customer's page is open (or at the daily cron). Set CRON_SECRET (16+ characters) so jobs continue on their own.");
  if (inlineJobs && process.env.VERCEL !== "1") warnings.push("No in-process worker: jobs run inside requests. For long-running servers, RUN_WORKER_IN_PROCESS=true (or `npm run worker`) is more efficient.");

  // Production configuration: presence only, never values.
  const set = (k: string) => Boolean((process.env[k] ?? "").trim());
  const required = ["DATABASE_URL", "APP_URL", "TOKEN_SECRET", "ADMIN_PASSWORD", "CRON_SECRET", "GEMINI_API_KEY", "STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "NOWPAYMENTS_API_KEY", "NOWPAYMENTS_IPN_SECRET"];
  const mustBeOff = ["SIMULATED_RESEARCH", "ALLOW_TEST_PAYMENTS", "UNSAFE_ALLOW_PRIVATE_FETCH", "NOWPAYMENTS_SANDBOX"];
  const isOn = (k: string) => ["1", "true", "yes"].includes((process.env[k] ?? "").trim().toLowerCase());
  let pendingMigrations: string[] = [];
  try {
    const files = fs.readdirSync(path.join(process.cwd(), "migrations")).filter((f) => f.endsWith(".sql"));
    const done = new Set((await q<{ name: string }>(`SELECT name FROM schema_migrations`)).map((r) => r.name));
    pendingMigrations = files.filter((f) => !done.has(f));
  } catch {
    pendingMigrations = ["(could not check)"];
  }
  const checkout = checkoutStatus();
  const missingLegal = missingCompanyFields();
  const config: [string, boolean, string][] = [
    ...required.map((k): [string, boolean, string] => [k, set(k), set(k) ? "set" : "missing"]),
    ...mustBeOff.map((k): [string, boolean, string] => [`${k}=false`, !isOn(k), isOn(k) ? "ON (unsafe in production)" : "off"]),
    ["PAYMENT_PROVIDER=live", env.paymentProvider === "live", env.paymentProvider],
    ["Card payments (Stripe live)", checkout.methods.includes("card") && !env.stripeKey.startsWith("sk_test_") && env.paymentProvider === "live", checkout.methods.includes("card") ? (env.stripeKey.startsWith("sk_test_") ? "test key" : "on") : "off"],
    ["Legal details set", missingLegal.length === 0, missingLegal.length ? `missing: ${missingLegal.join(", ")}` : "all set"],
    ["LEGAL_DOCS_APPROVED=true", isOn("LEGAL_DOCS_APPROVED"), isOn("LEGAL_DOCS_APPROVED") ? "approved" : "real checkout closed"],
    ["APP_URL is https", env.appUrl.startsWith("https://"), env.appUrl.startsWith("https://") ? "yes" : "no"],
    ["Database migrations applied", pendingMigrations.length === 0, pendingMigrations.length ? `pending: ${pendingMigrations.join(", ")}` : "all applied"],
    ["Real checkout open", checkout.open && !checkout.testMode, checkout.open ? (checkout.testMode ? "test/sandbox only" : "open") : (checkout.reason ?? "closed")],
  ];

  const count = (rows: { status: string; n: string }[], s: string) => Number(rows.find((r) => r.status === s)?.n ?? 0);

  return (
    <AdminShell active="/admin" msg={msg}>
      <h1 className="font-display text-[2rem] font-medium leading-tight tracking-[-0.01em]">Overview</h1>
      {warnings.length > 0 && (
        <div className="mt-4 space-y-2">
          {warnings.map((w) => (
            <Notice key={w} tone="warn" title={w} />
          ))}
        </div>
      )}

      <Card className="mt-6 overflow-x-auto p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-[17px] font-medium tracking-[-0.005em]">Production configuration</h2>
          <p className="text-xs text-subtle">
            {process.env.VERCEL === "1" ? `Vercel (${process.env.VERCEL_ENV ?? "unknown"}) · jobs run in-request · Fluid compute and pooling can’t be detected here` : "Self-hosted"} · values are never shown
          </p>
        </div>
        <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {config.map(([k, ok, note]) => (
            <li key={k} className="flex items-start justify-between gap-3 border-b border-line py-1.5">
              <span className="flex-none pt-0.5 font-mono text-xs">{k}</span>
              <span className={cx("min-w-0 text-right", ok ? "text-accent" : "text-danger")}>{ok ? "✓" : "✗"} <span className="break-words text-xs text-subtle">{note}</span></span>
            </li>
          ))}
        </ul>
      </Card>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="p-5">
          <Stat label="New service enquiries" value={enquiries[0]?.n ?? "0"} hint={<Link href="/admin/enquiries?status=new" className="underline">{`${enquiries[0]?.open ?? 0} in progress · View`}</Link>} />
        </Card>
        <Card className="p-5">
          <Stat label="Revenue (real payments)" value={`$${Number(revenue.total).toLocaleString()}`} hint={`$${Number(revenue.d30).toLocaleString()} in last 30 days`} />
        </Card>
        <Card className="p-5">
          <Stat label="Paid orders" value={revenue.orders} hint={byPkg.map((p) => `${p.package}: ${p.n}`).join(" · ") || "none yet"} />
        </Card>
        <Card className="p-5">
          <Stat label="Refunds to handle" value={refunds[0]?.n ?? "0"} hint={<Link href="/admin/orders?refund=open" className="underline">View</Link>} />
        </Card>
        <Card className="p-5">
          <Stat label="Test-mode revenue (not real)" value={`$${Number(revenue.test_total).toLocaleString()}`} hint={`Webhooks 7d: ${webhooks[0]?.n ?? 0} (${webhooks[0]?.invalid ?? 0} invalid signature)`} />
        </Card>
      </div>

      <Card className="mt-6 overflow-x-auto p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-[17px] font-medium tracking-[-0.005em]">Gemini API spend</h2>
          <p className="text-xs text-subtle">Estimated from reported tokens at {usd(env.geminiInputUsdPerM)} in / {usd(env.geminiOutputUsdPerM)} out per 1M tokens. Google’s invoice is the source of truth.</p>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          <Stat label="Today (UTC)" value={usd(usage.today)} hint={env.geminiDailyBudgetUsd ? `cap ${usd(env.geminiDailyBudgetUsd)} · ${usage.callsToday} calls` : `no daily cap · ${usage.callsToday} calls`} />
          <Stat label="This month" value={usd(usage.month)} hint={env.geminiMonthlyBudgetUsd ? `cap ${usd(env.geminiMonthlyBudgetUsd)}` : "no monthly cap"} />
          <Stat label="Free checks" value={freeOpen ? "Open" : "Paused"} hint={`until ${Math.round(env.freeCheckBudgetShare * 100)}% of the daily cap is used`} />
          <Stat label="Jobs waiting for budget or retry" value={paused?.n ?? "0"} hint="queued to run later" />
        </div>
        {byPurpose.length > 0 && (
          <table className="mt-4 w-full text-sm">
            <thead>
              <tr>
                <Th>This month by step</Th>
                <Th>Calls</Th>
                <Th>Tokens in / out</Th>
                <Th>Cost</Th>
              </tr>
            </thead>
            <tbody>
              {byPurpose.map((r) => (
                <tr key={r.purpose}>
                  <Td>{r.purpose}</Td>
                  <Td>{r.calls}</Td>
                  <Td>
                    {Number(r.tokens_in).toLocaleString()} / {Number(r.tokens_out).toLocaleString()}
                  </Td>
                  <Td>{usd(Number(r.cost))}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-display text-[17px] font-medium tracking-[-0.005em]">API status</h2>
          <div className="mt-3 overflow-x-auto" role="region" aria-label="API status" tabIndex={0}>
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <Th>Platform</Th>
                  <Th>Configured</Th>
                  <Th>24h ok / err</Th>
                  <Th>Avg latency</Th>
                </tr>
              </thead>
              <tbody>
                {platforms.map((p) => {
                  const a = api.find((x) => x.platform === p.platform);
                  return (
                    <tr key={p.platform}>
                      <Td>
                        {p.label}
                        <span className="block text-xs text-subtle">{p.model}</span>
                        {a?.last_error && <span className="block max-w-xs truncate text-xs text-danger" title={a.last_error}>{a.last_error}</span>}
                      </Td>
                      <Td>{p.configured ? <StatusPill s="ok" /> : <span className="text-subtle">no key</span>}</Td>
                      <Td>{a ? `${a.ok} / ${a.err}` : "–"}</Td>
                      <Td>{a?.avg_ms ? `${a.avg_ms} ms` : "–"}</Td>
                    </tr>
                  );
                })}
                <tr>
                  <Td>Payments</Td>
                  <Td>{checkout.open ? <StatusPill s={checkout.testMode ? "test" : "ok"} /> : <StatusPill s="error" />}</Td>
                  <Td>{env.paymentProvider === "test" ? "test mode" : checkout.methods.join(" + ") || "closed"}</Td>
                  <Td>card USD · crypto {env.payCurrency.toUpperCase()}</Td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="font-display text-[17px] font-medium tracking-[-0.005em]">Pipeline</h2>
          <div className="mt-4 grid grid-cols-3 gap-4">
            <Stat label="Running" value={count(invStats, "running") + count(invStats, "full_running")} />
            <Stat label="Queued jobs (7d)" value={count(queue, "queued")} />
            <Stat label="Failed jobs (7d)" value={count(queue, "failed")} />
            <Stat label="Previews ready" value={count(invStats, "preview_ready")} />
            <Stat label="Full reports" value={count(invStats, "full_ready")} />
            <Stat label="Failed investigations" value={count(invStats, "failed")} />
          </div>
        </Card>
      </div>

      <Card className="mt-6 overflow-x-auto p-5">
        <h2 className="font-display text-[17px] font-medium tracking-[-0.005em]">Failed investigations</h2>
        {failed.length === 0 ? (
          <p className="mt-3 text-sm text-subtle">None.</p>
        ) : (
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr>
                <Th>Business</Th>
                <Th>Paid</Th>
                <Th>Error</Th>
                <Th>When</Th>
              </tr>
            </thead>
            <tbody>
              {failed.map((f) => (
                <tr key={f.id}>
                  <Td>
                    <Link href={`/admin/investigations/${f.id}`} className="underline underline-offset-2">
                      {f.business_name}
                    </Link>
                  </Td>
                  <Td>{f.package ? <span className="text-warn">{f.package} (paid!)</span> : "–"}</Td>
                  <Td className="max-w-md truncate text-danger">{f.error}</Td>
                  <Td>{f.updated_at.toISOString().slice(0, 16).replace("T", " ")}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="overflow-x-auto p-5">
          <h2 className="font-display text-[17px] font-medium tracking-[-0.005em]">Recent investigations</h2>
          <table className="mt-3 w-full text-sm">
            <tbody>
              {recent.map((r) => (
                <tr key={r.id}>
                  <Td>
                    <Link href={`/admin/investigations/${r.id}`} className="underline underline-offset-2">
                      {r.business_name}
                    </Link>
                    {r.simulated && <span className="ml-2 text-xs text-warn">simulated</span>}
                  </Td>
                  <Td>
                    <StatusPill s={r.status} />
                  </Td>
                  <Td>{r.package ?? "–"}</Td>
                  <Td className="text-subtle">{r.created_at.toISOString().slice(0, 16).replace("T", " ")}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card className="overflow-x-auto p-5">
          <h2 className="font-display text-[17px] font-medium tracking-[-0.005em]">Error log</h2>
          {errors.length === 0 ? (
            <p className="mt-3 text-sm text-subtle">No errors.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {errors.map((e, i) => (
                <li key={i} className="border-t border-line pt-2">
                  <span className="font-mono text-xs text-subtle">{e.created_at.toISOString().slice(0, 19).replace("T", " ")} · {e.scope}</span>
                  <p className="break-words text-muted">{e.message.slice(0, 300)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </AdminShell>
  );
}
