import { FAQ } from "@/lib/faq";

export function FaqList({ limit }: { limit?: number }) {
  return (
    <div className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-surface">
      {FAQ.slice(0, limit).map((f) => (
        <details key={f.q} className="group px-5 sm:px-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-[15px] font-medium text-fg [&::-webkit-details-marker]:hidden">
            {f.q}
            <svg viewBox="0 0 16 16" className="size-4 flex-none text-subtle transition-transform group-open:rotate-45" aria-hidden>
              <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </summary>
          <p className="-mt-1 pb-5 text-sm leading-relaxed text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
