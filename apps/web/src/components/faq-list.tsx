import { FAQ } from "@/lib/faq";

export function FaqList({ limit }: { limit?: number }) {
  return (
    <div className="space-y-2">
      {FAQ.slice(0, limit).map((f) => (
        <details key={f.q} className="smooth group rounded-[14px] bg-surface-2">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-[14px] px-5 py-4 text-left font-display text-[15px] tracking-normal text-fg sm:px-6 sm:text-[15.5px] [&::-webkit-details-marker]:hidden">
            {f.q}
            <span className="grid size-7 flex-none place-items-center rounded-full bg-white text-fg shadow-[var(--shadow-soft)]" aria-hidden>
              <svg viewBox="0 0 16 16" className="size-3 transition-transform duration-200 ease-out group-open:rotate-45">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
              </svg>
            </span>
          </summary>
          <p className="max-w-2xl px-5 pb-5 pr-12 text-[14.5px] leading-relaxed text-muted sm:px-6">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
