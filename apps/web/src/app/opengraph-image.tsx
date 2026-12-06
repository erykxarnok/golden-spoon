import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Fifty Worlds: be the answer AI gives your buyers.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BG = "#ffffff";
const PANEL = "#f1f2f5";
const LINE = "#e6e8ec";
const FG = "#111111";
const MUTED = "#4b5059";

// Social share card in the site's "Clean Slate" style. Geist ships TTF files in node_modules, so the card is built
// at build time with no network fetch (Cal Sans and Inter are only installed as woff2, which the renderer cannot read).
export default async function OpengraphImage() {
  const dir = join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans");
  const [regular, semibold] = await Promise.all([readFile(join(dir, "Geist-Regular.ttf")), readFile(join(dir, "Geist-SemiBold.ttf"))]);

  const chip = { display: "flex", alignItems: "center", justifyContent: "center", background: PANEL, border: `2px solid ${LINE}`, borderRadius: 26 } as const;

  return (
    new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: BG, color: FG, fontFamily: "Geist", padding: 28 }}>
          {/* Grey nav bar, as on the site. */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: PANEL, borderRadius: 22, padding: "14px 16px 14px 26px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <svg width="40" height="40" viewBox="0 0 32 32">
                <g transform="rotate(-24 16 16)">
                  <path d="M1.6 16 A14.4 5.2 0 0 1 30.4 16" fill="none" stroke="#e8a900" strokeWidth="2.6" />
                  <circle cx="16" cy="16" r="9.6" fill="#5d7dff" />
                  <circle cx="13" cy="12.6" r="3.3" fill="#fff" opacity="0.5" />
                  <path d="M1.6 16 A14.4 5.2 0 0 0 30.4 16" fill="none" stroke="#ffcf0f" strokeWidth="2.6" strokeLinecap="round" />
                </g>
              </svg>
              <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: -0.8 }}>fifty worlds</span>
            </div>
            <div style={{ display: "flex", background: FG, color: "#fff", borderRadius: 14, padding: "12px 22px", fontSize: 22, fontWeight: 600 }}>AI visibility audits</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexGrow: 1, paddingBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "center", fontSize: 104, fontWeight: 600, letterSpacing: -4, lineHeight: 1 }}>
              <span>Be the</span>
              <div style={{ ...chip, width: 150, height: 96, margin: "0 22px", gap: 8 }}>
                <svg width="46" height="46" viewBox="0 0 24 24">
                  <circle cx="10.5" cy="10.5" r="6" fill="none" stroke={FG} strokeWidth="2.4" />
                  <path d="m15 15 5 5" stroke={FG} strokeWidth="2.4" strokeLinecap="round" />
                </svg>
                <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: 0 }}>#1</span>
              </div>
              <span>answer AI</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", fontSize: 104, fontWeight: 600, letterSpacing: -4, lineHeight: 1, marginTop: 14 }}>
              <div style={{ ...chip, width: 110, height: 96, marginRight: 22, background: FG, border: `2px solid ${FG}` }}>
                <svg width="50" height="50" viewBox="0 0 24 24">
                  <path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V15h0.5" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
                  <path d="M9 8.5h6M9 11.5h4" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <span>gives your buyers</span>
            </div>
            <span style={{ fontSize: 30, color: MUTED, marginTop: 40 }}>Does Google Gemini recommend you, or your competitor?</span>
          </div>
        </div>
      ),
      {
        ...size,
        fonts: [
          { name: "Geist", data: regular, weight: 400, style: "normal" },
          { name: "Geist", data: semibold, weight: 600, style: "normal" },
        ],
      },
    )
  );
}
