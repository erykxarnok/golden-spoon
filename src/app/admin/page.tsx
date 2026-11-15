import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell, StatusPill, Td, Th, requireAdmin } from "@/components/admin";
import { Card, Notice, Stat } from "@/components/ui";
import { q } from "@/lib/db";
import { env } from "@/lib/env";
import { platformStatus } from "@/lib/research/connectors";
import { testPaymentsAllowed } from "@/lib/payments/provider";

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
  const warnings: string[] = [];
  if (env.simulatedResearch) warnings.push("SIMULATED_RESEARCH is on: investigations use synthetic data.");
  if (testPaymentsAllowed()) warnings.push("Test payments are enabled: anyone can unlock reports with simulated payments. Never enable in production.");
  if (env.paymentProvider === "nowpayments" && (!env.nowpaymentsKey || !env.nowpaymentsIpnSecret)) warnings.push("NOWPayments is selected but NOWPAYMENTS_API_KEY or NOWPAYMENTS_IPN_SECRET is missing.");
  if (env.paymentProvider === "nowpayments" && env.nowpaymentsSandbox) warnings.push("NOWPayments sandbox is on: payments are not real.");
  if (!platforms.some((p) => p.configured)) warnings.push("No AI research platform is configured. Investigations will fail.");
  if (!env.trustProxy && process.env.NODE_ENV === "production") warnings.push("TRUST_PROXY is off: behind a load balancer every visitor shares one rate-limit bucket. Set TRUST_PROXY=true when a proxy sets X-Forwarded-For.");
  if (process.env.VERCEL === "1" && !process.env.CRON_SECRET) warnings.push("CRON_SECRET is not set: long paid reports only progress while the customer's page is open or once a day via cron. Set CRON_SECRET (16+ characters) so jobs continue on their own.");
  if (!env.runWorkerInProcess && process.env.VERCEL !== "1") warnings.push("RUN_WORKER_IN_PROCESS is off: make sure a separate worker (npm run worker) is running, or jobs will stay queued.");

  const count = (rows: { status: string; n: string }[], s: string) => Number(rows.find((r) => r.status === s)?.n ?? 0);

  return (
    <AdminShell active="/admin" msg={msg}>
      <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
      {warnings.length > 0 && (
        <div className="mt-4 space-y-2">
          {warnings.map((w) => (
            <Notice key={w} tone="warn" title={w} />
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-medium">API status</h2>
          <table className="mt-3 w-full text-sm">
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
                <Td>{env.paymentProvider === "nowpayments" ? (env.nowpaymentsKey && env.nowpaymentsIpnSecret ? <StatusPill s="ok" /> : <StatusPill s="error" />) : <StatusPill s="test" />}</Td>
                <Td>{env.paymentProvider}</Td>
                <Td>{env.payCurrency.toUpperCase()}</Td>
              </tr>
            </tbody>
          </table>
        </Card>
        <Card className="p-5">
          <h2 className="font-medium">Pipeline</h2>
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
        <h2 className="font-medium">Failed investigations</h2>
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
          <h2 className="font-medium">Recent investigations</h2>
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
          <h2 className="font-medium">Error log</h2>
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
