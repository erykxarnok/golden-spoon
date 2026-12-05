import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

type BtnProps = { variant?: "primary" | "brand" | "secondary" | "outline" | "ghost" | "inverse"; size?: "sm" | "md" | "lg" | "xl"; className?: string };
// Tailwind 4 moves and scales with the `translate` and `scale` properties, so those are what we transition.
const btnBase =
  "group/btn inline-flex select-none items-center justify-center gap-2 rounded-full font-display font-medium tracking-[-0.005em] whitespace-nowrap transition-[background-color,border-color,color,translate,scale,rotate] duration-150 ease-out hover:-translate-y-px active:translate-y-0 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";
const btnVariant = {
  /** White pill with dark text, like a lit-up button: the main action. On the golden card it turns ink (see .golden in globals.css). */
  primary: "btn-primary bg-fg text-ink hover:bg-white",
  /** Sun pill: the main action on raised panels. */
  brand: "bg-brand text-brand-ink hover:bg-brand-dim",
  /** Grey pill, like the navigation. */
  secondary: "bg-pill text-fg hover:bg-pill-hover",
  /** Thin outline, for a second action next to the main one. */
  outline: "btn-outline border-[1.5px] border-white/35 text-fg hover:border-fg hover:bg-fg hover:text-ink",
  ghost: "text-muted hover:bg-pill hover:text-fg",
  /** Outline on dark panels. */
  inverse: "border border-white/20 bg-white/[0.06] text-white hover:border-white/35 hover:bg-white/[0.12]",
};
const btnSize = { sm: "h-9 px-4 text-[13.5px]", md: "h-11 px-5 text-[15px]", lg: "h-[3.25rem] px-7 text-base", xl: "h-16 px-9 text-[19px]" };

export function btnClass({ variant = "primary", size = "md", className }: BtnProps = {}) {
  return cx(btnBase, btnVariant[variant], btnSize[size], className);
}

export function ButtonLink({ href, children, ...p }: BtnProps & { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={btnClass(p)}>
      {children}
    </Link>
  );
}

export function Button({ variant, size, className, ...rest }: BtnProps & ComponentProps<"button">) {
  return <button className={btnClass({ variant, size, className })} {...rest} />;
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("rounded-[var(--radius-card)] border border-line bg-surface", className)}>{children}</div>;
}

/** Up-right arrow (↗) that nudges outward when its button or link is hovered. */
export function Arrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={cx(
        "size-3.5 flex-none transition-[translate] duration-150 ease-out group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5",
        className,
      )}
      aria-hidden
    >
      <path d="M4.5 11.5 11.5 4.5M5.75 4.5h5.75v5.75" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Left or right arrow, for carousels and steppers. */
