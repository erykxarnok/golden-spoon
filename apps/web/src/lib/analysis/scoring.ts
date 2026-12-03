// Transparent, configurable opportunity scoring. The configuration is displayed on /methodology.
// The score is a relative priority index, NOT a probability of winning an AI recommendation.

export type SourceType =
  | "customer"
  | "competitor"
  | "review_site"
  | "community"
  | "directory"
  | "video"
  | "social"
  | "reference"
  | "editorial";

export const SCORING_CONFIG = {
  version: "1.0",
  weights: {
    competitorVisibility: 0.35,
    sourceAccessibility: 0.25,
    intent: 0.2,
    contentGap: 0.2,
  },
  /** How realistic it is for the customer to earn a presence on this kind of source (0..1). */
  accessibility: {
    customer: 1.0,
    review_site: 0.9,
    directory: 0.85,
    community: 0.8,
    video: 0.7,
    social: 0.7,
    editorial: 0.6,
    reference: 0.3,
    competitor: 0.05,
  } satisfies Record<SourceType, number>,
  /** Used when an answer names no websites, so accessibility cannot be measured. */
  unknownAccessibility: 0.5,
  /** Used when the customer's site could not be fetched, so the content gap cannot be measured. */
  unknownContentGap: 0.5,
};

export interface ScoreFactors {
  competitorVisibility: number;
  sourceAccessibility: number;
  intent: number;
  contentGap: number;
}

export function opportunityScore(f: ScoreFactors, cfg = SCORING_CONFIG): number {
  const w = cfg.weights;
  const total = w.competitorVisibility + w.sourceAccessibility + w.intent + w.contentGap;
  const clamp = (n: number) => Math.min(1, Math.max(0, Number.isFinite(n) ? n : 0));
  const raw =
    w.competitorVisibility * clamp(f.competitorVisibility) +
    w.sourceAccessibility * clamp(f.sourceAccessibility) +
    w.intent * clamp(f.intent) +
    w.contentGap * clamp(f.contentGap);
  return Math.round((100 * raw) / total);
}

const REVIEW = /(^|\.)(g2\.com|capterra\.com|trustpilot\.com|getapp\.com|softwareadvice\.com|trustradius\.com|clutch\.co|goodfirms\.co|producthunt\.com|sitejabber\.com|yelp\.com|gartner\.com|saasworthy\.com|sourceforge\.net)$/;
const COMMUNITY = /(^|\.)(reddit\.com|quora\.com|stackexchange\.com|stackoverflow\.com|news\.ycombinator\.com|indiehackers\.com|community\.[a-z.]+|discord\.com)$/;
const VIDEO = /(^|\.)(youtube\.com|youtu\.be|vimeo\.com|tiktok\.com)$/;
const SOCIAL = /(^|\.)(linkedin\.com|x\.com|twitter\.com|facebook\.com|instagram\.com|medium\.com|substack\.com)$/;
const REFERENCE = /(^|\.)(wikipedia\.org|britannica\.com)$/;
const DIRECTORY = /(^|\.)(crunchbase\.com|yellowpages\.[a-z.]+|bbb\.org|alternativeto\.net|saasgenius\.com|upwork\.com|fiverr\.com|amazon\.[a-z.]+|etsy\.com|shopify\.com\/apps|apps\.shopify\.com|marketplace\.[a-z.]+)$/;

export function domainOf(url: string, title?: string): { domain: string; viaRedirect: boolean } {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
    // Gemini grounding returns redirect URLs; the title carries the source domain.
    if (host.endsWith("vertexaisearch.cloud.google.com") && title && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(title.trim())) {
      return { domain: title.trim().toLowerCase().replace(/^www\./, ""), viaRedirect: true };
    }
    return { domain: host, viaRedirect: false };
  } catch {
    return { domain: "unknown", viaRedirect: false };
  }
}

export function classifyDomain(domain: string, customerHost: string, competitorKeys: { name: string; key: string }[]): { type: SourceType; competitor?: string } {
  const root = domain.toLowerCase();
  if (customerHost && (root === customerHost || root.endsWith(`.${customerHost}`))) return { type: "customer" };
  const label = root.split(".").slice(-2, -1)[0] ?? root; // "hubspot" in blog.hubspot.com
  const owner = competitorKeys.find((c) => c.key.length >= 4 && (label === c.key || label.replace(/-/g, "") === c.key || (c.key.startsWith(label) && label.length >= 5)));
  if (owner) return { type: "competitor", competitor: owner.name };
  if (REVIEW.test(root)) return { type: "review_site" };
  if (COMMUNITY.test(root)) return { type: "community" };
  if (VIDEO.test(root)) return { type: "video" };
  if (SOCIAL.test(root)) return { type: "social" };
  if (REFERENCE.test(root)) return { type: "reference" };
  if (DIRECTORY.test(root)) return { type: "directory" };
  return { type: "editorial" };
}

export const SOURCE_TYPE_LABELS: Record<SourceType, string> = {
  customer: "Your website",
  competitor: "Competitor-owned",
  review_site: "Review platform",
  community: "Community / forum",
  directory: "Directory / marketplace",
  video: "Video",
  social: "Social / publishing",
  reference: "Reference",
  editorial: "Editorial / blog",
};
