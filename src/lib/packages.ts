// Pricing and package limits. Safe to import in client code (no secrets).
export type PackageId = "spot" | "agency" | "growth";

export interface PackageDef {
  id: PackageId;
  name: string;
  priceUsd: number;
  blurb: string;
  bestFor: string;
  limits: {
    questions: number;
    competitors: number;
    competitorPages: number;
    rechecks: number;
    recheckWindowDays: number;
    preparedBy: boolean;
  };
  includes: string[];
}

// Ladder set from the founder pack (founder/pricing.md, founder/cfo.md): $149 is at competitor parity
// and inside the panel's acceptable range; the panel rejected $499+/$999 one-offs, so the upper rungs
// moved down and gained re-checks, which answer "a one-off report goes stale" and produce
// before/after proof. A re-check costs a few dollars in API calls.
export const PACKAGES: Record<PackageId, PackageDef> = {
  spot: {
    id: "spot",
    name: "AI Spot Report",
    priceUsd: 149,
    blurb: "One business, the full competitive picture, plus a check that it's working.",
    bestFor: "Founders and in-house marketers",
    limits: { questions: 15, competitors: 5, competitorPages: 5, rechecks: 1, recheckWindowDays: 60, preparedBy: false },
    includes: [
      "15 buyer questions asked on every connected AI platform",
      "Up to 5 competitors tracked and compared",
      "Every AI answer and cited source, stored as evidence",
      "Citation source analysis and content gaps",
      "Ranked opportunities and 7-day and 30-day plans",
      "1 re-check within 60 days, showing what changed",
      "PDF export",
    ],
  },
  agency: {
    id: "agency",
    name: "Agency Takeover Pack",
    priceUsd: 299,
    blurb: "Client-ready research you can resell, with proof of progress.",
    bestFor: "Marketing and AI automation agencies",
    limits: { questions: 35, competitors: 10, competitorPages: 10, rechecks: 2, recheckWindowDays: 120, preparedBy: true },
    includes: [
      "Everything in AI Spot Report",
      "35 buyer questions per platform",
      "Up to 10 competitors tracked and compared",
      "Teardown of up to 10 competitor pages",
      "Client-ready PDF with “Prepared by” your agency name",
      "2 re-checks within 120 days, with before/after comparison",
    ],
  },
  growth: {
    id: "growth",
    name: "Growth Intelligence Pack",
    priceUsd: 499,
    blurb: "The widest coverage, re-measured every quarter.",
    bestFor: "SaaS, e-commerce and B2B teams investing in AI visibility",
    limits: { questions: 60, competitors: 15, competitorPages: 20, rechecks: 4, recheckWindowDays: 365, preparedBy: true },
    includes: [
      "Everything in Agency Takeover Pack",
      "60 buyer questions per platform",
      "Up to 15 competitors tracked and compared",
      "Teardown of up to 20 competitor pages",
      "4 re-checks within 12 months (one per quarter)",
    ],
  },
};

/** One extra re-check for an unlocked report, valid for a year after purchase. */
export const RECHECK_ADDON = { id: "recheck" as const, name: "Extra re-check", priceUsd: 49, validDays: 365 };
export type OrderPackage = PackageId | "recheck";

export const PACKAGE_LIST = [PACKAGES.spot, PACKAGES.agency, PACKAGES.growth];

export const PREVIEW_LIMITS = { questions: 4, competitors: 5, competitorPages: 0 };

export function isPackageId(v: unknown): v is PackageId {
  return v === "spot" || v === "agency" || v === "growth";
}

/** Display name for anything that can be ordered (a report package or the re-check add-on). */
export function orderPackageName(p: OrderPackage): string {
  return p === "recheck" ? RECHECK_ADDON.name : PACKAGES[p].name;
}
