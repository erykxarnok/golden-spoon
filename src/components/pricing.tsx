import Link from "next/link";
import { PACKAGE_LIST } from "@/lib/packages";
import { btnClass, cx } from "./ui";

export function PricingCards({ cta = "Start with a free preview", href = "/investigate" }: { cta?: string; href?: string }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {PACKAGE_LIST.map((p) => {
        const featured = p.id === "agency";
        return (
          <div key={p.id} className={cx("flex flex-col rounded-[var(--radius-card)] border p-6 sm:p-7", featured ? "border-lime/50 bg-surface-2" : "border-line bg-surface")}>
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold">{p.name}</h3>
              {featured && <span className="rounded-full bg-lime px-2 py-0.5 text-[11px] font-medium text-lime-ink">Most popular</span>}
            </div>
            <p className="mt-1 text-sm text-subtle">{p.bestFor}</p>
            <p className="mt-6 flex items-baseline gap-1.5">
              <span className="text-4xl font-semibold tracking-tight tabular-nums">${p.priceUsd}</span>
              <span className="text-sm text-subtle">one-time</span>
            </p>
            <p className="mt-2 text-sm text-muted">{p.blurb}</p>
            <ul className="mt-6 flex-1 space-y-3 border-t border-line pt-6">
              {p.includes.map((i) => (
                <li key={i} className="flex gap-3 text-sm text-muted">
                  <svg viewBox="0 0 16 16" className="mt-0.5 size-4 flex-none text-lime" aria-hidden>
                    <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {i}
                </li>
              ))}
            </ul>
            <Link href={href} className={btnClass({ variant: featured ? "primary" : "secondary", size: "lg", className: "mt-8 w-full" })}>
              {cta}
            </Link>
          </div>
        );
      })}
    </div>
  );
}

export function PricingNotes() {
  return (
    <ul className="mx-auto mt-8 grid max-w-3xl gap-2 text-center text-sm text-subtle sm:grid-cols-3">
      <li>Paid in crypto (USDC preferred)</li>
      <li>No subscription, no account</li>
      <li>Free preview before you pay</li>
    </ul>
  );
}
