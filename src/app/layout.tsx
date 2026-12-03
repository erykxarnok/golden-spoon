import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { RevealObserver } from "@/components/reveal";
import "./globals.css";

// Instrument Serif (SIL OFL), self-hosted from @fontsource: italic accent words in headlines only.
const instrument = localFont({
  src: [
    { path: "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2", style: "italic", weight: "400" },
    { path: "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2", style: "normal", weight: "400" },
  ],
  variable: "--font-instrument",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
  title: { default: "Fifty Worlds: AI is recommending someone. Make it you.", template: "%s · Fifty Worlds" },
  description:
    "Fifty Worlds asks ChatGPT, Claude, Gemini and Perplexity the questions your buyers ask, shows which competitors they recommend instead of you and which sources they trust, and gives you a plan to get into the answer.",
  openGraph: { title: "Fifty Worlds", description: "AI is recommending someone. Make it you.", type: "website", siteName: "Fifty Worlds" },
  twitter: { card: "summary_large_image", title: "Fifty Worlds", description: "AI is recommending someone. Make it you." },
};

export const viewport: Viewport = { themeColor: "#f6f7fb", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${instrument.variable}`}>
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
