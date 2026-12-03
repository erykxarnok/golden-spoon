import { q, q1 } from "./db";
import { logError } from "./log";
import { SERVICE_LABELS } from "./services";
import type { EnquiryInput } from "./validation";

export const ENQUIRY_STATUSES = ["new", "contacted", "proposal_sent", "won", "lost", "spam"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export type EnquiryRow = {
  id: string;
  created_at: Date;
  name: string;
  email: string;
  company: string;
  website: string | null;
  service: string;
  message: string;
  status: EnquiryStatus;
};

export async function createEnquiry(input: EnquiryInput, ipHash: string | null): Promise<string> {
  const row = await q1<{ id: string }>(
    `INSERT INTO enquiries (name, email, company, website, service, message, ip_hash) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
    [input.name, input.email, input.company, input.website, input.service, input.message, ipHash],
  );
  return row!.id;
}

/**
 * Optional heads-up to Slack or Discord when an enquiry arrives (ENQUIRY_WEBHOOK_URL, an incoming-webhook URL).
 * Sends name, company and service only, never the email or message: those stay in /admin/enquiries.
 * Untested against a real workspace until a real request has succeeded.
 */
export async function notifyEnquiry(input: Pick<EnquiryInput, "name" | "company" | "service">): Promise<void> {
  const url = (process.env.ENQUIRY_WEBHOOK_URL ?? "").trim();
  if (!/^https:\/\//.test(url)) return;
  const base = (process.env.APP_URL ?? "").replace(/\/$/, "");
  const text = `New Fifty Worlds enquiry: ${input.name} (${input.company}), ${SERVICE_LABELS[input.service]}. ${base}/admin/enquiries`;
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, content: text }), signal: AbortSignal.timeout(5000) });
    if (!res.ok) await logError("enquiries.notify", `Webhook returned ${res.status}`);
  } catch (e) {
    await logError("enquiries.notify", e instanceof Error ? e.message : String(e));
  }
}

export async function listEnquiries(status?: string): Promise<EnquiryRow[]> {
  const filter = status && (ENQUIRY_STATUSES as readonly string[]).includes(status) ? status : null;
  return q<EnquiryRow>(
    `SELECT id, created_at, name, email, company, website, service, message, status FROM enquiries
     WHERE ($1::text IS NULL OR status = $1) ORDER BY created_at DESC LIMIT 200`,
    [filter],
  );
}

export async function setEnquiryStatus(id: string, status: EnquiryStatus): Promise<void> {
  await q(`UPDATE enquiries SET status = $2 WHERE id = $1`, [id, status]);
}
