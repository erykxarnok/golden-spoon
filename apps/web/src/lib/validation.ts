import { z } from "zod";

// Shared by the client form and the API route, so both enforce the same rules.
export const INDUSTRIES = [
  "SaaS / Software",
  "Digital marketing agency",
  "AI automation agency",
  "E-commerce",
  "B2B services",
  "Fintech",
  "Healthcare",
  "Education",
  "Real estate",
  "Legal services",
  "Other",
] as const;

export function normalizeUrl(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const u = new URL(withScheme);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    if (!u.hostname.includes(".") || u.username || u.password) return null;
    u.hash = "";
    return u.toString();
  } catch {
    return null;
  }
}

const text = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .min(min, `${label} must be at least ${min} characters.`)
    .max(max, `${label} must be at most ${max} characters.`)
    .refine((s) => !/[<>]/.test(s), `${label} cannot contain < or >.`);

export const investigationSchema = z.object({
  websiteUrl: z
    .string()
    .trim()
    .max(2048)
    .transform((v, ctx) => {
      const u = normalizeUrl(v);
      if (!u) {
        ctx.addIssue({ code: "custom", message: "Enter a valid website, for example acme.com." });
        return z.NEVER;
      }
      return u;
    }),
  businessName: text(2, 120, "Business name"),
  industry: text(2, 80, "Industry"),
  country: text(2, 80, "Target country"),
  description: text(20, 1500, "Description"),
  competitors: z
    .array(z.string().trim().max(120).refine((s) => !/[<>]/.test(s), "Competitor names cannot contain < or >."))
    .max(10, "Add at most 10 competitors.")
    .default([])
    .transform((list) => [...new Set(list.filter(Boolean))]),
  // Honeypot: real users never fill this. Accepted by the schema so a filled trap is dropped
  // silently by the API (no error tells the bot what tripped it).
  ref_code: z.string().max(500).optional().default(""),
});

export type InvestigationInput = z.infer<typeof investigationSchema>;

export const ENQUIRY_SERVICES = ["audit", "improvement", "management", "enterprise", "not_sure"] as const;

/** Service enquiry ("talk to us"). Website is optional; everything else is needed to reply properly. */
export const enquirySchema = z.object({
  name: text(2, 100, "Name"),
  email: z.string().trim().max(200).pipe(z.email("Enter a valid email address.")),
  company: text(2, 120, "Company"),
  website: z
    .string()
    .trim()
    .max(2048)
    .optional()
    .default("")
    .transform((v, ctx) => {
      if (!v) return null;
      const u = normalizeUrl(v);
      if (!u) {
        ctx.addIssue({ code: "custom", message: "Enter a valid website, for example acme.com, or leave it empty." });
        return z.NEVER;
      }
      return u;
    }),
  service: z.enum(ENQUIRY_SERVICES, "Choose what you are interested in."),
  message: text(20, 3000, "Message"),
  ref_code: z.string().max(500).optional().default(""),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
