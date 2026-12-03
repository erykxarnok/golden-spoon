import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

type BtnProps = { variant?: "primary" | "brand" | "secondary" | "ghost" | "inverse"; size?: "sm" | "md" | "lg"; className?: string };
const btnBase =
  "group/btn inline-flex select-none items-center justify-center gap-2 rounded-full font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap";
const btnVariant = {
  /** Ink on light surfaces: the default call to action. */
  primary: "bg-fg text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(11_11_15/0.2)] hover:bg-[#2a2a31]",
  /** Mint, for dark panels only. */
  brand: "bg-brand text-brand-ink hover:bg-brand-dim",
  secondary: "border border-line-strong bg-surface text-fg shadow-[var(--shadow-soft)] hover:border-[#babac2] hover:bg-surface-2",
  ghost: "text-muted hover:bg-surface-2 hover:text-fg",
  /** Outline on dark panels. */
  inverse: "border border-white/15 bg-white/[0.04] text-white hover:border-white/30 hover:bg-white/[0.09]",
};
const btnSize = { sm: "h-9 px-4 text-[13px]", md: "h-11 px-5 text-sm", lg: "h-12 px-6 text-[15px]" };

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

/** Arrow that nudges forward when its button or link is hovered. */
export function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cx("size-3.5 flex-none transition-transform duration-150 ease-out group-hover/btn:translate-x-0.5 group-hover/link:translate-x-0.5", className)} aria-hidden>
      <path d="M3 8h9.5M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx("mb-4 text-[13px] font-medium tracking-[-0.005em] text-accent", className)}>{children}</p>;
}

/** Section title. Use `as="h1"` for the title of a page. */
export function SectionHeading({ eyebrow, title, sub, center, as: Tag = "h2" }: { eyebrow?: string; title: ReactNode; sub?: ReactNode; center?: boolean; as?: "h1" | "h2" }) {
  return (
    <div className={cx("max-w-2xl", center && "mx-auto text-center")}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Tag
        className={cx(
          "font-medium text-fg",
          Tag === "h1" ? "text-[2.4rem] leading-[1.04] tracking-[-0.035em] sm:text-[3.4rem]" : "text-[1.9rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.6rem]",
        )}
      >
        {title}
      </Tag>
      {sub && <p className={cx("mt-5 text-pretty text-base leading-relaxed text-muted sm:text-[17px]", center && "mx-auto max-w-xl")}>{sub}</p>}
    </div>
  );
}

const KIND = {
  observed: { label: "Observed", cls: "border-info/25 bg-info/[0.06] text-info" },
  calculated: { label: "Calculated", cls: "border-accent/25 bg-accent/[0.07] text-accent" },
  interpretation: { label: "AI interpretation", cls: "border-warn/30 bg-warn/[0.07] text-warn" },
  recommendation: { label: "Recommendation", cls: "border-fg bg-fg text-white" },
} as const;

/** Labels every claim with its evidence type. */
export function KindBadge({ kind }: { kind: keyof typeof KIND }) {
  const k = KIND[kind];
  return <span className={cx("inline-flex h-5 items-center rounded-full border px-2 font-mono text-[10px] uppercase tracking-wider", k.cls)}>{k.label}</span>;
}

export function Badge({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "brand" | "danger" | "warn" }) {
  const tones = {
    default: "border-line-strong text-muted",
    brand: "border-accent/30 bg-accent/[0.07] text-accent",
    danger: "border-danger/40 text-danger bg-danger/5",
    warn: "border-warn/40 text-warn bg-warn/5",
  };
  return <span className={cx("inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-medium", tones[tone])}>{children}</span>;
}

export function Notice({ tone = "warn", title, children }: { tone?: "warn" | "danger" | "info"; title: string; children?: ReactNode }) {
  const tones = { warn: "border-warn/40 bg-warn/[0.06]", danger: "border-danger/40 bg-danger/[0.06]", info: "border-info/30 bg-info/[0.05]" };
  const text = { warn: "text-warn", danger: "text-danger", info: "text-info" };
  return (
    <div role="status" className={cx("rounded-xl border px-4 py-3", tones[tone])}>
      <p className={cx("text-sm font-semibold", text[tone])}>{title}</p>
      {children && <div className="mt-1 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function Bar({ value, max = 100, tone = "brand" }: { value: number; max?: number; tone?: "brand" | "muted" }) {
  const w = max === 0 ? 0 : Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3" role="presentation">
      <div className={cx("h-full rounded-full", tone === "brand" ? "bg-accent-fill" : "bg-line-strong")} style={{ width: `${w}%` }} />
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div>
      <p className="text-xs text-subtle">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums text-fg">{value}</p>
      {hint && <p className="mt-1 text-xs text-subtle">{hint}</p>}
    </div>
  );
}
