// Small, monochrome product views for the grey cells on the marketing pages. They use the same fictional
// companies as the illustrative report (Northwind, Contoso, Fabrikam) and show no research results.
import type { ReactNode } from "react";
import { cx } from "./ui";

function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("w-full max-w-[340px] rounded-[14px] bg-surface p-4 text-left text-[12.5px] shadow-[var(--shadow-float)] ring-1 ring-line", className)}>{children}</div>;
}

function Row({ left, right, muted }: { left: ReactNode; right?: ReactNode; muted?: boolean }) {
  return (
    <div className={cx("flex items-center justify-between gap-3 rounded-[9px] px-2.5 py-2", muted ? "bg-surface-2 text-muted" : "bg-surface-2 text-fg")}>
      <span className="truncate">{left}</span>
      {right && <span className="flex-none">{right}</span>}
    </div>
  );
}

function Dot({ on }: { on?: boolean }) {
  return <span className={cx("inline-block size-1.5 rounded-full", on ? "bg-ink" : "bg-line-strong")} aria-hidden />;
}

/** A buyer question and whether "you" were named. */
export function QuestionMock() {
  return (
    <Card>
      <p className="font-medium text-fg">“Alternatives to Northwind Analytics?”</p>
      <div className="mt-3 space-y-1.5">
        <Row left="Contoso" right={<span className="text-subtle">#1</span>} />
        <Row left="Fabrikam" right={<span className="text-subtle">#2</span>} />
        <Row left={<span className="font-medium">You</span>} right={<span className="rounded-[6px] bg-ink px-1.5 py-0.5 text-[11px] text-white">#3</span>} />
      </div>
    </Card>
  );
}

/** How the brand is described. */
export function DescribeMock() {
  return (
    <Card>
      <p className="text-subtle">How Gemini describes you</p>
      <p className="mt-2 leading-relaxed text-fg">
        “A BI tool for <span className="rounded-[4px] bg-surface-3 px-1">small teams</span>, known for <span className="rounded-[4px] bg-surface-3 px-1">easy setup</span>.”
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {["Products", "Expertise", "Reputation"].map((t) => (
          <span key={t} className="rounded-[6px] bg-surface-2 px-2 py-1 text-[11.5px] text-muted ring-1 ring-line">
            {t}
          </span>
        ))}
      </div>
    </Card>
  );
}

/** The signals we improve, as a checklist. */
export function ChecklistMock({ items = ["Website explains each product", "Structured business information", "Independent reviews and lists"] }: { items?: string[] }) {
  return (
    <Card>
      <div className="space-y-1.5">
        {items.map((t, i) => (
          <Row
            key={t}
            left={t}
            muted={i === items.length - 1}
            right={
              <span className={cx("grid size-4 place-items-center rounded-[5px]", i < items.length - 1 ? "bg-ink text-white" : "ring-1 ring-line-strong")}>
                {i < items.length - 1 && (
                  <svg viewBox="0 0 12 12" className="size-2.5" aria-hidden>
                    <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
            }
          />
        ))}
      </div>
    </Card>
  );
}

/** Same questions, asked again on a schedule. */
export function RecheckMock() {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <p className="font-medium text-fg">Re-checks</p>
        <span className="text-subtle">same questions</span>
      </div>
      <div className="mt-3 space-y-1.5">
        <Row left="Baseline audit" right={<Dot on />} />
        <Row left="Re-check · day 30" right={<Dot />} muted />
        <Row left="Compare before and after" right={<Dot />} muted />
      </div>
    </Card>
  );
}

/** Who gets named, compared. */
export function CompetitorMock() {
  const rows = [
    ["Northwind", "92%"],
    ["Contoso", "70%"],
    ["Fabrikam", "52%"],
    ["You", "18%"],
  ] as const;
  return (
    <Card>
      <p className="text-subtle">Share of answers</p>
      <div className="mt-3 space-y-2">
        {rows.map(([n, w]) => (
          <div key={n} className="grid grid-cols-[72px_1fr] items-center gap-3">
            <span className={cx(n === "You" ? "font-medium text-fg" : "text-muted")}>{n}</span>
            <span className="h-1.5 overflow-hidden rounded-full bg-surface-3">
              <span className={cx("block h-full rounded-full", n === "You" ? "bg-sky-deep" : "bg-ink/70")} style={{ width: w }} />
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

/** One stored answer, as evidence. */
export function EvidenceMock() {
  return (
    <Card>
      <div className="flex items-center justify-between text-subtle">
        <span className="rounded-[6px] bg-surface-2 px-1.5 py-0.5 font-mono text-[10.5px]">gemini · answer</span>
        <span className="font-mono text-[10.5px]">stored</span>
      </div>
      <p className="mt-2.5 leading-relaxed text-muted">
        Popular choices include <span className="rounded-[4px] bg-surface-3 px-1 text-fg">Northwind</span> and <span className="rounded-[4px] bg-surface-3 px-1 text-fg">Contoso</span>. For lightweight dashboards…
      </p>
    </Card>
  );
}

/** Sources named in answers. */
export function SourcesMock() {
  return (
    <Card className="max-w-[280px]">
      <p className="text-subtle">Sources named</p>
      <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[11px]">
        {["g2.com", "reddit.com", "bestbi.example", "capterra.com"].map((s) => (
          <span key={s} className="rounded-[6px] bg-surface-2 px-2 py-1 text-fg ring-1 ring-line">
            {s}
          </span>
        ))}
      </div>
    </Card>
  );
}

/** The first fix, from the biggest gap. */
export function GapMock() {
  return (
    <Card>
      <p className="text-subtle">Your biggest gap</p>
      <p className="mt-1.5 font-medium leading-snug text-fg">Northwind is named instead of you for “Best BI tool for a growing startup?”</p>
      <div className="mt-3 rounded-[9px] bg-ink px-3 py-2 text-white">First: publish a comparison page</div>
    </Card>
  );
}

/** Whether you were mentioned, question by question. */
export function VisibilityMock() {
  const qs = [false, true, false, false, true, false];
  return (
    <Card>
      <div className="flex items-center justify-between">
        <p className="font-medium text-fg">Mentioned in answers</p>
        <span className="text-subtle">per question</span>
      </div>
      <div className="mt-3 grid grid-cols-6 gap-1.5">
        {qs.map((on, i) => (
          <span key={i} className={cx("h-8 rounded-[7px]", on ? "bg-ink" : "bg-surface-2 ring-1 ring-line")} />
        ))}
      </div>
      <p className="mt-3 text-muted">
        Position when named: <span className="font-medium text-fg">#3</span>
      </p>
    </Card>
  );
}
