import { q, q1, tx } from "./db";
import { enqueue } from "./jobs";
import { PACKAGES, RECHECK_ADDON, type OrderPackage, type PackageId } from "./packages";
import { issueToken } from "./tokens";
import { checkoutStatus } from "./payments/provider";
import { toPreview, type PreviewData, type Report } from "./analysis/report";
import type { InvestigationInput } from "./validation";

/**
 * Last day a re-check can be started: the package's window from the first report payment, or a
 * year after the latest extra re-check purchase, whichever is later.
 */
const RECHECK_UNTIL_SQL = `SELECT GREATEST(
    (SELECT min(paid_at) FROM orders WHERE investigation_id = $1 AND status = 'paid' AND package <> 'recheck') + ($2 || ' days')::interval,
    (SELECT max(paid_at) FROM orders WHERE investigation_id = $1 AND status = 'paid' AND package = 'recheck') + ($3 || ' days')::interval
  ) AS until`;

export async function createInvestigation(input: InvestigationInput, ipHash: string): Promise<string> {
  return tx(async (c) => {
    const { rows } = await c.query<{ id: string }>(
      `INSERT INTO investigations (website_url, business_name, industry, country, description, competitors_input, client_ip_hash)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
      [input.websiteUrl, input.businessName, input.industry, input.country, input.description, input.competitors, ipHash],
    );
    const id = rows[0].id;
    const token = await issueToken(id, c);
    await enqueue(id, "preview", c);
    return token;
  });
}

export interface InvestigationState {
  status: "queued" | "running" | "preview_ready" | "full_running" | "full_ready" | "failed";
  progress: { step?: string; done?: number | null; total?: number | null };
  businessName: string;
  websiteUrl: string;
  package: PackageId | null;
  packageName: string | null;
  simulated: boolean;
  rechecksLeft: number;
  recheckUntil: string | null;
  testPayment: boolean;
  preview: PreviewData | null;
  fullReady: boolean;
  orders: { id: string; package: OrderPackage; status: string; invoiceUrl: string | null; testMode: boolean; createdAt: string }[];
  checkout: { open: boolean; testMode: boolean; methods: ("card" | "crypto")[] };
  /** When the customer's private link(s) stop working. */
  linkExpiresAt: string | null;
  error: string | null;
}

export async function getState(id: string): Promise<InvestigationState | null> {
  const inv = await q1<{
    status: InvestigationState["status"];
    progress: InvestigationState["progress"];
    business_name: string;
    website_url: string;
    package: PackageId | null;
    simulated: boolean;
    rechecks_left: number;
    error: string | null;
  }>(`SELECT status, progress, business_name, website_url, package, simulated, rechecks_left, error FROM investigations WHERE id = $1`, [id]);
  if (!inv) return null;
  const preview = await q1<{ content: Report }>(`SELECT content FROM reports WHERE investigation_id = $1 AND kind = 'preview' ORDER BY created_at DESC LIMIT 1`, [id]);
  const full = await q1<{ id: string }>(`SELECT id FROM reports WHERE investigation_id = $1 AND kind = 'full' LIMIT 1`, [id]);
  const orders = await q<{ id: string; package: OrderPackage; status: string; invoice_url: string | null; test_mode: boolean; created_at: Date; paid_at: Date | null }>(
    `SELECT id, package, status, invoice_url, test_mode, created_at, paid_at FROM orders WHERE investigation_id = $1 ORDER BY created_at DESC LIMIT 10`,
    [id],
  );
  const paid = orders.find((o) => o.status === "paid");
  const link = await q1<{ exp: Date | null }>(`SELECT max(expires_at) AS exp FROM access_tokens WHERE investigation_id = $1 AND revoked_at IS NULL`, [id]);
  const windowDays = inv.package ? PACKAGES[inv.package].limits.recheckWindowDays : 0;
  const until = inv.package ? await q1<{ until: Date | null }>(RECHECK_UNTIL_SQL, [id, String(windowDays), String(RECHECK_ADDON.validDays)]) : null;
  return {
    status: inv.status,
    progress: inv.progress ?? {},
    businessName: inv.business_name,
    websiteUrl: inv.website_url,
    package: inv.package,
    packageName: inv.package ? PACKAGES[inv.package].name : null,
    simulated: inv.simulated || Boolean(preview?.content.simulated),
    rechecksLeft: inv.rechecks_left,
    recheckUntil: until?.until ? until.until.toISOString() : null,
    testPayment: Boolean(paid?.test_mode),
    preview: preview ? toPreview(preview.content) : null,
    fullReady: Boolean(full) && Boolean(inv.package),
    checkout: (({ open, testMode, methods }) => ({ open, testMode, methods }))(checkoutStatus()),
    linkExpiresAt: link?.exp ? link.exp.toISOString() : null,
    orders: orders.map((o) => ({ id: o.id, package: o.package, status: o.status, invoiceUrl: o.status === "pending" || o.status === "waiting" ? o.invoice_url : null, testMode: o.test_mode, createdAt: o.created_at.toISOString() })),
    // Customer-facing message only; technical detail stays in the admin view.
    error: inv.status === "failed" ? (inv.package ? "Your paid report hit a problem. Our team has been alerted and will regenerate it; your link stays valid." : "We could not complete this investigation. You can start a new one, or contact support.") : null,
  };
}

/** Latest full report, only for unlocked (paid, not refunded) investigations. */
export async function getFullReport(id: string): Promise<{ report: Report; testPayment: boolean } | null> {
  const row = await q1<{ content: Report; package: string | null }>(
    `SELECT r.content, i.package FROM reports r JOIN investigations i ON i.id = r.investigation_id
     WHERE r.investigation_id = $1 AND r.kind = 'full' ORDER BY r.created_at DESC LIMIT 1`,
    [id],
  );
  if (!row || !row.package) return null;
  const paid = await q1<{ test_mode: boolean }>(`SELECT test_mode FROM orders WHERE investigation_id = $1 AND status = 'paid' ORDER BY paid_at LIMIT 1`, [id]);
  if (!paid) return null;
  return { report: row.content, testPayment: paid.test_mode };
}

/** Customer-triggered re-check run (Agency and Growth packs). */
export async function requestRecheck(id: string): Promise<{ ok: true } | { ok: false; error: string }> {
  return tx(async (c) => {
    const { rows } = await c.query<{ status: string; package: PackageId | null; rechecks_left: number }>(`SELECT status, package, rechecks_left FROM investigations WHERE id = $1 FOR UPDATE`, [id]);
    const inv = rows[0];
    if (!inv?.package) return { ok: false as const, error: "Re-checks are part of a paid package." };
    if (inv.rechecks_left <= 0) return { ok: false as const, error: "No re-check runs left on this package." };
    if (inv.status !== "full_ready") return { ok: false as const, error: "A run is already in progress." };
    const { rows: win } = await c.query<{ until: Date | null }>(RECHECK_UNTIL_SQL, [id, String(PACKAGES[inv.package].limits.recheckWindowDays), String(RECHECK_ADDON.validDays)]);
    if (!win[0]?.until || Date.now() > win[0].until.getTime()) return { ok: false as const, error: "The re-check window for this package has ended." };
    await c.query(`UPDATE investigations SET rechecks_left = rechecks_left - 1, status = 'full_running', updated_at = now() WHERE id = $1`, [id]);
    await enqueue(id, "full", c);
    return { ok: true as const };
  });
}
