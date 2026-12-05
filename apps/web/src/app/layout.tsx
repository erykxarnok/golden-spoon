import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Motion } from "@/components/reveal";
import "./globals.css";

// Outfit (SIL OFL), self-hosted from @fontsource-variable: one variable file for every weight, from the thin
// oversized numerals (200) to medium headings (500). Used for headings and reading text; Geist Mono for codes.
// No request to a font service at build or run time.
const outfit = localFont({
  src: [{ path: "../../node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2", style: "normal", weight: "100 900" }],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
  title: { default: "Fifty Worlds: AI visibility & brand intelligence", template: "%s · Fifty Worlds" },
  description:
    "We help brands become visible, trusted and recommended in the age of AI. AI visibility audits that measure what Google Gemini says about your business, brand intelligence, authority building and ongoing measurement.",
  openGraph: { title: "Fifty Worlds", description: "Be the answer AI gives your buyers.", type: "website", siteName: "Fifty Worlds" },
  twitter: { card: "summary_large_image", title: "Fifty Worlds", description: "Be the answer AI gives your buyers." },
};

export const viewport: Viewport = { themeColor: "#0b0b0c", colorScheme: "dark", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-scroll-behavior lets Next.js turn smooth scrolling off while it changes pages, so a new page opens at the top instantly.
    <html lang="en" data-scroll-behavior="smooth" className={`${GeistSans.variable} ${GeistMono.variable} ${outfit.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-ink">
          Skip to content
        </a>
        {children}
        <Motion />
      </body>
    </html>
  );
}
