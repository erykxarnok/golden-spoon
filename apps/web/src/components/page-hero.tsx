import type { ReactNode } from "react";
import { SectionHeading, cx, type Tone } from "./ui";

/** Top of an inner page: a label, the page title and a short paragraph on a plain white page. */
export function PageHero({
  eyebrow,
  title,
  sub,
  center,
  children,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  sub?: ReactNode;
  center?: boolean;
  dot?: Tone;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cx("relative", className)}>
      <div className="relative mx-auto max-w-[1240px] px-4 pb-14 pt-12 sm:px-6 sm:pb-16 sm:pt-20">
        <SectionHeading as="h1" eyebrow={eyebrow} title={title} sub={sub} center={center} />
        {children}
      </div>
    </section>
  );
}
