import { env } from "./env";

/**
 * Whether the free AI check can run: research is simulated, or at least one AI platform key is set
 * (the same conditions as `researchConnectors()`, without loading the AI SDKs). Static pages read this when
 * they are built, so after adding an AI key, redeploy to open the check across the site.
 */
export function freeCheckOpen(): boolean {
  return env.simulatedResearch || Boolean(env.openaiKey || env.anthropicKey || env.geminiKey || env.perplexityKey);
}

/** The site's main call to action: the free check when it is open, otherwise an audit request. */
export function primaryCta(): { href: string; label: string } {
  return freeCheckOpen() ? { href: "/investigate", label: "Free AI check" } : { href: "/services?service=audit#enquire", label: "Request an audit" };
}
