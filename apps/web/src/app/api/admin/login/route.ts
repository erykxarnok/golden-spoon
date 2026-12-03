import { NextResponse } from "next/server";
import { errorJson, route, sameOrigin } from "@/lib/api";
import { ADMIN_COOKIE, adminConfigured, checkAdminPassword, createAdminSession } from "@/lib/admin-auth";
import { clientIp, hashIp, rateLimit } from "@/lib/rate-limit";
import { logError } from "@/lib/log";

export const POST = route("api.admin.login", async (req: Request) => {
  if (!sameOrigin(req)) return errorJson("Cross-origin request blocked.", 403);
  if (!adminConfigured()) return errorJson("Admin is not configured (ADMIN_PASSWORD, TOKEN_SECRET).", 503);
  const ipHash = hashIp(clientIp(req.headers));
  if (!(await rateLimit(`admin-login:${ipHash}`, 5, 900)) || !(await rateLimit("admin-login:global", 50, 3600)))
    return errorJson("Too many attempts. Try again later.", 429);
  const form = await req.formData().catch(() => null);
  const password = String(form?.get("password") ?? "");
  if (!(await checkAdminPassword(password))) {
    await logError("admin.login", "Failed admin login", { ipHash });
    return NextResponse.redirect(new URL("/admin/login?error=1", req.url), 303);
  }
  const s = await createAdminSession();
  const res = NextResponse.redirect(new URL("/admin", req.url), 303);
  res.cookies.set(ADMIN_COOKIE, s.value, { httpOnly: true, secure: process.env.NODE_ENV === "production" && !process.env.APP_URL?.startsWith("http://"), sameSite: "strict", path: "/", maxAge: s.maxAge });
  return res;
});
