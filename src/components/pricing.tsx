import Link from "next/link";
import { PACKAGE_LIST } from "@/lib/packages";
import { btnClass, cx } from "./ui";

const ICONS = [
  // question, competitors, evidence, sources, ranking, calendar, document
  "M8 13.5a5.5 5.5 0 1 0-4.9-3l-.6 2.5 2.5-.6A5.5 5.5 0 0 0 8 13.5Z",
  "M5.5 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm5 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM2 13c0-2 1.6-3.5 3.5-3.5S9 11 9 13m-.5-2.6A3.4 3.4 0 0 1 10.5 9.5C12.4 9.5 14 11 14 13",
  "M4 2.5h6l2.5 2.5v8.5H4zM9.5 2.5V5H12M6 8h4M6 10.5h4",
  "M6.5 9.5a2.5 2.5 0 0 0 3.5 0l2-2a2.5 2.5 0 0 0-3.5-3.5l-.5.5M9.5 6.5a2.5 2.5 0 0 0-3.5 0l-2 2a2.5 2.5 0 0 0 3.5 3.5l.5-.5",
  "M3 13V9m3.3 4V6m3.4 7V8m3.3 5V3",
  "M3 4.5h10v8.5H3zM3 7h10M5.5 3v3M10.5 3v3",
  "M4 2.5h8v11H4zM6 5.5h4M6 8h4M6 10.5h2",
];

function Icon({ i, className }: { i: number; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cx("size-4 flex-none", className)} aria-hidden>
      <path d={ICONS[i % ICONS.length]} fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PricingCards({ cta = "Start with a free preview", href = "/investigate" }: { cta?: string; href?: string }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3 lg:items-stretch lg:pt-4">
      {PACKAGE_LIST.map((p, idx) => {
        const featured = p.id === "agency";
        return (
          <div
            key={p.id}
            data-reveal={String(idx * 80)}
            className={cx(
              "flex flex-col rounded-[26px] p-7 sm:p-8",
              featured ? "bg-ink text-white shadow-[var(--shadow-float)] lg:-my-4 lg:py-11" : "border border-line bg-surface shadow-[var(--shadow-soft)]",
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xl font-medium tracking-tight">{p.name}</h3>
              {featured && <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-medium text-brand-ink">Most popular</span>}
            </div>
            <p className={cx("mt-1.5 text-sm", featured ? "text-white/60" : "text-subtle")}>{p.bestFor}</p>
            <p className="mt-8 flex items-baseline">
              <span className={cx("mr-0.5 self-start pt-2 text-lg", featured ? "text-white/70" : "text-muted")}>$</span>
              <span className={cx("text-[3.25rem] font-medium leading-none tracking-tight tabular-nums", featured && "text-brand")}>{p.priceUsd}</span>
              <span className={cx("ml-2 text-sm", featured ? "text-white/60" : "text-subtle")}>one-time</span>
            </p>
            <p className={cx("mt-3 text-sm", featured ? "text-white/70" : "text-muted")}>{p.blurb}</p>
            <ul className={cx("mt-7 flex-1 space-y-3.5 border-t pt-7", featured ? "border-white/10" : "border-line")}>
              {p.includes.map((item, i) => (
                <li key={item} className={cx("flex gap-3 text-sm", featured ? "text-white/85" : "text-muted")}>
                  <Icon i={i} className={cx("mt-0.5", featured ? "text-brand" : "text-fg")} />
                  {item}
                </li>
              ))}
            </ul>
            <Link href={href} className={btnClass({ variant: featured ? "brand" : "primary", size: "lg", className: "mt-9 w-full" })}>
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
    <ul className="mx-auto mt-12 flex max-w-3xl flex-wrap justify-center gap-2 text-sm text-muted">
      {["Pay by card or crypto", "Re-check included in every report", "Refund if we find no opportunities", "No subscription, no account"].map((t) => (
        <li key={t} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5">
          <span className="size-1.5 rounded-full bg-brand ring-2 ring-brand/30" />
          {t}
        </li>
      ))}
    </ul>
  );
}
