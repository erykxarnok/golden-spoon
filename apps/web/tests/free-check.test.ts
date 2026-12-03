import { afterEach, describe, expect, it, vi } from "vitest";

const KEYS = ["SIMULATED_RESEARCH", "GEMINI_API_KEY", "OPENAI_API_KEY", "VERCEL_ENV"] as const;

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
  it("is closed without a Gemini key, and the main call to action becomes an audit request", async () => {
    const m = await load({});
    expect(m.freeCheckOpen()).toBe(false);
    expect(m.researchConnectors()).toHaveLength(0);
    expect(m.primaryCta()).toEqual({ href: "/services?service=audit#enquire", label: "Request an audit" });
  });

  it("opens when GEMINI_API_KEY is set, like researchConnectors()", async () => {
    const m = await load({ GEMINI_API_KEY: "placeholder-key" });
    expect(m.freeCheckOpen()).toBe(true);
    expect(m.researchConnectors().map((c) => c.platform)).toEqual(["gemini"]);
    expect(m.primaryCta()).toEqual({ href: "/investigate", label: "Free AI check" });
  });

  it("ignores keys for other AI platforms (V1 is Gemini only)", async () => {
    const m = await load({ OPENAI_API_KEY: "placeholder-key" });
    expect(m.freeCheckOpen()).toBe(false);
    expect(m.researchConnectors()).toHaveLength(0);
  });

  it("opens for simulated research in development, like researchConnectors()", async () => {
    const m = await load({ SIMULATED_RESEARCH: "true" });
    expect(m.freeCheckOpen()).toBe(true);
    expect(m.researchConnectors().map((c) => c.platform)).toEqual(["simulated"]);
  });

  it("never runs simulated research on a production deployment", async () => {
    const m = await load({ SIMULATED_RESEARCH: "true", VERCEL_ENV: "production" });
    expect(m.freeCheckOpen()).toBe(false);
    expect(m.researchConnectors()).toHaveLength(0);
  });

  it("treats blank keys as not configured", async () => {
    const m = await load({ GEMINI_API_KEY: "   ", SIMULATED_RESEARCH: "false" });
    expect(m.freeCheckOpen()).toBe(false);
    expect(m.researchConnectors()).toHaveLength(0);
  });
});
