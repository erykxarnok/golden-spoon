import { errorJson, route } from "@/lib/api";
import { getFullReport } from "@/lib/investigations";
import { renderReportPdf } from "@/lib/pdf";
import { clientIp, hashIp, rateLimit } from "@/lib/rate-limit";
import { resolveToken } from "@/lib/tokens";

export const runtime = "nodejs";

export const GET = route("api.i.pdf", async (req: Request, ctx: { params: Promise<{ token: string }> }) => {
  if (!(await rateLimit(`pdf:${hashIp(clientIp(req.headers))}`, 30, 3600))) return errorJson("Too many downloads. Please try again later.", 429);
  const { token } = await ctx.params;
  const id = await resolveToken(token);
  if (!id) return errorJson("This link is invalid, expired or revoked.", 404);
  const full = await getFullReport(id);
  if (!full) return errorJson("The full report is not unlocked yet.", 403);
  const pdf = await renderReportPdf(full.report, { testPayment: full.testPayment });
  const name = `FiftyWorlds-${full.report.business.name.replace(/[^a-z0-9]+/gi, "-").slice(0, 40)}.pdf`;
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
});
