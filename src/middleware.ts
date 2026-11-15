import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, ipAllowed, verifyAdminSession } from "./lib/admin-auth";

// Admin is never linked publicly. Unauthenticated requests get a plain 404, except the login page.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const ip = process.env.TRUST_PROXY === "true" || process.env.VERCEL === "1" ? (req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "") : "direct";
  const notFound = () => new NextResponse("Not found", { status: 404 });

  if (!ipAllowed(ip)) return notFound();
  if (pathname === "/admin/login" || pathname === "/api/admin/login") {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }
  if (!(await verifyAdminSession(req.cookies.get(ADMIN_COOKIE)?.value))) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return notFound();
  }
  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
