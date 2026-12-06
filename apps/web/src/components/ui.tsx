import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

type BtnProps = { variant?: "primary" | "brand" | "secondary" | "outline" | "ghost" | "inverse"; size?: "sm" | "md" | "lg" | "xl"; className?: string };
// Tailwind 4 moves and scales with the `translate` and `scale` properties, so those are what we transition.
const btnBase =
  "group/btn inline-flex select-none items-center justify-center gap-2 rounded-[10px] font-display tracking-normal whitespace-nowrap transition-[background-color,border-color,color,box-shadow,scale] duration-150 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";
const btnVariant = {
  /** Near-black button with white text: the main action. */
  primary: "bg-ink text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.12)] hover:bg-ink-2",
  /** White button: the main action on the near-black panels. */
  brand: "bg-white text-ink hover:bg-surface-3",
  /** Grey button. */
  secondary: "bg-pill text-fg hover:bg-pill-hover",
  /** White button with a hairline border, for a second action next to the main one. */
  outline: "border border-line-strong bg-white text-fg shadow-[var(--shadow-soft)] hover:border-field hover:bg-surface-2",
  ghost: "text-muted hover:bg-pill hover:text-fg",
  /** Outline on dark panels. */
  inverse: "border border-white/20 bg-white/[0.06] text-white hover:border-white/35 hover:bg-white/[0.12]",
};
const btnSize = { sm: "h-9 px-3.5 text-[13.5px]", md: "h-10 px-4 text-[14.5px]", lg: "h-12 px-6 text-[15px]", xl: "h-14 px-7 text-[16.5px] rounded-[12px]" };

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

/** Small chevron (›) that nudges right when its button or link is hovered. */
export function Arrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={cx("size-3.5 flex-none transition-[translate] duration-150 ease-out group-hover/btn:translate-x-0.5 group-hover/link:translate-x-0.5", className)}
      aria-hidden
    >
      <path d="M6 3.75 10.25 8 6 12.25" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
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

/** Small grey label above a heading. `dot` is kept for callers; the label is monochrome. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string; dot?: Tone }) {
  return (
    <p data-eyebrow className={cx("mb-4 inline-flex h-6 items-center rounded-[6px] bg-pill px-2 text-[12px] font-medium text-muted", className)}>
      {children}
    </p>
  );
}

/** Section title. Use `as="h1"` for the title of a page. `aside` puts text and actions in a right-hand column. */
export function SectionHeading({
  eyebrow,
  title,
  sub,
  center,
  as: Tag = "h2",
  aside,
}: {
  eyebrow?: string;
  title: ReactNode;
  sub?: ReactNode;
  center?: boolean;
  as?: "h1" | "h2";
  dot?: Tone;
  aside?: ReactNode;
}) {
  const heading = (
    <div className={cx("max-w-3xl", center && "mx-auto text-center")}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Tag
        className={cx(
          // Phone sizes follow the viewport so a long word ("recommendations") still fits a 320px screen;
          // `break-words` only splits a word that cannot fit on a line of its own.
          "break-words font-display text-fg",
          Tag === "h1"
            ? "text-[clamp(2.2rem,10.5vw,2.9rem)] leading-[1.02] tracking-[-0.02em] sm:text-[3.75rem] lg:text-[4.25rem]"
            : "text-[clamp(1.95rem,9vw,2.3rem)] leading-[1.04] tracking-[-0.02em] sm:text-[3rem]",
        )}
      >
        {title}
      </Tag>
      {sub && <p className={cx("mt-5 max-w-xl text-pretty text-[15.5px] leading-relaxed text-muted sm:text-[16.5px]", center && "mx-auto")}>{sub}</p>}
    </div>
  );
  if (!aside) return heading;
  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
      {heading}
      <div className="text-[15.5px] leading-relaxed text-muted sm:text-[16.5px] lg:pb-1">{aside}</div>
    </div>
  );
}

/** A flat grey frame that holds product views and white cards. */
export function Frame({ className, children, ...rest }: ComponentProps<"div">) {
  return (
    <div className={cx("rounded-[var(--radius-panel)] bg-surface-2 p-3 sm:p-6 lg:p-8", className)} {...rest}>
      {children}
    </div>
  );
}

/** A grey cell with a small view inside, and its title and text underneath. */
export function Cell({ title, children, text, extra, className }: { title: string; text: ReactNode; children: ReactNode; extra?: ReactNode; className?: string }) {
  return (
    <div className={cx("flex min-w-0 flex-col", className)}>
      <div className="grid h-[230px] grid-cols-[minmax(0,1fr)] place-items-center overflow-hidden rounded-[var(--radius-card)] bg-surface-2 p-5 sm:h-[250px] sm:p-7">{children}</div>
      <h3 className="mt-4 font-display text-[15.5px] tracking-normal text-fg">{title}</h3>
      <p className="mt-1 max-w-md text-[14px] leading-relaxed text-muted">{text}</p>
      {extra && <div className="mt-3">{extra}</div>}
    </div>
  );
}

const STICKER = { sun: "bg-ink text-white", bubble: "bg-ink text-white", sky: "bg-ink text-white", mint: "bg-ink text-white", ink: "bg-ink text-white" } as const;

/** A small dark label on a card: "Start here", "Recommended". */
export function Sticker({ children, tone = "sun", className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return <span className={cx("inline-flex h-6 items-center rounded-[7px] px-2.5 text-[12px] font-medium", STICKER[tone], className)}>{children}</span>;
}

/** Light grey band at the end of a page: one line of text and the next step. */
export function CtaBand({ text, children, className }: { text: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cx("highlight mt-16 flex flex-col items-start gap-5 rounded-[var(--radius-card)] p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9", className)}>
      <p className="max-w-xl font-display text-[1.5rem] leading-snug tracking-[-0.01em] text-fg">{text}</p>
      <div className="flex flex-wrap gap-2.5">{children}</div>
    </div>
  );
}

const KIND = {
  observed: { label: "Observed", cls: "border-info/25 bg-info/[0.06] text-info" },
  calculated: { label: "Calculated", cls: "border-accent/25 bg-accent/[0.07] text-accent" },
  interpretation: { label: "AI interpretation", cls: "border-warn/30 bg-warn/[0.07] text-warn" },
  recommendation: { label: "Recommendation", cls: "border-ink bg-ink text-white" },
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
      <p className={cx("font-display text-[15px] font-medium tracking-[-0.005em]", text[tone])}>{title}</p>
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
      <p className="mt-1 font-display text-4xl font-light tracking-[-0.01em] text-fg">{value}</p>
      {hint && <p className="mt-1 text-xs text-subtle">{hint}</p>}
    </div>
  );
}
