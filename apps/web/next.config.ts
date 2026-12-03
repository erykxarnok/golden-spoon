import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const config: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["pdfkit", "pg"],
  // pdfkit loads its built-in font metrics from disk at runtime; serverless bundles must ship them.
  outputFileTracingIncludes: {
    "/api/i/[token]/report.pdf": ["./node_modules/pdfkit/js/data/**/*"],
    // Admin compares applied migrations with the files on disk.
    "/admin": ["./migrations/*.sql"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default config;
