import { ImageResponse } from "next/og";

export const alt = "Fifty Worlds: AI is recommending someone. Make it you.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Social share card in the brand's deep-space palette. System font: no network fetch at build time.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "#fff",
          backgroundColor: "#070a1a",
          backgroundImage: "radial-gradient(circle at 88% 0%, rgba(106,79,245,0.55), transparent 55%), radial-gradient(circle at 8% 100%, rgba(87,242,200,0.28), transparent 50%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 34, fontWeight: 600 }}>
          <div style={{ width: 52, height: 52, borderRadius: 999, background: "#57f2c8", boxShadow: "0 0 40px rgba(87,242,200,0.6)" }} />
          Fifty Worlds
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 76, fontWeight: 600, letterSpacing: -3, lineHeight: 1.02 }}>
          <span>AI is recommending someone.</span>
          <span style={{ color: "#57f2c8" }}>Make it you.</span>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "rgba(255,255,255,0.6)" }}>See who ChatGPT, Claude, Gemini and Perplexity recommend instead of you, and why.</div>
      </div>
    ),
    size,
  );
}
