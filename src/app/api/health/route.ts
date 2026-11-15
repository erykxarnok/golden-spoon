import { json } from "@/lib/api";
import { q1 } from "@/lib/db";

export async function GET() {
  try {
    await q1("SELECT 1");
    return json({ ok: true });
  } catch {
    return json({ ok: false }, 503);
  }
}
