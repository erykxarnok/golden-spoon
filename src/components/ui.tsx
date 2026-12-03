import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

type BtnProps = { variant?: "primary" | "brand" | "secondary" | "ghost"; size?: "sm" | "md" | "lg"; className?: string };
const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap";
const btnVariant = {
  primary: "bg-ink text-white hover:bg-ink-2 shadow-[0_1px_0_rgb(255_255_255/0.14)_inset,0_6px_18px_-6px_rgb(7_10_26/0.55)]",
  brand: "bg-brand text-brand-ink hover:bg-brand-dim shadow-[var(--shadow-glow)]",
  secondary: "border border-line-strong bg-surface text-fg hover:bg-surface-2",
  ghost: "text-muted hover:text-fg hover:bg-surface-2",
};
const btnSize = { sm: "h-9 px-4 text-[13px]", md: "h-11 px-5 text-sm", lg: "h-13 px-7 text-[15px]" };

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
  return <div className={cx("rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-soft)]", className)}>{children}</div>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted shadow-[var(--shadow-soft)]">
      <span className="size-1.5 rounded-full bg-violet ring-2 ring-violet/25" aria-hidden />
      {children}
    </p>
  );
}

export function SectionHeading({ eyebrow, title, sub, center }: { eyebrow?: string; title: ReactNode; sub?: ReactNode; center?: boolean }) {
  return (
    <div className={cx("max-w-2xl", center && "mx-auto text-center")}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="text-balance text-[2.1rem] font-medium leading-[1.08] tracking-tight text-fg sm:text-5xl">{title}</h2>
      {sub && <p className={cx("mt-5 text-pretty text-base leading-relaxed text-muted sm:text-[17px]", center && "mx-auto max-w-xl")}>{sub}</p>}
    </div>
  );
}

const KIND = {
  observed: { label: "Observed", cls: "border-info/25 bg-info/[0.06] text-info" },
  calculated: { label: "Calculated", cls: "border-brand bg-brand/35 text-brand-ink" },
  interpretation: { label: "AI interpretation", cls: "border-warn/30 bg-warn/[0.07] text-warn" },
  recommendation: { label: "Recommendation", cls: "border-ink/20 bg-ink text-white" },
} as const;

/** Labels every claim with its evidence type. */
export function KindBadge({ kind }: { kind: keyof typeof KIND }) {
  const k = KIND[kind];
  return <span className={cx("inline-flex h-5 items-center rounded-full border px-2 font-mono text-[10px] uppercase tracking-wider", k.cls)}>{k.label}</span>;
}

export function Badge({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "brand" | "danger" | "warn" }) {
  const tones = {
    default: "border-line-strong text-muted",
    brand: "border-brand bg-brand/30 text-brand-ink",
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
      <div className={cx("h-full rounded-full", tone === "brand" ? "bg-gradient-to-r from-violet to-brand" : "bg-line-strong")} style={{ width: `${w}%` }} />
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
