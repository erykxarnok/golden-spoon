import { createHash } from "node:crypto";
import { q1 } from "./db";

/**
 * Fixed-window rate limit stored in Postgres, so it holds across every app instance.
 * Returns true when the request is allowed.
 */
export async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const row = await q1<{ count: number }>(
    `INSERT INTO rate_limits (key, window_start, count)
     VALUES ($1, to_timestamp(floor(extract(epoch FROM now()) / $2) * $2), 1)
     ON CONFLICT (key, window_start) DO UPDATE SET count = rate_limits.count + 1
     RETURNING count`,
    [key, windowSeconds],
  );
  return (row?.count ?? 0) <= limit;
}

/** True behind a proxy that sets X-Forwarded-For itself (TRUST_PROXY=true, or Vercel, which overwrites it). */
export function trustProxy(): boolean {
  return process.env.TRUST_PROXY === "true" || process.env.VERCEL === "1";
}

/** Client IP for rate limiting. Only trusts X-Forwarded-For behind a known proxy. */
export function clientIp(headers: Headers): string {
  if (trustProxy()) {
    const fwd = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (fwd) return fwd;
    const real = headers.get("x-real-ip");
    if (real) return real;
  }
  return "direct";
}

export function hashIp(ip: string): string {
  return createHash("sha256").update(`${process.env.TOKEN_SECRET ?? ""}:${ip}`).digest("hex").slice(0, 32);
}
