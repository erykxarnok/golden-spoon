// Original illustrations for Fifty Worlds, drawn as inline SVG with layered gradients for a soft 3D "clay" look.
// Decorative only: every piece is aria-hidden. Static (no looping motion); `animate-pop` lands them once on load.
// SVG gradient ids are document-wide, so each component takes an `id` prefix: give each copy on a page its own.
import type { CSSProperties } from "react";
import { cx } from "./ui";

type ArtProps = { id?: string; className?: string; style?: CSSProperties };
const INK = "#141414";

/** Orbi, the Fifty Worlds mascot: a small world with round researcher glasses, a sprout and a ring. */
export function Mascot({ id = "orbi", className, style }: ArtProps) {
  const u = (s: string) => `${id}-${s}`;
  return (
    <svg viewBox="0 0 400 400" className={cx("overflow-visible", className)} style={style} aria-hidden>
      <defs>
        <radialGradient id={u("body")} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#c2ceff" />
          <stop offset="0.38" stopColor="#7b94ff" />
          <stop offset="0.78" stopColor="#4c66f2" />
          <stop offset="1" stopColor="#3a50d6" />
        </radialGradient>
        <radialGradient id={u("land")} cx="0.3" cy="0.25" r="0.95">
          <stop offset="0" stopColor="#c6fadd" />
          <stop offset="0.55" stopColor="#74dfa8" />
          <stop offset="1" stopColor="#3aae77" />
        </radialGradient>
        <radialGradient id={u("shade")} cx="0.34" cy="0.28" r="0.82">
          <stop offset="0.5" stopColor="#0f1a6b" stopOpacity="0" />
          <stop offset="1" stopColor="#0f1a6b" stopOpacity="0.42" />
        </radialGradient>
        <linearGradient id={u("rim")} x1="0.2" y1="0.1" x2="0.85" y2="0.95">
          <stop offset="0.55" stopColor="#c9d4ff" stopOpacity="0" />
          <stop offset="1" stopColor="#c9d4ff" stopOpacity="0.75" />
        </linearGradient>
        <radialGradient id={u("gloss")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={u("ring")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff27e" />
          <stop offset="0.45" stopColor="#ffd61c" />
          <stop offset="1" stopColor="#f0a900" />
        </linearGradient>
        <linearGradient id={u("ringBack")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6c21a" />
          <stop offset="1" stopColor="#c98d00" />
        </linearGradient>
        <radialGradient id={u("cheek")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ff7cc6" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ff7cc6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={u("ground")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={INK} stopOpacity="0.2" />
          <stop offset="1" stopColor={INK} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={u("leaf")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b9f6d2" />
          <stop offset="1" stopColor="#3fb57c" />
        </linearGradient>
        <radialGradient id={u("moon")} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#ffe3f7" />
          <stop offset="0.6" stopColor="#ffa9ea" />
          <stop offset="1" stopColor="#e86ccc" />
        </radialGradient>
        <clipPath id={u("clip")}>
          <circle cx="200" cy="200" r="122" />
        </clipPath>
      </defs>

      <ellipse cx="200" cy="378" rx="128" ry="14" fill={`url(#${u("ground")})`} />

      {/* Ring, back half: passes behind the planet. */}
      <g transform="rotate(-12 200 248)">
        <path d="M12 248 A188 48 0 0 1 388 248" fill="none" stroke={`url(#${u("ringBack")})`} strokeWidth="22" />
      </g>

      {/* Sprout */}
      <path d="M201 92 C199 74 201 60 207 47" fill="none" stroke="#3aae77" strokeWidth="7" strokeLinecap="round" />
      <path d="M205 56 C188 40 168 43 160 56 C176 68 194 67 205 56 Z" fill={`url(#${u("leaf")})`} />
      <path d="M207 52 C220 33 243 30 252 41 C240 57 221 60 207 52 Z" fill={`url(#${u("leaf")})`} />
      <path d="M173 55 C183 54 193 55 200 57" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />

      {/* Planet */}
      <circle cx="200" cy="200" r="122" fill={`url(#${u("body")})`} />
      <g clipPath={`url(#${u("clip")})`}>
        <path d="M70 150 C86 108 146 88 170 114 C188 133 162 158 133 156 C112 155 97 174 79 168 Z" fill={`url(#${u("land")})`} />
        <path d="M298 128 C322 138 338 186 326 222 C316 250 290 242 294 216 C298 192 278 182 284 160 C288 146 290 126 298 128 Z" fill={`url(#${u("land")})`} />
        <path d="M86 236 C112 230 136 254 126 284 C118 304 96 296 86 280 C78 266 74 240 86 236 Z" fill={`url(#${u("land")})`} />
        <path d="M232 300 C256 290 290 296 296 316 C280 330 240 334 226 318 C222 310 224 303 232 300 Z" fill={`url(#${u("land")})`} />
        <circle cx="200" cy="200" r="122" fill={`url(#${u("shade")})`} />
      </g>
      <circle cx="200" cy="200" r="119" fill="none" stroke={`url(#${u("rim")})`} strokeWidth="6" />
      <ellipse cx="146" cy="124" rx="42" ry="24" transform="rotate(-32 146 124)" fill={`url(#${u("gloss")})`} opacity="0.85" />
      <ellipse cx="114" cy="160" rx="8" ry="5" transform="rotate(-50 114 160)" fill="#fff" opacity="0.6" />

      {/* Face */}
      <ellipse cx="134" cy="236" rx="25" ry="14" fill={`url(#${u("cheek")})`} />
      <ellipse cx="268" cy="236" rx="25" ry="14" fill={`url(#${u("cheek")})`} />
      <circle cx="162" cy="192" r="35" fill="#fff" fillOpacity="0.2" />
      <circle cx="240" cy="192" r="35" fill="#fff" fillOpacity="0.2" />
      <ellipse cx="164" cy="196" rx="12" ry="15" fill={INK} />
      <ellipse cx="238" cy="196" rx="12" ry="15" fill={INK} />
      <circle cx="168.5" cy="190" r="4.6" fill="#fff" />
      <circle cx="242.5" cy="190" r="4.6" fill="#fff" />
      <circle cx="160" cy="203" r="2" fill="#fff" opacity="0.8" />
      <circle cx="234" cy="203" r="2" fill="#fff" opacity="0.8" />
      <circle cx="162" cy="192" r="35" fill="none" stroke={INK} strokeWidth="9" />
      <circle cx="240" cy="192" r="35" fill="none" stroke={INK} strokeWidth="9" />
      <path d="M195 187 Q201 177 207 187" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <path d="M127 186 L98 176" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <path d="M275 186 L304 176" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <path d="M140 176 A25 25 0 0 1 158 166" fill="none" stroke="#fff" strokeOpacity="0.9" strokeWidth="5" strokeLinecap="round" />
      <path d="M218 176 A25 25 0 0 1 236 166" fill="none" stroke="#fff" strokeOpacity="0.9" strokeWidth="5" strokeLinecap="round" />
      <path d="M181 242 C186 266 216 266 221 242 Z" fill={INK} />
      <path d="M190 255 C195 262 207 262 212 255 C206 250 196 250 190 255 Z" fill="#ff8db8" />

      {/* Ring, front half, with a highlight along its top edge, and a small moon riding on it. */}
      <g transform="rotate(-12 200 248)">
        <path d="M12 248 A188 48 0 0 0 388 248" fill="none" stroke={`url(#${u("ring")})`} strokeWidth="22" />
        <path d="M30 252 A176 40 0 0 0 370 252" fill="none" stroke="#fff8c4" strokeOpacity="0.85" strokeWidth="4" strokeLinecap="round" transform="translate(0 -6)" />
        <circle cx="352" cy="276" r="17" fill={`url(#${u("moon")})`} />
        <ellipse cx="346" cy="270" rx="6" ry="3.6" fill="#fff" opacity="0.8" />
      </g>
    </svg>
  );
}

/** A four-point sparkle: "AI". */
export function Sparkle({ id = "sparkle", className, style }: ArtProps) {
  const u = (s: string) => `${id}-${s}`;
  const star = "M60 6 C66 40 80 54 114 60 C80 66 66 80 60 114 C54 80 40 66 6 60 C40 54 54 40 60 6 Z";
  return (
    <svg viewBox="0 0 124 124" className={cx("overflow-visible", className)} style={style} aria-hidden>
      <defs>
        <radialGradient id={u("f")} cx="0.38" cy="0.32" r="0.7">
          <stop offset="0" stopColor="#fff8b8" />
          <stop offset="0.5" stopColor="#ffe03b" />
          <stop offset="1" stopColor="#ffbf00" />
        </radialGradient>
      </defs>
      <path d={star} fill="#d99400" transform="translate(3 5)" />
      <path d={star} fill={`url(#${u("f")})`} />
      <ellipse cx="52" cy="44" rx="7" ry="13" transform="rotate(35 52 44)" fill="#fff" opacity="0.7" />
      <g transform="translate(92 4) scale(0.26)">
        <path d={star} fill="#d99400" transform="translate(4 6)" />
        <path d={star} fill={`url(#${u("f")})`} />
      </g>
    </svg>
  );
}

/** A glossy chat bubble: an AI answer. */
export function ChatBubble({ id = "bubble", className, style }: ArtProps) {
  const u = (s: string) => `${id}-${s}`;
  const shape = "M48 12 H92 A36 36 0 0 1 128 48 V54 A36 36 0 0 1 92 90 H60 L30 110 L38 86 A36 36 0 0 1 12 54 V48 A36 36 0 0 1 48 12 Z";
  return (
    <svg viewBox="0 0 140 124" className={cx("overflow-visible", className)} style={style} aria-hidden>
      <defs>
        <radialGradient id={u("f")} cx="0.34" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#ffe0f6" />
          <stop offset="0.45" stopColor="#ffa9ea" />
          <stop offset="1" stopColor="#f77ad6" />
        </radialGradient>
      </defs>
      <path d={shape} fill="#d955b8" transform="translate(4 6)" />
      <path d={shape} fill={`url(#${u("f")})`} />
      <ellipse cx="44" cy="27" rx="17" ry="6.5" transform="rotate(-18 44 27)" fill="#fff" opacity="0.75" />
      {[46, 70, 94].map((x) => (
        <g key={x}>
          <circle cx={x} cy="54" r="8" fill="#d955b8" opacity="0.45" transform="translate(0 2.5)" />
          <circle cx={x} cy="54" r="8" fill="#fff" />
        </g>
      ))}
    </svg>
  );
}

/** A magnifying glass: research. */
export function Magnifier({ id = "magnifier", className, style }: ArtProps) {
  const u = (s: string) => `${id}-${s}`;
  return (
    <svg viewBox="0 0 140 140" className={cx("overflow-visible", className)} style={style} aria-hidden>
      <defs>
        <linearGradient id={u("ring")} x1="0.15" y1="0.1" x2="0.85" y2="0.95">
          <stop offset="0" stopColor="#a9baff" />
          <stop offset="0.5" stopColor="#5d7dff" />
          <stop offset="1" stopColor="#3348cc" />
        </linearGradient>
        <radialGradient id={u("glass")} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#c9d5ff" stopOpacity="0.7" />
        </radialGradient>
        <linearGradient id={u("handle")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a4a50" />
          <stop offset="1" stopColor={INK} />
        </linearGradient>
      </defs>
      <path d="M88 88 L121 121" stroke="#000" strokeOpacity="0.18" strokeWidth="24" strokeLinecap="round" transform="translate(3 5)" />
      <path d="M88 88 L121 121" stroke={`url(#${u("handle")})`} strokeWidth="24" strokeLinecap="round" />
      <path d="M92 86 L116 110" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="5" strokeLinecap="round" />
      <circle cx="58" cy="58" r="40" fill="none" stroke="#2c3fb8" strokeWidth="17" transform="translate(3 4)" />
      <circle cx="58" cy="58" r="33" fill={`url(#${u("glass")})`} />
      <circle cx="58" cy="58" r="40" fill="none" stroke={`url(#${u("ring")})`} strokeWidth="17" />
      <path d="M30 44 A31 31 0 0 1 46 26" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="5" strokeLinecap="round" />
      <path d="M44 52 A16 16 0 0 1 56 41" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

/** A medal with a star: being recommended. */
export function Medal({ id = "medal", className, style }: ArtProps) {
  const u = (s: string) => `${id}-${s}`;
  const star = "M60 64 L66.5 77 L81 79 L70.5 89 L73 103.5 L60 96.5 L47 103.5 L49.5 89 L39 79 L53.5 77 Z";
  return (
    <svg viewBox="0 0 120 140" className={cx("overflow-visible", className)} style={style} aria-hidden>
      <defs>
        <radialGradient id={u("coin")} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff6a8" />
          <stop offset="0.5" stopColor="#ffd61c" />
          <stop offset="1" stopColor="#eea400" />
        </radialGradient>
      </defs>
      <path d="M30 6 H56 L70 56 H48 Z" fill="#e86ccc" />
      <path d="M90 6 H64 L50 56 H72 Z" fill="#4d68f2" />
      <path d="M64 6 H90 L86 20 H60 Z" fill="#7b94ff" />
      <circle cx="60" cy="86" r="42" fill="#d18f00" transform="translate(3 5)" />
      <circle cx="60" cy="86" r="42" fill={`url(#${u("coin")})`} />
      <circle cx="60" cy="86" r="31" fill="none" stroke="#e0a000" strokeWidth="4" />
      <path d={star} fill="#c98400" transform="translate(1.5 2.5)" />
      <path d={star} fill="#fff4a3" />
      <ellipse cx="42" cy="66" rx="12" ry="6" transform="rotate(-35 42 66)" fill="#fff" opacity="0.65" />
    </svg>
  );
}

/** Three rounded bars: measurement. */
export function Bars({ id = "bars", className, style }: ArtProps) {
  const u = (s: string) => `${id}-${s}`;
  const bars = [
    { x: 14, h: 52, a: "#ffd6f4", b: "#f77ad6", d: "#d955b8" },
    { x: 52, h: 80, a: "#b8c6ff", b: "#4d68f2", d: "#2c3fb8" },
    { x: 90, h: 106, a: "#fff6a8", b: "#ffc800", d: "#d18f00" },
  ];
  return (
    <svg viewBox="0 0 136 128" className={cx("overflow-visible", className)} style={style} aria-hidden>
      <defs>
        {bars.map((b, i) => (
          <linearGradient key={i} id={u(`g${i}`)} x1="0" y1="0" x2="1" y2="0.3">
            <stop offset="0" stopColor={b.a} />
            <stop offset="1" stopColor={b.b} />
          </linearGradient>
        ))}
      </defs>
      <ellipse cx="68" cy="122" rx="62" ry="5" fill={INK} opacity="0.12" />
      {bars.map((b, i) => (
        <g key={i}>
          <rect x={b.x + 3} y={118 - b.h + 4} width="30" height={b.h} rx="15" fill={b.d} />
          <rect x={b.x} y={118 - b.h} width="30" height={b.h} rx="15" fill={`url(#${u(`g${i}`)})`} />
          <rect x={b.x + 7} y={118 - b.h + 8} width="6" height={Math.max(10, b.h * 0.42)} rx="3" fill="#fff" opacity="0.55" />
        </g>
      ))}
    </svg>
  );
}

/** A round tick badge: named in the answer. */
export function CheckBadge({ id = "check", className, style }: ArtProps) {
  const u = (s: string) => `${id}-${s}`;
  return (
    <svg viewBox="0 0 120 120" className={cx("overflow-visible", className)} style={style} aria-hidden>
      <defs>
        <radialGradient id={u("f")} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#d4fbe6" />
          <stop offset="0.5" stopColor="#86ebb7" />
          <stop offset="1" stopColor="#38b37a" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="48" fill="#2b9a66" transform="translate(3 5)" />
      <circle cx="60" cy="60" r="48" fill={`url(#${u("f")})`} />
      <path d="M38 61 L53 76 L84 44" fill="none" stroke="#1f7a50" strokeOpacity="0.5" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" transform="translate(1.5 3)" />
      <path d="M38 61 L53 76 L84 44" fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="40" cy="34" rx="13" ry="7" transform="rotate(-35 40 34)" fill="#fff" opacity="0.7" />
    </svg>
  );
}

/** Another world: a small planet with a ring. */
export function MiniPlanet({ id = "planet", className, style, tone = "tangerine" }: ArtProps & { tone?: "tangerine" | "bubble" | "mint" }) {
  const u = (s: string) => `${id}-${s}`;
  const tones = { tangerine: ["#ffe2bd", "#ff9f2e", "#d9700a"], bubble: ["#ffe3f7", "#ffa9ea", "#e86ccc"], mint: ["#dcfdeb", "#86ebb7", "#38b37a"] }[tone];
  return (
    <svg viewBox="0 0 140 110" className={cx("overflow-visible", className)} style={style} aria-hidden>
      <defs>
        <radialGradient id={u("f")} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor={tones[0]} />
          <stop offset="0.55" stopColor={tones[1]} />
          <stop offset="1" stopColor={tones[2]} />
        </radialGradient>
      </defs>
      <g transform="rotate(-16 70 58)">
        <path d="M8 58 A62 16 0 0 1 132 58" fill="none" stroke="#c98d00" strokeWidth="8" />
      </g>
      <circle cx="70" cy="54" r="36" fill={`url(#${u("f")})`} />
      <ellipse cx="56" cy="38" rx="12" ry="7" transform="rotate(-30 56 38)" fill="#fff" opacity="0.7" />
      <g transform="rotate(-16 70 58)">
        <path d="M8 58 A62 16 0 0 0 132 58" fill="none" stroke="#ffd61c" strokeWidth="8" />
      </g>
    </svg>
  );
}

/** Faint dashed orbits behind a hero. Pure decoration, painted once. */
export function Orbits({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1000 1000" className={className} fill="none" aria-hidden>
      {[150, 255, 360, 470].map((r) => (
        <circle key={r} cx="500" cy="500" r={r} stroke="var(--color-orbit)" strokeWidth="1.3" strokeDasharray="3 8" vectorEffect="non-scaling-stroke" />
      ))}
      <ellipse cx="500" cy="500" rx="470" ry="180" stroke="var(--color-orbit)" strokeWidth="1.3" strokeDasharray="3 8" vectorEffect="non-scaling-stroke" />
      <ellipse cx="500" cy="500" rx="200" ry="470" stroke="var(--color-orbit)" strokeWidth="1.3" strokeDasharray="3 8" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
