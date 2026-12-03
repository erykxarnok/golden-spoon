// robots.txt handling per RFC 9309 (https://www.rfc-editor.org/rfc/rfc9309).
// We only fetch pages a site's robots.txt allows for our product token, or for "*".

/** The product token sites can address in robots.txt ("User-agent: FiftyWorldsBot"). */
export const BOT_TOKEN = "FiftyWorldsBot";

export interface RobotsRule {
  allow: boolean;
  pattern: string;
}
export interface RobotsGroup {
  agents: string[];
  rules: RobotsRule[];
  crawlDelay?: number;
}

const MAX_ROBOTS_BYTES = 500 * 1024;

export function parseRobots(body: string): RobotsGroup[] {
  const groups: RobotsGroup[] = [];
  let current: RobotsGroup | null = null;
  let lastWasAgent = false;
  for (const rawLine of body.slice(0, MAX_ROBOTS_BYTES).split(/\r\n|\r|\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const field = m[1].toLowerCase();
    const value = m[2].trim();
    if (field === "user-agent") {
      if (!current || !lastWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (!current) continue; // rules before any user-agent line belong to no group
    if (field === "allow" || field === "disallow") {
      if (value === "" && field === "disallow") continue; // "Disallow:" with no path allows everything
      if (value !== "") current.rules.push({ allow: field === "allow", pattern: value });
    } else if (field === "crawl-delay") {
      const d = Number(value);
      if (Number.isFinite(d) && d >= 0) current.crawlDelay = d;
    }
  }
  return groups;
}

/**
 * Rules that apply to our crawler: the groups naming our product token (case-insensitive), or else
 * the "*" groups. Null when no group applies, which means everything is allowed.
 */
export function rulesFor(groups: RobotsGroup[], token = BOT_TOKEN): { rules: RobotsRule[]; crawlDelay?: number } | null {
  const t = token.toLowerCase();
  let matched = groups.filter((g) => g.agents.some((a) => a === t || a.split("/")[0] === t));
  if (matched.length === 0) matched = groups.filter((g) => g.agents.includes("*"));
  if (matched.length === 0) return null;
  const delays = matched.map((g) => g.crawlDelay).filter((d): d is number => d !== undefined);
  return { rules: matched.flatMap((g) => g.rules), crawlDelay: delays.length ? Math.max(...delays) : undefined };
}

function patternToRegExp(pattern: string): RegExp {
  const anchored = pattern.endsWith("$");
  const body = (anchored ? pattern.slice(0, -1) : pattern)
    .split("*")
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${body}${anchored ? "$" : ""}`);
}

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/** Longest matching pattern wins; on a tie, allow wins (RFC 9309 section 2.2.2). */
export function isAllowed(applicable: { rules: RobotsRule[] } | null, pathAndQuery: string): boolean {
  if (!applicable) return true;
  if (pathAndQuery === "/robots.txt") return true;
  const candidates = [pathAndQuery, safeDecode(pathAndQuery)];
  let best: RobotsRule | null = null;
  for (const rule of applicable.rules) {
    const re = patternToRegExp(rule.pattern);
    const reDecoded = patternToRegExp(safeDecode(rule.pattern));
    if (!candidates.some((c) => re.test(c) || reDecoded.test(c))) continue;
    if (!best || rule.pattern.length > best.pattern.length || (rule.pattern.length === best.pattern.length && rule.allow && !best.allow)) best = rule;
  }
  return best ? best.allow : true;
}

/** What a fetched robots.txt means for crawling, by HTTP outcome (RFC 9309 section 2.3.1). */
export type RobotsPolicy =
  | { kind: "rules"; applicable: ReturnType<typeof rulesFor> }
  | { kind: "allow_all"; reason: string }
  /** `unreachable`: the request for robots.txt itself failed (DNS, connection, timeout), so the site cannot be read at all. */
  | { kind: "disallow_all"; reason: string; unreachable?: boolean };

export function policyFromResponse(status: number, body: string): RobotsPolicy {
  if (status >= 200 && status < 300) return { kind: "rules", applicable: rulesFor(parseRobots(body)) };
  if (status >= 400 && status < 500) return { kind: "allow_all", reason: `robots.txt not found (HTTP ${status})` };
  return { kind: "disallow_all", reason: `robots.txt unavailable (HTTP ${status})` };
}

export function allowedBy(policy: RobotsPolicy, url: URL): { allowed: boolean; reason?: string } {
  if (policy.kind === "allow_all") return { allowed: true };
  if (policy.kind === "disallow_all") return { allowed: false, reason: `Not fetched: ${policy.reason}, so we treat the whole site as off limits.` };
  return isAllowed(policy.applicable, `${url.pathname}${url.search}`) ? { allowed: true } : { allowed: false, reason: "Not fetched: the site's robots.txt disallows it." };
}
