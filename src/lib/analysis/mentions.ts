// Deterministic mention extraction. Everything here is "observed evidence": literal text from AI answers.

export interface Mention {
  name: string;
  position: number; // 1 = first entity named in the answer
  snippet: string;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function nameRegex(name: string): RegExp {
  // Word boundaries that also work for names ending in punctuation (e.g. "Acme.io", "C3 AI").
  return new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(name.trim())}(?![\\p{L}\\p{N}])`, "giu");
}

export function sentences(text: string): string[] {
  return text
    .replace(/\*\*/g, "")
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3);
}

/** Aliases for the customer's brand: business name, hostname, and the domain stem when distinctive. */
export function brandAliases(businessName: string, websiteUrl: string): string[] {
  const aliases = new Set<string>([businessName.trim()]);
  try {
    const host = new URL(websiteUrl).hostname.replace(/^www\./, "");
    aliases.add(host);
    const stem = host.split(".")[0];
    if (stem.length >= 5) aliases.add(stem);
  } catch {
    /* ignore */
  }
  return [...aliases].filter(Boolean);
}

/** Returns the first index of any alias in the text, or -1. */
export function firstIndex(text: string, aliases: string[]): number {
  let best = -1;
  for (const a of aliases) {
    const m = nameRegex(a).exec(text);
    if (m && (best < 0 || m.index < best)) best = m.index;
  }
  return best;
}

export function snippetFor(text: string, aliases: string[]): string {
  const s = sentences(text).find((sen) => aliases.some((a) => nameRegex(a).test(sen)));
  return (s ?? "").slice(0, 400);
}

const GENERIC = /^(the|a|an|best|top|pros|cons|pricing|price|prices|features?|overview|summary|conclusion|key|why|how|what|which|when|who|note|tip|tips|bottom line|final|option|options|cost|costs|ease|support|integrations?|verdict|recommendations?|step|example|considerations?|affordable|free|budget|easy|great|good|strong|ideal|notable|standout|drawbacks?|downsides?|highlights?|limitations?|benefits?|advantages?|disadvantages?|use cases?|target|scalability|security|performance|reporting|automation|analytics|customization|reviews?|ratings?|small|large|enterprise|startups?|teams?|businesses|agencies|other|more|also|yes|no|cheap|premium|paid|trial|setup|onboarding|compliance|reliability|value|quality|speed|experience|expertise|location|availability|services?|products?|solutions?|tools?|platforms?|software|apps?)\b/i;
const CONNECTORS = new Set(["and", "of", "for", "the", "by", "with", "de", "&", "+"]);
// Words that start sentences or clauses but are never business names.
const NOT_NAMES = /^(this|that|these|those|it|its|they|their|there|here|many|most|some|each|both|all|any|overall|another|while|if|for|in|on|at|as|by|with|however|although|but|and|or|so|you|your|we|our|i|my|if you|when you|users|companies|providers|vendors|businesses|customers|reviewers|experts|options)\b/i;

/** Capitalised name tokens at the start of a fragment ("Zoho CRM is…" → "Zoho CRM"). */
const NAME_AT_START = /^((?:[\p{Lu}\p{N}][\p{L}\p{N}.&'+-]*)(?:\s+(?:[\p{Lu}\p{N}][\p{L}\p{N}.&'+-]*|of|&|for)){0,3})/u;
// Phrases after which AI answers typically enumerate recommendations in running prose.
const LIST_TRIGGER = /\b(?:such as|including|includes|include|options like|tools like|providers like|platforms like|like|recommend(?:ed|s)?|consider|try|alternatives (?:are|include)|choices (?:are|include)|popular (?:options|choices) (?:are|include))\s+([^.;:\n]{3,240})/gi;
// "Name is/offers/provides/stands out…" at the start of a sentence.
const SUBJECT_CLAIM = /(?:^|[.!?]\s+|\n)((?:[\p{Lu}\p{N}][\p{L}\p{N}.&'+-]*)(?:\s+[\p{Lu}\p{N}][\p{L}\p{N}.&'+-]*){0,3})\s+(?:is (?:a|an|the|one|known|widely|often|popular|great|best|ideal|well)|offers|provides|stands out|excels|specializes|specialises|focuses)\b/gu;

/**
 * Candidate business names an AI answer recommends, from list items, bold text and running prose
 * ("such as A, B and C", "A is a popular…"). Only literal text from the answer is returned; callers
 * keep the supporting sentence as evidence and require the name in multiple answers.
 */
export function extractCandidateNames(text: string): string[] {
  const found: string[] = [];
  const push = (raw: string) => {
    const n = raw.replace(/[*_`#]/g, "").replace(/\s+/g, " ").trim().replace(/[.,;:]+$/, "");
    if (n.length < 2 || n.length > 50) return;
    if (n.split(" ").length > 5) return;
    if (!/^[\p{Lu}\p{N}]/u.test(n)) return;
    if (GENERIC.test(n) || NOT_NAMES.test(n)) return;
    // Brand names are capitalised; a lowercase word after the first marks a label ("Ease of use").
    if (n.split(" ").slice(1).some((w) => /^[a-z]{2,}$/.test(w) && !CONNECTORS.has(w))) return;
    if (/https?:|www\./i.test(n)) return;
    found.push(n);
  };
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*(?:\d+[.)]|[-*•])\s+(?:\*\*)?([^*:\n—–(]{2,60}?)(?:\*\*)?\s*(?:[:—–(]|\s-\s|$)/);
    if (m) push(m[1]);
  }
  for (const m of text.matchAll(/\*\*([^*\n]{2,50})\*\*/g)) push(m[1]);
  const plain = text.replace(/\*\*|__/g, "");
  for (const m of plain.matchAll(LIST_TRIGGER)) {
    for (const part of m[1].split(/,\s*(?:and\s+|or\s+)?|\s+(?:and|or)\s+/)) {
      const name = part.trim().match(NAME_AT_START)?.[1]?.replace(/\s+(?:of|&|for)$/, "");
      if (name) push(name);
    }
  }
  for (const m of plain.matchAll(SUBJECT_CLAIM)) push(m[1]);
  return [...new Set(found)];
}

/** Mentions of each known name, ordered by first appearance (position). */
export function mentionsIn(text: string, names: { name: string; aliases: string[] }[]): Mention[] {
  const hits = names
    .map((n) => ({ name: n.name, idx: firstIndex(text, n.aliases), aliases: n.aliases }))
    .filter((h) => h.idx >= 0)
    .sort((a, b) => a.idx - b.idx);
  return hits.map((h, i) => ({ name: h.name, position: i + 1, snippet: snippetFor(text, h.aliases) }));
}

const NEGATIVE_CUE = /\b(however|but|although|expensive|pricey|costly|limited|lacks?|lacking|complex|complicated|steep learning curve|slow|downsides?|drawbacks?|cons\b|not ideal|poor|outdated|clunky|difficult|hidden fees|confusing|restrictive)\b/i;

/** Sentences that mention a name together with a negative cue. Observed, quoted evidence of weaknesses. */
export function weaknessSentences(text: string, aliases: string[]): string[] {
  return sentences(text)
    .filter((s) => aliases.some((a) => nameRegex(a).test(s)) && NEGATIVE_CUE.test(s))
    .map((s) => s.slice(0, 400));
}

/** Loosely normalized key for matching names across answers ("HubSpot CRM" ~ "hubspot crm"). */
export function nameKey(name: string): string {
  return name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
}
