import type { ReactNode } from "react";
import { SectionHeading, cx, type Tone } from "./ui";
import { Orbits } from "./art";

/**
 * Top of an inner page: the page title over faint dashed orbits, with clay pieces beside it on wide screens.
 * The pieces are decorative and hidden below `lg`, where the title needs the whole width.
 */
export function PageHero({
  eyebrow,
  title,
  sub,
  center,
  dot,
  art,
  artLeft,
  children,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  sub?: ReactNode;
  center?: boolean;
  dot?: Tone;
  /** Shown on the right. */
  art?: ReactNode;
  /** Shown on the left; for centred titles. */
  artLeft?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cx("relative isolate overflow-clip", className)}>
      <Orbits
        className={cx(
          "pointer-events-none absolute -z-10 w-[min(1100px,170%)]",
          center ? "left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2" : "right-[-28%] top-[44%] -translate-y-1/2 sm:right-[-14%] lg:right-[-6%]",
        )}
      />
      <div className="relative mx-auto max-w-[1240px] px-4 pb-14 pt-12 sm:px-6 sm:pb-16 sm:pt-20">
        <div className="relative">
          <SectionHeading as="h1" eyebrow={eyebrow} title={title} sub={sub} center={center} dot={dot} />
          {art && (
            <div aria-hidden className={cx("pointer-events-none absolute top-1/2 hidden -translate-y-1/2 lg:block", center ? "right-0 w-[180px] xl:right-6" : "right-2 w-[min(28%,300px)] xl:right-10")}>
              {art}
            </div>
          )}
          {artLeft && (
            <div aria-hidden className="pointer-events-none absolute left-0 top-1/2 hidden w-[180px] -translate-y-1/2 lg:block xl:left-6">
              {artLeft}
            </div>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
