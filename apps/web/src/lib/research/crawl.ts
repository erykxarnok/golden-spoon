// Reads a small number of public pages from a website, only where its robots.txt allows us to.
import { fetchPage, fetchText, type PageData } from "./fetch-site";
import { allowedBy, policyFromResponse, type RobotsPolicy } from "./robots";

export interface CrawlOutcome {
  pages: PageData[];
  /** Pages we chose not to fetch, with the reason (robots.txt). */
  skipped: { url: string; reason: string }[];
  /** Pages we tried to fetch and could not. */
  failed: { url: string; error: string }[];
  /** Set when the start page itself could not be read. */
  error?: string;
}

const DEFAULT_DELAY_MS = 500;
const MAX_DELAY_MS = 5_000;

/** robots.txt per origin, fetched once per crawl run. Network failures count as "unavailable". */
export class RobotsCache {
  private cache = new Map<string, Promise<RobotsPolicy>>();
  constructor(private readonly fetcher: typeof fetchText = fetchText) {}

  policy(url: URL): Promise<RobotsPolicy> {
    const origin = url.origin;
    let p = this.cache.get(origin);
    if (!p) {
      p = this.fetcher(`${origin}/robots.txt`, { accept: "text/plain,*/*;q=0.5", maxBytes: 500 * 1024 })
        .then((r) => policyFromResponse(r.status, r.body))
        .catch((e): RobotsPolicy => ({ kind: "disallow_all", reason: e instanceof Error ? e.message : String(e), unreachable: true }));
      this.cache.set(origin, p);
    }
    return p;
  }

  /** `unreachable` means the site could not be contacted at all: a failed read, not a robots.txt refusal. */
  async check(rawUrl: string): Promise<{ allowed: boolean; reason?: string; delayMs: number; unreachable?: boolean }> {
    const url = new URL(rawUrl);
    const policy = await this.policy(url);
    if (policy.kind === "disallow_all" && policy.unreachable) return { allowed: false, reason: `Could not reach the website (${policy.reason})`, delayMs: DEFAULT_DELAY_MS, unreachable: true };
    const delay = policy.kind === "rules" && policy.applicable?.crawlDelay !== undefined ? Math.min(policy.applicable.crawlDelay * 1000, MAX_DELAY_MS) : 0;
    return { ...allowedBy(policy, url), delayMs: Math.max(DEFAULT_DELAY_MS, delay) };
  }
}

// Pages that say what a business sells, to whom, at what price, and with what proof.
const LINK_SCORES: [RegExp, number][] = [
  [/pricing|plans|price/i, 6],
  [/\bvs\b|versus|compare|comparison|alternative/i, 6],
  [/features?|product|solutions?|services?|platform|how-it-works/i, 5],
  [/faq|questions/i, 4],
  [/reviews?|testimonials?|customers|case-stud|success|clients/i, 4],
  [/about|company|who-we-are/i, 3],
  [/integrations?|partners/i, 2],
];
const SKIP_LINK = /login|log-in|signin|sign-in|signup|sign-up|register|cart|checkout|account|privacy|terms|cookie|legal|careers|jobs|press-kit|status\.|\.(pdf|jpe?g|png|gif|svg|webp|zip|mp4|mp3|docx?|xlsx?)(\?|$)/i;

const bareHost = (h: string) => h.toLowerCase().replace(/^www\./, "");

/** Same-site links worth reading, best first. */
export function pickLinks(home: PageData, max: number): string[] {
  const base = new URL(home.finalUrl);
  const seen = new Set<string>([base.toString().split("#")[0]]);
  const scored: { url: string; score: number }[] = [];
  for (const l of [...home.navLinks, ...(home.links ?? [])]) {
    let u: URL;
    try {
      u = new URL(l.href, base);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(u.protocol) || bareHost(u.hostname) !== bareHost(base.hostname)) continue;
    u.hash = "";
    const url = u.toString();
    if (seen.has(url) || SKIP_LINK.test(url) || u.search.length > 60) continue;
    seen.add(url);
    const haystack = `${l.text} ${u.pathname}`;
    const score = LINK_SCORES.reduce((s, [re, w]) => (re.test(haystack) ? s + w : s), 0);
    if (score > 0) scored.push({ url, score: score - u.pathname.split("/").length * 0.1 });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, max).map((s) => s.url);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Reads the start page and up to `maxPages - 1` relevant same-site pages, one at a time with a
 * polite delay, skipping anything robots.txt disallows for FiftyWorldsBot (or "*").
 */
export async function crawlSite(
  startUrl: string,
  opts: { maxPages: number; robots?: RobotsCache; fetcher?: typeof fetchPage; delay?: (ms: number) => Promise<void> },
): Promise<CrawlOutcome> {
  const robots = opts.robots ?? new RobotsCache();
  const fetcher = opts.fetcher ?? fetchPage;
  const wait = opts.delay ?? sleep;
  const out: CrawlOutcome = { pages: [], skipped: [], failed: [] };

  let check: Awaited<ReturnType<RobotsCache["check"]>>;
  try {
    check = await robots.check(startUrl);
  } catch (e) {
    out.error = e instanceof Error ? e.message : String(e);
    out.failed.push({ url: startUrl, error: out.error });
    return out;
  }
  if (!check.allowed) {
    out.error = check.reason ?? "robots.txt does not allow reading this website";
    if (check.unreachable) out.failed.push({ url: startUrl, error: out.error });
    else out.skipped.push({ url: startUrl, reason: out.error });
    return out;
  }
  let home: PageData;
  try {
    home = await fetcher(startUrl);
  } catch (e) {
    out.error = e instanceof Error ? e.message : String(e);
    out.failed.push({ url: startUrl, error: out.error });
    return out;
  }
  // A redirect can land on another origin (acme.com -> www.acme.com): its robots.txt applies too.
  if (new URL(home.finalUrl).origin !== new URL(startUrl).origin) {
    const after = await robots.check(home.finalUrl).catch(() => ({ allowed: false, reason: "robots.txt check failed", delayMs: DEFAULT_DELAY_MS }));
    if (!after.allowed) {
      out.skipped.push({ url: home.finalUrl, reason: after.reason ?? "Not allowed by robots.txt" });
      out.error = after.reason ?? "robots.txt does not allow reading this website";
      return out;
    }
  }
  out.pages.push(home);

  for (const url of pickLinks(home, Math.max(0, opts.maxPages - 1))) {
    const c = await robots.check(url).catch(() => ({ allowed: false, reason: "robots.txt check failed", delayMs: DEFAULT_DELAY_MS, unreachable: true }));
    if (!c.allowed) {
      if (c.unreachable) out.failed.push({ url, error: c.reason ?? "Could not reach the website" });
      else out.skipped.push({ url, reason: c.reason ?? "Not allowed by robots.txt" });
      continue;
    }
    await wait(c.delayMs);
    try {
      const page = await fetcher(url);
      if (!out.pages.some((p) => p.finalUrl === page.finalUrl)) out.pages.push(page);
    } catch (e) {
      out.failed.push({ url, error: e instanceof Error ? e.message : String(e) });
    }
  }
  return out;
}
