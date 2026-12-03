// Business details used by the legal pages, footer and receipts. Set them as environment variables;
// anything missing is shown as a visible [PLACEHOLDER] and listed in /admin, and real-money checkout
// stays closed (LEGAL_DOCS_APPROVED) until a lawyer has reviewed the completed documents.
const v = (k: string) => (process.env[k] ?? "").trim() || null;

export const COMPANY_FIELDS = {
  legalName: { env: "LEGAL_ENTITY_NAME", label: "LEGAL ENTITY NAME" },
  address: { env: "LEGAL_ADDRESS", label: "REGISTERED ADDRESS" },
  supportEmail: { env: "SUPPORT_EMAIL", label: "SUPPORT EMAIL" },
  privacyEmail: { env: "PRIVACY_EMAIL", label: "PRIVACY CONTACT EMAIL" },
  jurisdiction: { env: "LEGAL_JURISDICTION", label: "JURISDICTION" },
  venue: { env: "LEGAL_VENUE", label: "VENUE FOR DISPUTES" },
  updated: { env: "LEGAL_UPDATED_DATE", label: "DATE" },
  legalBasis: { env: "LEGAL_BASIS_TEXT", label: "LEGAL BASIS FOR PROCESSING" },
  retention: { env: "DATA_RETENTION_PERIOD", label: "RETENTION PERIOD" },
  paymentRetention: { env: "PAYMENT_RECORDS_RETENTION", label: "PERIOD REQUIRED BY ACCOUNTING LAW" },
  rights: { env: "LEGAL_RIGHTS_TEXT", label: "SUPERVISORY AUTHORITY / JURISDICTION-SPECIFIC RIGHTS" },
  transfers: { env: "LEGAL_TRANSFERS_TEXT", label: "TRANSFER MECHANISMS FOR DATA SENT ABROAD" },
  liabilityCarveOuts: { env: "LEGAL_CONSUMER_CARVEOUTS_TEXT", label: "JURISDICTION-SPECIFIC CONSUMER-LAW CARVE-OUTS" },
  withdrawalRights: { env: "LEGAL_WITHDRAWAL_TEXT", label: "STATUTORY WITHDRAWAL RIGHTS FOR DIGITAL SERVICES" },
  refundDeliveryWindow: { env: "REFUND_DELIVERY_WINDOW", label: "DELIVERY WINDOW, e.g. 72 hours" },
  refundRequestWindow: { env: "REFUND_REQUEST_WINDOW", label: "REQUEST WINDOW, e.g. 30 days" },
  refundReplyTime: { env: "REFUND_REPLY_TIME", label: "REPLY TIME, e.g. 5 business days" },
  cryptoRefundRate: { env: "CRYPTO_REFUND_RATE", label: "THE ORIGINAL RATE / THE RATE ON THE REFUND DATE" },
} as const;

export type CompanyField = keyof typeof COMPANY_FIELDS;

export function company(field: CompanyField): string | null {
  return v(COMPANY_FIELDS[field].env);
}

export function missingCompanyFields(): string[] {
  return (Object.keys(COMPANY_FIELDS) as CompanyField[]).filter((f) => !company(f)).map((f) => COMPANY_FIELDS[f].env);
}

/** Payment processors actually configured, for the legal pages (never guessed). */
export function paymentProcessors(): string | null {
  const list: string[] = [];
  if (v("STRIPE_SECRET_KEY")) list.push("Stripe (card payments)");
  if (v("NOWPAYMENTS_API_KEY")) list.push("NOWPayments (crypto payments)");
  return list.length ? list.join(" and ") : null;
}

/** Hosting and database providers as configured or detected; null when unknown. */
export function hostingProviders(): string | null {
  const configured = v("HOSTING_PROVIDERS_TEXT");
  if (configured) return configured;
  return process.env.VERCEL === "1" ? "Vercel (hosting) and our database provider" : null;
}
