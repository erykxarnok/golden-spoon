import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { execSync } from "node:child_process";
import { enquirySchema } from "@/lib/validation";
import { SERVICES } from "@/lib/services";

const DB = process.env.TEST_DATABASE_URL;

const valid = { name: "Ada Lovelace", email: "ada@example.com", company: "ABC CRM", website: "abccrm.example", service: "improvement", message: "We want more customers to discover our software through AI." };

describe("enquiry validation", () => {
  it("accepts a complete enquiry and normalises the website", () => {
    const r = enquirySchema.parse(valid);
    expect(r.website).toBe("https://abccrm.example/");
    expect(r.ref_code).toBe("");
  });
  it("treats the website as optional", () => {
    expect(enquirySchema.parse({ ...valid, website: "" }).website).toBeNull();
  });
  it("rejects a bad email, unknown service, short message and markup", () => {
    const bad = enquirySchema.safeParse({ ...valid, email: "not-an-email", service: "seo", message: "hi", company: "<script>" });
    expect(bad.success).toBe(false);
    const keys = new Set(bad.error!.issues.map((i) => String(i.path[0])));
    expect([...keys].sort()).toEqual(["company", "email", "message", "service"]);
  });
  it("offers an enquiry option for every service on the services page", () => {
    for (const s of SERVICES) expect(enquirySchema.safeParse({ ...valid, service: s.id }).success).toBe(true);
  });
});

describe("enquiry notification webhook", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.ENQUIRY_WEBHOOK_URL;
  });
  it("does nothing without a webhook URL", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    const { notifyEnquiry } = await import("@/lib/enquiries");
    await notifyEnquiry({ name: "Ada", company: "ABC CRM", service: "improvement" });
    expect(f).not.toHaveBeenCalled();
  });
  it("posts name, company and service, never the email or message", async () => {
    process.env.ENQUIRY_WEBHOOK_URL = "https://hooks.example/abc";
    const f = vi.fn(async () => new Response("ok"));
    vi.stubGlobal("fetch", f);
    const { notifyEnquiry } = await import("@/lib/enquiries");
    await notifyEnquiry({ ...enquirySchema.parse(valid) });
    expect(f).toHaveBeenCalledOnce();
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://hooks.example/abc");
    const body = JSON.parse(String(init.body));
    expect(body.text).toContain("Ada Lovelace (ABC CRM), Improvement project");
    expect(body.text).not.toContain("ada@example.com");
    expect(body.text).not.toContain("discover our software");
  });
});

describe.skipIf(!DB)("enquiries (database)", () => {
  beforeAll(() => {
    process.env.DATABASE_URL = DB;
    execSync("npx tsx scripts/migrate.ts", { env: { ...process.env, DATABASE_URL: DB }, stdio: "ignore" });
  });
  it("stores an enquiry, lists it as new and moves it along the pipeline", async () => {
    const { createEnquiry, listEnquiries, setEnquiryStatus } = await import("@/lib/enquiries");
    const id = await createEnquiry(enquirySchema.parse({ ...valid, company: `ABC CRM ${Date.now()}` }), "iphash");
    expect((await listEnquiries("new")).some((e) => e.id === id)).toBe(true);
    await setEnquiryStatus(id, "proposal_sent");
    const row = (await listEnquiries("proposal_sent")).find((e) => e.id === id);
    expect(row?.status).toBe("proposal_sent");
    expect(row?.website).toBe("https://abccrm.example/");
    // An unknown filter falls back to all rows rather than erroring.
    expect((await listEnquiries("nonsense")).some((e) => e.id === id)).toBe(true);
  });
});
