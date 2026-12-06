import Link from "next/link";
import { PACKAGE_LIST } from "@/lib/packages";
import { Arrow, Sticker, btnClass, cx } from "./ui";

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
      <path d={ICONS[i % ICONS.length]} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PricingCards({ cta = "Start with a free preview", href = "/investigate" }: { cta?: string; href?: string }) {
  return (
    <div className="grid gap-3 lg:grid-cols-3 lg:items-stretch">
      {PACKAGE_LIST.map((p) => {
        // "Recommended" is our suggestion for most businesses, not a sales statistic.
        const featured = p.id === "agency";
        return (
          <div
            key={p.id}
            className={cx(
              "relative flex flex-col rounded-[var(--radius-card)] p-7 sm:p-8",
              featured ? "bg-surface shadow-[var(--shadow-float)] ring-2 ring-ink" : "bg-surface ring-1 ring-line",
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-[1.35rem] tracking-[-0.005em]">
                {p.name}
              </h3>
              {featured && <Sticker>Recommended</Sticker>}
            </div>
            <p className={"mt-2 text-sm text-subtle lg:min-h-10"}>{p.bestFor}</p>
            <p className="mt-8 flex items-baseline font-display">
              <span className={"mr-0.5 self-start pt-2 text-xl text-muted"}>$</span>
              <span className="text-[4rem] leading-none tracking-[-0.02em]">{p.priceUsd}</span>
              <span className={"ml-2 font-sans text-sm text-subtle"}>one-time</span>
            </p>
            <p className={"mt-4 text-sm leading-relaxed text-muted lg:min-h-10"}>{p.blurb}</p>
            <ul className={"mt-7 flex-1 space-y-3.5 border-t border-line pt-7"}>
              {p.includes.map((item, i) => (
                <li key={item} className={"flex gap-3 text-sm text-muted"}>
                  <Icon i={i} className={"mt-0.5 text-fg"} />
                  {item}
                </li>
              ))}
            </ul>
            <Link href={href} className={btnClass({ variant: featured ? "primary" : "outline", size: "lg", className: "mt-9 w-full" })}>
              {cta} <Arrow />
            </Link>
          </div>
        );
      })}
    </div>
  );
}

export function PricingNotes() {
  return (
    <ul className="mx-auto mt-10 flex max-w-4xl flex-wrap justify-center gap-2">
      {["Pay by card or crypto", "Re-check included in every report", "Refund if we find no opportunities", "No subscription, no account"].map((t) => (
        <li key={t} className="inline-flex h-9 items-center gap-2 rounded-[9px] bg-pill px-3.5 text-[13.5px] font-medium text-fg">
          <svg viewBox="0 0 12 12" className="size-3 text-fg" aria-hidden>
            <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {t}
        </li>
      ))}
    </ul>
  );
}
