import { FAQ } from "@/lib/faq";

export function FaqList({ limit }: { limit?: number }) {
  return (
    <div className="space-y-3">
      {FAQ.slice(0, limit).map((f) => (
        <details key={f.q} className="smooth group rounded-[16px] bg-surface-2 transition-colors duration-150 open:bg-surface open:ring-2 open:ring-fg">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-[16px] px-5 py-5 text-left font-display text-[16px] font-medium tracking-[-0.005em] text-fg sm:px-6 sm:text-[17px] [&::-webkit-details-marker]:hidden">
            {f.q}
            <span className="grid size-9 flex-none place-items-center rounded-full bg-surface-3 text-fg transition-colors duration-150 group-open:bg-ink group-open:text-white" aria-hidden>
              <svg viewBox="0 0 16 16" className="size-3.5 transition-transform duration-200 ease-out group-open:rotate-45">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
              </svg>
            </span>
          </summary>
          <p className="max-w-2xl px-5 pb-6 pr-12 text-[15px] leading-relaxed text-muted sm:px-6">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
