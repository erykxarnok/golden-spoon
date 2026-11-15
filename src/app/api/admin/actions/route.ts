import { NextResponse, after } from "next/server";
import { processInBackground } from "@/lib/runner";
import { z } from "zod";
import { errorJson, isAdmin, route, sameOrigin } from "@/lib/api";
import { q, tx } from "@/lib/db";
import { enqueue } from "@/lib/jobs";
import { env } from "@/lib/env";
import { issueToken, revokeTokens } from "@/lib/tokens";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("regenerate"), investigationId: z.uuid() }),
  z.object({ action: z.literal("rerun"), investigationId: z.uuid() }),
  z.object({ action: z.literal("reissue_link"), investigationId: z.uuid() }),
  z.object({ action: z.literal("revoke_link"), investigationId: z.uuid() }),
  z.object({ action: z.literal("refund_status"), orderId: z.uuid(), refundStatus: z.enum(["none", "requested", "processing", "refunded", "denied"]), note: z.string().max(500).optional() }),
]);

export const maxDuration = 300;

// Admin-only mutations. Form posts; responds with a redirect back to the referring admin page.
export const POST = route("api.admin.actions", async (req: Request) => {
  if (!(await isAdmin())) return errorJson("Not found", 404);
  if (!sameOrigin(req)) return errorJson("Cross-origin request blocked.", 403);
  const form = Object.fromEntries((await req.formData()).entries());
  const parsed = schema.safeParse(form);
  if (!parsed.success) return errorJson("Invalid action.", 400);
  const a = parsed.data;
  after(processInBackground);
  const back = (params: Record<string, string> = {}) => {
    const target = new URL(String(form.back ?? "/admin").startsWith("/admin") ? String(form.back ?? "/admin") : "/admin", req.url);
    for (const [k, v] of Object.entries(params)) target.searchParams.set(k, v);
    return NextResponse.redirect(target, 303);
  };

  switch (a.action) {
    case "regenerate":
      await enqueue(a.investigationId, "regenerate");
      return back({ msg: "Regeneration queued (uses stored evidence, no new API calls)." });
    case "rerun": {
      const rows = await q<{ package: string | null }>(`SELECT package FROM investigations WHERE id = $1`, [a.investigationId]);
      await enqueue(a.investigationId, rows[0]?.package ? "full" : "preview");
      await q(`UPDATE investigations SET status = CASE WHEN package IS NULL THEN 'queued' ELSE status END, error = NULL WHERE id = $1`, [a.investigationId]);
      return back({ msg: "Full research re-run queued (makes new API calls)." });
    }
    case "reissue_link": {
      await revokeTokens(a.investigationId);
      const token = await issueToken(a.investigationId);
      return back({ link: `${env.appUrl}/i/${token}`, msg: "Old links revoked. Send the new link to the customer; it is shown only once." });
    }
    case "revoke_link":
      await revokeTokens(a.investigationId);
      return back({ msg: "All links for this investigation are revoked." });
    case "refund_status":
      await tx(async (c) => {
        const { rows } = await c.query<{ investigation_id: string }>(
          `UPDATE orders SET refund_status = $2, admin_note = COALESCE($3, admin_note), status = CASE WHEN $2 = 'refunded' THEN 'refunded' ELSE status END, updated_at = now() WHERE id = $1 RETURNING investigation_id`,
          [a.orderId, a.refundStatus, a.note || null],
        );
        if (a.refundStatus === "refunded" && rows[0]) {
          await c.query(
            `UPDATE investigations SET package = NULL WHERE id = $1 AND NOT EXISTS (SELECT 1 FROM orders WHERE investigation_id = $1 AND status = 'paid')`,
            [rows[0].investigation_id],
          );
        }
      });
      return back({ msg: `Refund status set to ${a.refundStatus}.` });
  }
});
