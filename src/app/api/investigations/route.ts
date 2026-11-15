import { errorJson, json, route, sameOrigin } from "@/lib/api";
import { createInvestigation } from "@/lib/investigations";
import { clientIp, hashIp, rateLimit } from "@/lib/rate-limit";
import { fieldErrors, investigationSchema } from "@/lib/validation";

export const POST = route("api.investigations.create", async (req: Request) => {
  if (!sameOrigin(req)) return errorJson("Cross-origin request blocked.", 403);
  const ip = clientIp(req.headers);
  const ipHash = hashIp(ip);
  if (!(await rateLimit(`inv:ip:${ipHash}`, 5, 3600))) return errorJson("You have started several investigations recently. Please try again in an hour.", 429);
  if (!(await rateLimit("inv:global", 300, 3600))) return errorJson("We are receiving unusually many requests. Please try again shortly.", 429);

  const body = await req.json().catch(() => null);
  const parsed = investigationSchema.safeParse(body);
  if (!parsed.success) return errorJson("Please fix the highlighted fields.", 400, { fields: fieldErrors(parsed.error) });
  if (parsed.data.company_fax) return json({ token: null }, 202); // honeypot hit: pretend success, do nothing

  const token = await createInvestigation(parsed.data, ipHash);
  return json({ token }, 201);
});
