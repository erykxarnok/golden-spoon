// Admin session cookies, signed with HMAC-SHA256 via Web Crypto (works in middleware and Node).
export const ADMIN_COOKIE = "sms_admin";
export const ADMIN_SESSION_HOURS = 12;

function secret(): string {
  const pw = process.env.ADMIN_PASSWORD ?? "";
  const ts = process.env.TOKEN_SECRET ?? "";
  if (pw.length < 12 || ts.length < 32) return "";
  return `${ts}:${pw}`; // changing the password invalidates every session
}

async function hmac(data: string, key: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(data));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function constantEq(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function adminConfigured(): boolean {
  return secret() !== "";
}

export async function createAdminSession(): Promise<{ value: string; maxAge: number }> {
  const exp = Date.now() + ADMIN_SESSION_HOURS * 3600_000;
  return { value: `${exp}.${await hmac(`admin:${exp}`, secret())}`, maxAge: ADMIN_SESSION_HOURS * 3600 };
}

export async function verifyAdminSession(cookie: string | undefined): Promise<boolean> {
  const key = secret();
  if (!key || !cookie) return false;
  const [expStr, sig] = cookie.split(".");
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now() || !sig) return false;
  return constantEq(sig, await hmac(`admin:${exp}`, key));
}

export async function checkAdminPassword(input: string): Promise<boolean> {
  const pw = process.env.ADMIN_PASSWORD ?? "";
  if (!adminConfigured()) return false;
  // Compare HMACs so timing does not depend on the password contents.
  return constantEq(await hmac(input, "pw-check"), await hmac(pw, "pw-check"));
}

export function ipAllowed(ip: string): boolean {
  const list = (process.env.ADMIN_ALLOWED_IPS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return list.length === 0 || list.includes(ip);
}
