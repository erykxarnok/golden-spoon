import { PageShell } from "./site";
import { Notice } from "./ui";
import { COMPANY_FIELDS, company, type CompanyField } from "@/lib/company";

/** A configured business detail, or a highlighted [PLACEHOLDER] when it is not set yet. */
export function F({ k, fallback }: { k: CompanyField; fallback?: string | null }) {
  const value = company(k) ?? fallback ?? null;
  if (value) return <>{value}</>;
  return <mark className="rounded-md bg-warn/15 px-1 font-medium text-[#7d4500]">[{COMPANY_FIELDS[k].label}]</mark>;
}

/** Shows the review banner until LEGAL_DOCS_APPROVED=true is set after a lawyer's review. */
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  const approved = process.env.LEGAL_DOCS_APPROVED === "true";
  return (
    <PageShell>
      <article className="prose-legal mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <p data-eyebrow className="mb-5 inline-flex h-8 items-center gap-2 rounded-full bg-pill px-3.5 font-display text-[13px] font-semibold tracking-[-0.01em] text-fg">
          <span className="size-2 rounded-full bg-ink" aria-hidden />
          Legal
        </p>
        <h1 className="font-display text-[2.6rem] font-extrabold leading-[0.98] tracking-[-0.036em] text-fg sm:text-[3.6rem]">{title}</h1>
        <p className="mt-4 text-sm text-subtle">
          Last updated: <F k="updated" />
        </p>
        {!approved && (
          <div className="mt-6">
            <Notice tone="warn" title="Draft pending legal review">
              Highlighted [placeholders] must be completed, and the whole document reviewed by a qualified lawyer for your jurisdiction, before launch. It does not claim compliance with any specific law.
            </Notice>
          </div>
        )}
        <div className="mt-8">{children}</div>
      </article>
    </PageShell>
  );
}
