import { cx } from "./ui";

const STEPS = ["Your business", "Investigation", "Free preview", "Full report"];

export function JourneySteps({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-2 text-xs" aria-label="Progress">
      {STEPS.map((s, i) => (
        <li key={s} className="flex flex-1 flex-col gap-2" aria-current={i === current ? "step" : undefined}>
          <span className={cx("h-1.5 rounded-full", i < current ? "bg-ink" : i === current ? "bg-sky-deep" : "bg-surface-3")} />
          <span className={cx("hidden font-display font-semibold sm:block", i === current ? "text-fg" : "text-subtle")}>{s}</span>
        </li>
      ))}
    </ol>
  );
}
