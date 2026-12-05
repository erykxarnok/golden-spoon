import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { Mascot } from "@/components/art";

export const alt = "Fifty Worlds: does AI recommend you, or your competitor?";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BG = "#0b0b0c";
const FG = "#f4f4f2";
const INK = "#141414";
const CARDS = [
  { bg: "#f6d04d", rotate: -9, y: 26 },
  { bg: "#f28ad9", rotate: -4, y: 8 },
  { bg: "#5b84ff", rotate: 0, y: 0 },
  { bg: "#3dd68c", rotate: 4, y: 8 },
  { bg: "#ff9f2e", rotate: 9, y: 26 },
];

// Social share card in the site's "Night Desk" style. Geist ships TTF files in node_modules, so the card is built
// at build time with no network fetch (the Outfit package only has woff2, which the renderer cannot read).
export default async function OpengraphImage() {
  const dir = join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans");
  const [light, medium] = await Promise.all([readFile(join(dir, "Geist-Light.ttf")), readFile(join(dir, "Geist-Medium.ttf"))]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", position: "relative", background: BG, color: FG, fontFamily: "Geist" }}>
        {/* Dashed orbits behind everything. */}
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          {[170, 290, 410, 530].map((r) => (
            <circle key={r} cx="600" cy="300" r={r} fill="none" stroke="#3a3a40" strokeWidth="2" strokeDasharray="4 11" />
          ))}
        </svg>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "44px 56px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="46" height="46" viewBox="0 0 32 32">
              <g transform="rotate(-24 16 16)">
                <path d="M1.6 16 A14.4 5.2 0 0 1 30.4 16" fill="none" stroke="#e8a900" strokeWidth="2.6" />
                <circle cx="16" cy="16" r="9.6" fill="#5d7dff" />
                <circle cx="13" cy="12.6" r="3.3" fill="#fff" opacity="0.5" />
                <path d="M1.6 16 A14.4 5.2 0 0 0 30.4 16" fill="none" stroke="#ffcf0f" strokeWidth="2.6" strokeLinecap="round" />
              </g>
            </svg>
            <span style={{ fontSize: 34, fontWeight: 500, letterSpacing: -0.6 }}>fifty worlds</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, background: FG, color: INK, borderRadius: 999, padding: "14px 26px", fontSize: 24, fontWeight: 500 }}>
            AI visibility audits
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 22 }}>
          <div style={{ display: "flex", alignItems: "flex-end", fontSize: 168, fontWeight: 300, letterSpacing: -5, lineHeight: 0.84 }}>
            <span>Be</span>
            <div style={{ display: "flex", width: 210, height: 150, position: "relative" }}>
              <div style={{ display: "flex", position: "absolute", left: -6, top: -92, width: 222, height: 222 }}>
                <Mascot id="og-orbi" style={{ width: 222, height: 222 }} />
              </div>
            </div>
            <span>the</span>
          </div>
          <span style={{ fontSize: 168, fontWeight: 300, letterSpacing: -5, lineHeight: 0.84, marginTop: 6 }}>answer!</span>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", padding: "0 56px", marginTop: "auto", marginBottom: -46 }}>
          <span style={{ display: "flex", flexDirection: "column", fontSize: 30, fontWeight: 500, lineHeight: 1.15, letterSpacing: -0.3, marginBottom: 86 }}>
            <span>Does AI recommend you,</span>
            <span>or your competitor?</span>
          </span>
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            {CARDS.map((c, i) => (
              <div
                key={c.bg}
                style={{ display: "flex", width: 104, height: 150, marginLeft: i ? -18 : 0, borderRadius: 22, background: c.bg, transform: `translateY(${c.y}px) rotate(${c.rotate}deg)` }}
              />
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: light, weight: 300, style: "normal" },
        { name: "Geist", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
