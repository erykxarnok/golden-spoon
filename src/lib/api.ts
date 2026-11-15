import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifyAdminSession } from "./admin-auth";
import { logError } from "./log";

export function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export function errorJson(message: string, status: number, extra: Record<string, unknown> = {}) {
  return json({ error: message, ...extra }, status);
}

/** Wraps a route handler: unexpected errors are logged and returned as a generic 500. */
export function route<A extends unknown[]>(scope: string, fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (e) {
      await logError(scope, e);
      return errorJson("Something went wrong on our side. Please try again.", 500);
    }
  };
}

/** Second, independent admin check inside handlers and pages (middleware is the first). */
export async function isAdmin(): Promise<boolean> {
  return verifyAdminSession((await cookies()).get(ADMIN_COOKIE)?.value);
}

/** Same-origin check for state-changing requests from browsers (CSRF defence). */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser clients; cookies are SameSite=Strict for admin
  try {
    return new URL(origin).host === new URL(req.url).host || origin === process.env.APP_URL;
  } catch {
    return false;
  }
}
