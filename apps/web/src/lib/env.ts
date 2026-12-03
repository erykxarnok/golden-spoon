// Central, server-only configuration. Never import this from client components.
function str(name: string, fallback = ""): string {
  return (process.env[name] ?? fallback).trim();
}
function bool(name: string): boolean {
  return ["1", "true", "yes"].includes(str(name).toLowerCase());
}

export const env = {
  databaseUrl: str("DATABASE_URL"),
  appUrl: str("APP_URL", "http://localhost:3000").replace(/\/$/, ""),
  tokenSecret: str("TOKEN_SECRET"),

  openaiKey: str("OPENAI_API_KEY"),
  openaiModel: str("OPENAI_MODEL", "gpt-5"),
  geminiKey: str("GEMINI_API_KEY"),
  geminiModel: str("GEMINI_MODEL", "gemini-2.5-flash"),
  perplexityKey: str("PERPLEXITY_API_KEY"),
  perplexityModel: str("PERPLEXITY_MODEL", "sonar"),
  anthropicKey: str("ANTHROPIC_API_KEY"),
  claudeModel: str("CLAUDE_MODEL", "claude-opus-5-5"),
  // Synthetic research data for local development. Every artefact is stamped "simulated".
  simulatedResearch: bool("SIMULATED_RESEARCH"),

  // "test" = clearly labelled test payments only; anything else = real providers (card and/or crypto).
  paymentProvider: (str("PAYMENT_PROVIDER", "test") === "test" ? "test" : "live") as "live" | "test",
  stripeKey: str("STRIPE_SECRET_KEY"),
  stripeWebhookSecret: str("STRIPE_WEBHOOK_SECRET"),
  nowpaymentsKey: str("NOWPAYMENTS_API_KEY"),
  nowpaymentsIpnSecret: str("NOWPAYMENTS_IPN_SECRET"),
  nowpaymentsSandbox: bool("NOWPAYMENTS_SANDBOX"),
  payCurrency: str("PAY_CURRENCY", "usdc"),

  adminPassword: str("ADMIN_PASSWORD"),
  adminAllowedIps: str("ADMIN_ALLOWED_IPS").split(",").map((s) => s.trim()).filter(Boolean),

  runWorkerInProcess: bool("RUN_WORKER_IN_PROCESS"),
  trustProxy: bool("TRUST_PROXY") || process.env.VERCEL === "1",
};

export function requireTokenSecret(): string {
  if (env.tokenSecret.length < 32) throw new Error("TOKEN_SECRET must be set (32+ characters).");
  return env.tokenSecret;
}
