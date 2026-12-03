import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.APP_URL ?? "http://localhost:3000";
  return ["", "/services", "/company", "/investigate", "/pricing", "/faq", "/methodology", "/privacy", "/terms", "/refunds"].map((p) => ({ url: `${base}${p}` }));
}
