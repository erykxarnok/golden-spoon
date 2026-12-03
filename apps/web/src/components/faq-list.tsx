import { FAQ } from "@/lib/faq";

export function FaqList({ limit }: { limit?: number }) {
  return (
    <div className="space-y-2.5">
      {FAQ.slice(0, limit).map((f) => (
        <details key={f.q} className="group rounded-[18px] bg-surface-2 px-5 transition-colors open:bg-surface open:shadow-[var(--shadow-soft)] open:ring-1 open:ring-line sm:px-7">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-[15px] font-medium text-fg sm:text-base [&::-webkit-details-marker]:hidden">
            {f.q}
            <span className="grid size-8 flex-none place-items-center rounded-full bg-surface text-fg transition-colors group-open:bg-ink group-open:text-white" aria-hidden>
              <svg viewBox="0 0 16 16" className="size-3.5 transition-transform duration-200 group-open:rotate-45">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
          </summary>
          <p className="-mt-1 max-w-2xl pb-6 text-[15px] leading-relaxed text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
