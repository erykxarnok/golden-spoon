import { q } from "./db";

/** Logs to stdout and to the error_log table (visible in admin). Never throws. */
export async function logError(scope: string, err: unknown, context: Record<string, unknown> = {}): Promise<void> {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[${scope}]`, message, context);
  try {
    await q("INSERT INTO error_log (scope, message, context) VALUES ($1, $2, $3)", [scope, message.slice(0, 4000), context]);
  } catch {
    /* database unavailable: stdout is the fallback */
  }
}
