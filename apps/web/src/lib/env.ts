// Central, server-only configuration. Never import this from client components.
function str(name: string, fallback = ""): string {
  return (process.env[name] ?? fallback).trim();
}
function bool(name: string): boolean {
  return ["1", "true", "yes"].includes(str(name).toLowerCase());
}
function num(name: string, fallback: number): number {
  const v = Number(str(name));
  return str(name) !== "" && Number.isFinite(v) && v >= 0 ? v : fallback;
}
function list(name: string, fallback: string): string[] {
  return str(name, fallback).split(",").map((s) => s.trim()).filter(Boolean);
}

export const env = {
  databaseUrl: str("DATABASE_URL"),
  appUrl: str("APP_URL", "http://localhost:3000").replace(/\/$/, ""),
  tokenSecret: str("TOKEN_SECRET"),

  // V1 measures one AI platform: Google Gemini, through the Gemini API (see docs/architecture/0008-gemini-only-v1.md).
  geminiKey: str("GEMINI_API_KEY"),
  /** Preferred model. Used when the API reports it available. */
  geminiModel: str("GEMINI_MODEL", "gemini-3.1-flash-lite"),
  /** Tried in order when the preferred model is not available to this API key (HTTP 404). */
  geminiFallbackModels: list("GEMINI_FALLBACK_MODELS", "gemini-flash-lite-latest"),
  /** "minimal" is the API default for Flash-Lite and the cheapest level. */
  geminiThinkingLevel: str("GEMINI_THINKING_LEVEL", "minimal"),
  /** Prices in USD per 1M tokens, used for cost estimates and budget caps (Gemini 3.1 Flash-Lite list price). */
  geminiInputUsdPerM: num("GEMINI_INPUT_USD_PER_M", 0.25),
  geminiOutputUsdPerM: num("GEMINI_OUTPUT_USD_PER_M", 1.5),
  /** Hard spend caps for all Gemini calls. 0 disables a cap (not recommended). */
  geminiDailyBudgetUsd: num("GEMINI_DAILY_BUDGET_USD", 5),
  geminiMonthlyBudgetUsd: num("GEMINI_MONTHLY_BUDGET_USD", 50),
  /** Free checks may only start while today's spend is below this share of the daily cap (rest is kept for paid reports). */
  freeCheckBudgetShare: Math.min(1, num("FREE_CHECK_BUDGET_SHARE", 0.6)),

  // Synthetic research data for local development and automated tests. Every artefact is stamped
  // "simulated". Never available on a Vercel production deployment, whatever the variable says.
  simulatedResearch: bool("SIMULATED_RESEARCH") && process.env.VERCEL_ENV !== "production",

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
