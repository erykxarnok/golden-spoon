import { FAQ } from "@/lib/faq";

export function FaqList({ limit }: { limit?: number }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {FAQ.slice(0, limit).map((f) => (
        <details key={f.q} className="smooth group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left text-[15px] font-medium text-fg transition-colors hover:text-muted sm:text-base [&::-webkit-details-marker]:hidden">
            {f.q}
            <span className="grid size-7 flex-none place-items-center rounded-full border border-line-strong text-fg transition-colors group-open:border-fg group-open:bg-fg group-open:text-white" aria-hidden>
              <svg viewBox="0 0 16 16" className="size-3 transition-transform duration-200 ease-out group-open:rotate-45">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
            </span>
          </summary>
          <p className="max-w-2xl pb-6 pr-10 text-[15px] leading-relaxed text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
