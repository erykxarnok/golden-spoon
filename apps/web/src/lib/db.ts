import { Pool, type PoolClient, type PoolConfig, type QueryResultRow } from "pg";

// Works in Next.js (server) and in the standalone worker/migration scripts.
const globalForPool = globalThis as unknown as { __smsPool?: Pool };

/**
 * Connection settings. If DATABASE_CA_CERT holds a PEM certificate, the server must present a certificate signed
 * by it (Supabase's pooler is signed by Supabase's own CA, not a public one). node-postgres lets an `sslmode` in the
 * URL override the `ssl` option, so it is removed when a CA is given. Literal "\n" sequences are accepted so the
 * certificate can be stored as a one-line environment variable.
 */
export function connectionConfig(connectionString: string, caCert = process.env.DATABASE_CA_CERT): PoolConfig {
  const ca = caCert?.replace(/\\n/g, "\n").trim();
  if (!ca) return { connectionString };
  const url = new URL(connectionString);
  url.searchParams.delete("sslmode");
  return { connectionString: url.toString(), ssl: { ca, rejectUnauthorized: true } };
}

export function pool(): Pool {
  if (!globalForPool.__smsPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not set.");
    globalForPool.__smsPool = new Pool({ ...connectionConfig(connectionString), max: Number(process.env.DB_POOL_MAX ?? (process.env.VERCEL ? 3 : 10)), idleTimeoutMillis: 10_000 });
  }
  return globalForPool.__smsPool;
}

export async function q<T extends QueryResultRow = QueryResultRow>(sql: string, params: unknown[] = []): Promise<T[]> {
  const res = await pool().query<T>(sql, params);
  return res.rows;
}

export async function q1<T extends QueryResultRow = QueryResultRow>(sql: string, params: unknown[] = []): Promise<T | null> {
  const rows = await q<T>(sql, params);
  return rows[0] ?? null;
}

export async function tx<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const out = await fn(client);
    await client.query("COMMIT");
    return out;
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}
