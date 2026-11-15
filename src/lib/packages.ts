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

export const PACKAGES: Record<PackageId, PackageDef> = {
  spot: {
    id: "spot",
    name: "AI Spot Report",
    priceUsd: 149,
    blurb: "One business, the full competitive picture.",
    bestFor: "Founders and in-house marketers",
    limits: { questions: 15, competitors: 5, competitorPages: 5, rechecks: 0, recheckWindowDays: 0, preparedBy: false },
    includes: [
      "15 buyer-intent questions asked on every connected AI platform",
      "Up to 5 competitors tracked and compared",
      "Every AI answer and cited source, stored as evidence",
      "Citation source analysis and content gaps",
      "Ranked opportunities with transparent scoring",
      "7-day and 30-day execution plans",
      "PDF export",
    ],
  },
  agency: {
    id: "agency",
    name: "Agency Takeover Pack",
    priceUsd: 499,
    blurb: "Deeper research you can hand straight to a client.",
    bestFor: "Marketing and AI automation agencies",
    limits: { questions: 35, competitors: 10, competitorPages: 10, rechecks: 1, recheckWindowDays: 90, preparedBy: true },
    includes: [
      "Everything in AI Spot Report",
      "35 buyer-intent questions per platform",
      "Up to 10 competitors tracked and compared",
      "Teardown of up to 10 competitor pages",
      "Client-ready PDF with “Prepared by” your agency name",
      "1 re-check run within 90 days to measure progress",
    ],
  },
  growth: {
    id: "growth",
    name: "Growth Intelligence Pack",
    priceUsd: 999,
    blurb: "The widest coverage, re-measured as you grow.",
    bestFor: "SaaS, e-commerce and B2B teams investing in AI visibility",
    limits: { questions: 60, competitors: 15, competitorPages: 20, rechecks: 3, recheckWindowDays: 365, preparedBy: true },
    includes: [
      "Everything in Agency Takeover Pack",
      "60 buyer-intent questions per platform",
      "Up to 15 competitors tracked and compared",
      "Teardown of up to 20 competitor pages",
      "3 re-check runs within 12 months",
    ],
  },
};

export const PACKAGE_LIST = [PACKAGES.spot, PACKAGES.agency, PACKAGES.growth];

export const PREVIEW_LIMITS = { questions: 4, competitors: 5, competitorPages: 0 };

export function isPackageId(v: unknown): v is PackageId {
  return v === "spot" || v === "agency" || v === "growth";
}
