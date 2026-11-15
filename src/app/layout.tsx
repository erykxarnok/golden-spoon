import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistMono } from "geist/font/mono";
import { RevealObserver } from "@/components/reveal";
import "./globals.css";

// Outfit (SIL OFL), self-hosted from @fontsource-variable/outfit: geometric, friendly, highly legible.
const display = localFont({
  src: "../../node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2",
  variable: "--font-display",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
  title: { default: "StealMySpot — Your competitors own the answers. Take your spot.", template: "%s · StealMySpot" },
  description: "Find out why AI recommends your competitors, discover the sources behind their visibility, and get a practical strategy to compete.",
  openGraph: { title: "StealMySpot", description: "Your competitors own the answers. Take your spot.", type: "website" },
};

export const viewport: Viewport = { themeColor: "#f7f7f5", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${GeistMono.variable}`}>
      <head>
        {/* Enables scroll-reveal styles only when JS runs, so content is never hidden without it. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
          Skip to content
        </a>
        {children}
        <RevealObserver />
      </body>
    </html>
  );
}
