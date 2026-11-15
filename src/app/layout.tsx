import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
  title: { default: "StealMySpot — Your competitors own the answers. Take your spot.", template: "%s · StealMySpot" },
  description: "Find out why AI recommends your competitors, discover the sources behind their visibility, and get a practical strategy to compete.",
  openGraph: { title: "StealMySpot", description: "Your competitors own the answers. Take your spot.", type: "website" },
};

export const viewport: Viewport = { themeColor: "#0a0a0b", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-lime focus:px-3 focus:py-2 focus:text-lime-ink">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
