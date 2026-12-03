import { afterEach, describe, expect, it, vi } from "vitest";

const KEYS = ["SIMULATED_RESEARCH", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "GEMINI_API_KEY", "PERPLEXITY_API_KEY"] as const;

// `env` is read once when the module loads, so each case loads fresh modules with its own environment.
async function load(vars: Partial<Record<(typeof KEYS)[number], string>>) {
  vi.resetModules();
  for (const k of KEYS) vi.stubEnv(k, vars[k] ?? "");
  const check = await import("@/lib/free-check");
  const { researchConnectors } = await import("@/lib/research/connectors");
  return { ...check, researchConnectors };
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("free check switch", () => {
  it("is closed with no AI platform configured, and the main call to action becomes an audit request", async () => {
    const m = await load({});
    expect(m.freeCheckOpen()).toBe(false);
    expect(m.researchConnectors()).toHaveLength(0);
    expect(m.primaryCta()).toEqual({ href: "/services?service=audit#enquire", label: "Request an audit" });
  });

  it.each(["OPENAI_API_KEY", "ANTHROPIC_API_KEY", "GEMINI_API_KEY", "PERPLEXITY_API_KEY"] as const)("opens when %s is set, like researchConnectors()", async (key) => {
    const m = await load({ [key]: "placeholder-key" });
    expect(m.freeCheckOpen()).toBe(true);
    expect(m.researchConnectors().length).toBeGreaterThan(0);
    expect(m.primaryCta()).toEqual({ href: "/investigate", label: "Free AI check" });
  });

  it("opens for simulated research, like researchConnectors()", async () => {
    const m = await load({ SIMULATED_RESEARCH: "true" });
    expect(m.freeCheckOpen()).toBe(true);
    expect(m.researchConnectors().length).toBeGreaterThan(0);
  });

  it("treats blank keys as not configured", async () => {
    const m = await load({ OPENAI_API_KEY: "   ", SIMULATED_RESEARCH: "false" });
    expect(m.freeCheckOpen()).toBe(false);
    expect(m.researchConnectors()).toHaveLength(0);
  });
});
