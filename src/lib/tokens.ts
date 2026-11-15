import { createHash, randomBytes } from "node:crypto";
import { q, q1 } from "./db";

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

export async function revokeTokens(investigationId: string): Promise<void> {
  await q(`UPDATE access_tokens SET revoked_at = now() WHERE investigation_id = $1 AND revoked_at IS NULL`, [investigationId]);
}
