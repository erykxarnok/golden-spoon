import { after } from "next/server";
import { errorJson, json, route, sameOrigin } from "@/lib/api";
import { createEnquiry, notifyEnquiry } from "@/lib/enquiries";
import { clientIp, hashIp, rateLimit } from "@/lib/rate-limit";
import { enquirySchema, fieldErrors } from "@/lib/validation";

// Service enquiries from /services. Stored for the team to answer from /admin/enquiries.
export const POST = route("api.enquiries.create", async (req: Request) => {
  if (!sameOrigin(req)) return errorJson("Cross-origin request blocked.", 403);
  const ipHash = hashIp(clientIp(req.headers));
  if (!(await rateLimit(`enq:ip:${ipHash}`, 5, 3600))) return errorJson("You have sent several enquiries recently. Please try again in an hour.", 429);
  if (!(await rateLimit("enq:global", 200, 3600))) return errorJson("We are receiving unusually many requests. Please try again shortly.", 429);
  const body = await req.json().catch(() => null);
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) return errorJson("Please fix the highlighted fields.", 400, { fields: fieldErrors(parsed.error) });
  if (parsed.data.ref_code) return json({ ok: true }, 202); // honeypot: pretend success, store nothing
  await createEnquiry(parsed.data, ipHash);
  after(() => notifyEnquiry(parsed.data));
  return json({ ok: true }, 201);
});
