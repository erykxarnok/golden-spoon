import { createHash, randomBytes } from "node:crypto";
import { q, q1, tx } from "./db";

export const TOKEN_TTL_DAYS = 180;

export function newToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): Buffer {
  return createHash("sha256").update(token).digest();
}

const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

/** Issues a fresh access link for an investigation. Returns the raw token (shown once). */
export async function issueToken(investigationId: string, db: { query: (s: string, p: unknown[]) => Promise<unknown> } | null = null): Promise<string> {
  const token = newToken();
  const sql = `INSERT INTO access_tokens (token_hash, investigation_id, expires_at) VALUES ($1, $2, now() + ($3 || ' days')::interval)`;
  const params = [hashToken(token), investigationId, String(TOKEN_TTL_DAYS)];
  if (db) await db.query(sql, params);
  else await q(sql, params);
  return token;
}

/** Resolves a token to its investigation id, or null if unknown, expired or revoked. */
export async function resolveToken(token: string): Promise<string | null> {
  if (!TOKEN_RE.test(token)) return null;
  const row = await q1<{ investigation_id: string }>(
    `SELECT investigation_id FROM access_tokens WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > now()`,
    [hashToken(token)],
  );
  return row?.investigation_id ?? null;
}

/**
 * How long links of a paid investigation stay valid after payment: the re-check window plus 30 days
 * to read the last report, and never less than the standard 180 days.
 */
export function paidAccessDays(recheckWindowDays: number): number {
  return Math.max(TOKEN_TTL_DAYS, recheckWindowDays + 30);
}

/**
 * Replaces every active link with one new link that keeps the latest expiry (so paid entitlements
 * survive). Used when a customer suspects their link was shared. Returns the new raw token.
 */
export async function rotateToken(investigationId: string): Promise<string | null> {
  const token = newToken();
  const ok = await tx(async (c) => {
    const { rows } = await c.query<{ exp: Date | null }>(
      `UPDATE access_tokens SET revoked_at = now() WHERE investigation_id = $1 AND revoked_at IS NULL AND expires_at > now() RETURNING expires_at AS exp`,
      [investigationId],
    );
    const exp = rows.reduce<Date | null>((m, r) => (r.exp && (!m || r.exp > m) ? r.exp : m), null);
    if (!exp) return false;
    await c.query(`INSERT INTO access_tokens (token_hash, investigation_id, expires_at) VALUES ($1, $2, $3)`, [hashToken(token), investigationId, exp]);
    return true;
  });
  return ok ? token : null;
}

export async function revokeTokens(investigationId: string): Promise<void> {
  await q(`UPDATE access_tokens SET revoked_at = now() WHERE investigation_id = $1 AND revoked_at IS NULL`, [investigationId]);
}
