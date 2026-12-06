import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActionButton, AdminShell, StatusPill, Td, Th, requireAdmin } from "@/components/admin";
import { Card } from "@/components/ui";
import { q, q1 } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Investigation", robots: { index: false, follow: false } };

export default async function AdminInvestigation({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ msg?: string; link?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const inv = await q1<Record<string, unknown> & { business_name: string; website_url: string; status: string; package: string | null; error: string | null; competitors_input: string[]; simulated: boolean; rechecks_left: number; created_at: Date; progress: unknown }>(
    `SELECT * FROM investigations WHERE id = $1`,
    [id],
  );
  if (!inv) notFound();
  const jobs = await q<{ id: string; kind: string; status: string; attempts: number; last_error: string | null; created_at: Date; finished_at: Date | null }>(`SELECT * FROM jobs WHERE investigation_id = $1 ORDER BY id DESC`, [id]);
  const reports = await q<{ id: string; kind: string; run_id: string; created_at: Date }>(`SELECT id, kind, run_id, created_at FROM reports WHERE investigation_id = $1 ORDER BY created_at DESC`, [id]);
  const orders = await q<{ id: string; package: string; status: string; refund_status: string; test_mode: boolean; price_usd: string; created_at: Date }>(`SELECT * FROM orders WHERE investigation_id = $1 ORDER BY created_at DESC`, [id]);
  const queries = await q<{ id: string; run_id: string; platform: string; question: string; status: string; brand_mentioned: boolean; competitor_mentions: { name: string }[]; error: string | null; latency_ms: number | null; created_at: Date }>(
    `SELECT id, run_id, platform, question, status, brand_mentioned, competitor_mentions, error, latency_ms, created_at FROM ai_queries WHERE investigation_id = $1 ORDER BY id DESC LIMIT 200`,
    [id],
  );
  const tokens = await q<{ expires_at: Date; revoked_at: Date | null; created_at: Date }>(`SELECT expires_at, revoked_at, created_at FROM access_tokens WHERE investigation_id = $1 ORDER BY created_at DESC`, [id]);
  const back = `/admin/investigations/${id}`;

  return (
    <AdminShell active="" msg={sp.msg} link={sp.link}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[2rem] font-medium leading-tight tracking-[-0.01em]">{inv.business_name}</h1>
          <p className="text-sm text-subtle">
            {inv.website_url} · created {inv.created_at.toISOString().slice(0, 16).replace("T", " ")} · <span className="font-mono">{id}</span>
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <StatusPill s={inv.status} />
            <span>package: {inv.package ?? "none"}</span>
            <span>re-checks left: {inv.rechecks_left}</span>
            {inv.simulated && <span className="text-warn">SIMULATED DATA</span>}
          </div>
          {inv.error && <p className="mt-2 max-w-3xl text-sm text-danger">{inv.error}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <ActionButton action="regenerate" fields={{ investigationId: id }} label="Regenerate report (stored evidence)" back={back} />
          <ActionButton action="rerun" fields={{ investigationId: id }} label="Re-run research (new API calls)" back={back} />
          <ActionButton action="reissue_link" fields={{ investigationId: id }} label="Reissue customer link" back={back} />
          <ActionButton action="revoke_link" fields={{ investigationId: id }} label="Revoke all links" back={back} confirm />
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="overflow-x-auto p-4">
          <h2 className="font-display text-[17px] font-medium tracking-[-0.005em]">Input</h2>
          <dl className="mt-2 grid grid-cols-[120px_1fr] gap-y-1 text-sm">
            {(["industry", "country", "description"] as const).map((k) => (
              <div key={k} className="contents">
                <dt className="text-subtle">{k}</dt>
                <dd className="text-muted">{String(inv[k])}</dd>
              </div>
            ))}
            <dt className="text-subtle">competitors</dt>
            <dd className="text-muted">{inv.competitors_input.join(", ") || "–"}</dd>
            <dt className="text-subtle">progress</dt>
            <dd className="font-mono text-xs text-muted">{JSON.stringify(inv.progress)}</dd>
          </dl>
        </Card>
        <Card className="overflow-x-auto p-4">
          <h2 className="font-display text-[17px] font-medium tracking-[-0.005em]">Jobs</h2>
          <table className="mt-2 w-full text-sm">
            <thead>
              <tr>
                <Th>#</Th>
                <Th>Kind</Th>
                <Th>Status</Th>
                <Th>Attempts</Th>
                <Th>Error</Th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id}>
                  <Td>{j.id}</Td>
                  <Td>{j.kind}</Td>
                  <Td>
                    <StatusPill s={j.status} />
                  </Td>
                  <Td>{j.attempts}</Td>
                  <Td className="max-w-xs truncate text-xs text-danger">{j.last_error ?? ""}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card className="overflow-x-auto p-4">
          <h2 className="font-display text-[17px] font-medium tracking-[-0.005em]">Orders</h2>
          <table className="mt-2 w-full text-sm">
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <Td>{o.package}</Td>
                  <Td>${Number(o.price_usd)}{o.test_mode && <span className="ml-1 text-xs text-warn">TEST</span>}</Td>
                  <Td>
                    <StatusPill s={o.status} />
                  </Td>
                  <Td>refund: {o.refund_status}</Td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && <p className="text-sm text-subtle">No orders.</p>}
        </Card>
        <Card className="overflow-x-auto p-4">
          <h2 className="font-display text-[17px] font-medium tracking-[-0.005em]">Reports & access links</h2>
          <ul className="mt-2 space-y-1 text-sm text-muted">
            {reports.map((r) => (
              <li key={r.id}>
                {r.kind} · run {r.run_id} · {r.created_at.toISOString().slice(0, 16).replace("T", " ")}
              </li>
            ))}
          </ul>
          <ul className="mt-3 space-y-1 border-t border-line pt-3 text-xs text-subtle">
            {tokens.map((t, i) => (
              <li key={i}>
                link created {t.created_at.toISOString().slice(0, 10)} · expires {t.expires_at.toISOString().slice(0, 10)} · {t.revoked_at ? "revoked" : "active"}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-4 overflow-x-auto p-4">
        <h2 className="font-display text-[17px] font-medium tracking-[-0.005em]">AI queries ({queries.length})</h2>
        <table className="mt-2 w-full text-sm">
          <thead>
            <tr>
              <Th>#</Th>
              <Th>Run</Th>
              <Th>Platform</Th>
              <Th>Question</Th>
              <Th>Status</Th>
              <Th>Brand</Th>
              <Th>Competitors</Th>
              <Th>ms</Th>
            </tr>
          </thead>
          <tbody>
            {queries.map((x) => (
              <tr key={x.id}>
                <Td>{x.id}</Td>
                <Td className="text-xs text-subtle">{x.run_id}</Td>
                <Td>{x.platform}</Td>
                <Td className="max-w-sm truncate">{x.question}</Td>
                <Td>
                  <StatusPill s={x.status} />
                  {x.error && <span className="block max-w-xs truncate text-xs text-danger" title={x.error}>{x.error}</span>}
                </Td>
                <Td>{x.brand_mentioned ? "yes" : "–"}</Td>
                <Td className="max-w-xs truncate text-xs">{x.competitor_mentions.map((m) => m.name).join(", ")}</Td>
                <Td className="text-subtle">{x.latency_ms ?? ""}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </AdminShell>
  );
}
