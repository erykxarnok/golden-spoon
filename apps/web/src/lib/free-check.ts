import { env } from "./env";

/**
 * Whether the free AI check can run: research is simulated (development only), or GEMINI_API_KEY is set
 * (the same conditions as `researchConnectors()`). Static pages read this when they are built, so after
 * adding the key, redeploy to open the check across the site. Daily capacity is checked per request.
 */
export function freeCheckOpen(): boolean {
  return env.simulatedResearch || Boolean(env.geminiKey);
}

/** The site's main call to action: the free check when it is open, otherwise an audit request. */
export function primaryCta(): { href: string; label: string } {
  return freeCheckOpen() ? { href: "/investigate", label: "Free AI check" } : { href: "/services?service=audit#enquire", label: "Request an audit" };
}
