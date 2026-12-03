import { q, q1, tx } from "./db";
import { enqueue } from "./jobs";
import { PACKAGES, RECHECK_ADDON, type OrderPackage, type PackageId } from "./packages";
import { issueToken } from "./tokens";
import { checkoutStatus } from "./payments/provider";
import { toPreview, type PreviewData, type Report } from "./analysis/report";
import { RECHECK_UNTIL_SQL, scheduleNextRecheck } from "./schedule";
import type { InvestigationInput } from "./validation";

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
  /** `note`: shown under the steps while a run is paused or retrying. */
  progress: { step?: string; done?: number | null; total?: number | null; note?: string };
  businessName: string;
  websiteUrl: string;
  package: PackageId | null;
  packageName: string | null;
  simulated: boolean;
  rechecksLeft: number;
  recheckUntil: string | null;
  /** When the next automatic re-check runs (paid reports), or null. */
  nextRecheckAt: string | null;
  autoRecheck: boolean;
  /** Set when the latest re-check failed and the previous report is still the one shown. */
  recheckProblem: string | null;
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
    next_recheck_at: Date | null;
    auto_recheck: boolean;
  }>(`SELECT status, progress, business_name, website_url, package, simulated, rechecks_left, error, next_recheck_at, auto_recheck FROM investigations WHERE id = $1`, [id]);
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
    nextRecheckAt: inv.next_recheck_at ? inv.next_recheck_at.toISOString() : null,
    autoRecheck: inv.auto_recheck,
    recheckProblem:
      inv.status === "full_ready" && inv.error
        ? "The latest re-check could not be completed. It is retried automatically; if it keeps failing, the re-check is returned to your balance. The report below is your previous one."
        : null,
    testPayment: Boolean(paid?.test_mode),
    preview: preview ? toPreview(preview.content) : null,
    fullReady: Boolean(full) && Boolean(inv.package),
    checkout: (({ open, testMode, methods }) => ({ open, testMode, methods }))(checkoutStatus()),
    linkExpiresAt: link?.exp ? link.exp.toISOString() : null,
    orders: orders.map((o) => ({ id: o.id, package: o.package, status: o.status, invoiceUrl: o.status === "pending" || o.status === "waiting" ? o.invoice_url : null, testMode: o.test_mode, createdAt: o.created_at.toISOString() })),
    // Customer-facing message only; technical detail stays in the admin view.
    error:
      inv.status === "failed"
        ? inv.package
          ? "Your paid report hit a problem. We keep retrying automatically for about a day, and your link stays valid. If it still has not finished by then, contact us through the enquiry form and include this link."
          : "We could not complete this free check. You can start a new one in a few minutes."
        : null,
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
    const { rows: active } = await c.query(`SELECT 1 FROM jobs WHERE investigation_id = $1 AND kind = 'full' AND status IN ('queued','running')`, [id]);
    if (inv.status !== "full_ready" || active.length > 0) return { ok: false as const, error: "A run is already in progress." };
    const { rows: win } = await c.query<{ until: Date | null }>(RECHECK_UNTIL_SQL, [id, String(PACKAGES[inv.package].limits.recheckWindowDays), String(RECHECK_ADDON.validDays)]);
    if (!win[0]?.until || Date.now() > win[0].until.getTime()) return { ok: false as const, error: "The re-check window for this package has ended." };
    await c.query(`UPDATE investigations SET rechecks_left = rechecks_left - 1, status = 'full_running', next_recheck_at = NULL, updated_at = now() WHERE id = $1`, [id]);
    await enqueue(id, "full", c);
    return { ok: true as const };
  });
}

/** Turns automatic re-checks on or off. Turning them on schedules the next one from now. */
export async function setAutoRecheck(id: string, on: boolean): Promise<{ ok: true; nextRecheckAt: string | null } | { ok: false; error: string }> {
  return tx(async (c) => {
    const { rows } = await c.query<{ package: PackageId | null; status: string }>(`SELECT package, status FROM investigations WHERE id = $1 FOR UPDATE`, [id]);
    if (!rows[0]?.package) return { ok: false as const, error: "Automatic re-checks are part of a paid package." };
    await c.query(`UPDATE investigations SET auto_recheck = $2, next_recheck_at = NULL, updated_at = now() WHERE id = $1`, [id, on]);
    // While a run is in progress, its completion schedules the next one.
    const next = on && rows[0].status === "full_ready" ? await scheduleNextRecheck(id, c) : null;
    return { ok: true as const, nextRecheckAt: next ? next.toISOString() : null };
  });
}