export function SideArrow({ dir = "right", className }: { dir?: "left" | "right"; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cx("size-6 flex-none", dir === "left" && "-scale-x-100", className)} aria-hidden>
      <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const DOT = { sun: "bg-sun-deep", bubble: "bg-bubble-deep", sky: "bg-sky", mint: "bg-mint", ink: "bg-fg" } as const;
export type Tone = keyof typeof DOT;

/** Grey pill above a heading, like the navigation pills. */
export function Eyebrow({ children, className, dot = "sun" }: { children: ReactNode; className?: string; dot?: Tone }) {
  return (
    <p data-eyebrow className={cx("mb-5 inline-flex h-8 items-center gap-2 rounded-full bg-pill px-3.5 font-display text-[13px] font-normal text-fg", className)}>
      <span className={cx("size-2 rounded-full", DOT[dot])} aria-hidden />
      {children}
    </p>
  );
}

/** Section title. Use `as="h1"` for the title of a page. */
export function SectionHeading({ eyebrow, title, sub, center, as: Tag = "h2", dot }: { eyebrow?: string; title: ReactNode; sub?: ReactNode; center?: boolean; as?: "h1" | "h2"; dot?: Tone }) {
  return (
    <div className={cx("max-w-3xl", center && "mx-auto text-center")}>
      {eyebrow && <Eyebrow dot={dot}>{eyebrow}</Eyebrow>}
      <Tag
        className={cx(
          // Phone sizes follow the viewport so a long word ("recommendations") still fits a 320px screen;
          // `break-words` only splits a word that cannot fit on a line of its own.
          "break-words font-display font-medium text-fg",
          Tag === "h1"
            ? "text-[clamp(2.1rem,11vw,2.9rem)] leading-[0.95] tracking-[-0.02em] sm:text-[4.3rem] lg:text-[5rem]"
            : "text-[clamp(1.9rem,9.4vw,2.3rem)] leading-[0.98] tracking-[-0.02em] sm:text-[3.25rem]",
        )}
      >
        {title}
      </Tag>
      {sub && <p className={cx("mt-6 text-pretty text-base leading-relaxed text-muted sm:text-lg", center && "mx-auto max-w-xl")}>{sub}</p>}
    </div>
  );
}

const STICKER = { sun: "bg-sun text-ink", bubble: "bg-bubble text-ink", sky: "bg-sky text-ink", mint: "bg-mint text-ink", ink: "bg-fg text-ink" } as const;

/** A small tilted label, like a sticker on a card: "Start here", "Recommended". */
export function Sticker({ children, tone = "sun", className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return <span className={cx("inline-flex h-7 -rotate-3 items-center rounded-full px-3 font-display text-[12.5px] font-medium tracking-[-0.01em]", STICKER[tone], className)}>{children}</span>;
}

/** Golden band at the end of a page: one line of text and the next step. */
export function CtaBand({ text, children, className }: { text: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cx("golden mt-16 flex flex-col items-start gap-5 rounded-[var(--radius-card)] p-7 sm:flex-row sm:items-center sm:justify-between sm:p-8", className)}>
      <p className="max-w-xl font-display text-[1.3rem] font-medium leading-snug tracking-[-0.01em] text-ink">{text}</p>
      <div className="flex flex-wrap gap-2.5">{children}</div>
    </div>
  );
}

const KIND = {
  observed: { label: "Observed", cls: "border-info/25 bg-info/[0.06] text-info" },
  calculated: { label: "Calculated", cls: "border-accent/25 bg-accent/[0.07] text-accent" },
  interpretation: { label: "AI interpretation", cls: "border-warn/30 bg-warn/[0.07] text-warn" },
  recommendation: { label: "Recommendation", cls: "border-fg bg-fg text-ink" },
} as const;

/** Labels every claim with its evidence type. */
export function KindBadge({ kind }: { kind: keyof typeof KIND }) {
  const k = KIND[kind];
  return <span className={cx("inline-flex h-6 items-center rounded-full border px-2.5 font-mono text-[10px]", k.cls)}>{k.label}</span>;
}

export function Badge({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "brand" | "danger" | "warn" }) {
  const tones = {
    default: "border-line-strong text-muted",
    brand: "border-accent/30 bg-accent/[0.07] text-accent",
    danger: "border-danger/40 text-danger bg-danger/5",
    warn: "border-warn/40 text-warn bg-warn/5",
  };
  // A 12px radius on a 24px badge is a full pill; if the text wraps on a phone, it becomes a rounded box instead of spilling out.
  return <span className={cx("inline-flex min-h-6 items-center rounded-[12px] border px-2.5 py-[3px] text-xs font-medium leading-tight", tones[tone])}>{children}</span>;
}

export function Notice({ tone = "warn", title, children }: { tone?: "warn" | "danger" | "info"; title: string; children?: ReactNode }) {
  const tones = { warn: "border-warn/35 bg-warn/[0.06]", danger: "border-danger/35 bg-danger/[0.06]", info: "border-info/25 bg-info/[0.05]" };
  const text = { warn: "text-warn", danger: "text-danger", info: "text-info" };
  return (
    <div role="status" className={cx("rounded-[20px] border px-5 py-4", tones[tone])}>
      <p className={cx("font-display text-[15px] font-medium tracking-[-0.01em]", text[tone])}>{title}</p>
      {children && <div className="mt-1 text-sm leading-relaxed text-muted">{children}</div>}
    </div>
  );
}

export function Bar({ value, max = 100, tone = "brand" }: { value: number; max?: number; tone?: "brand" | "muted" }) {
  const w = max === 0 ? 0 : Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-3" role="presentation">
      <div className={cx("h-full rounded-full", tone === "brand" ? "bg-sky-deep" : "bg-line-strong")} style={{ width: `${w}%` }} />
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div>
      <p className="text-xs text-subtle">{label}</p>
      <p className="mt-1 font-display text-4xl font-light tracking-[-0.02em] tabular-nums text-fg">{value}</p>
      {hint && <p className="mt-1 text-xs text-subtle">{hint}</p>}
    </div>
  );
}
