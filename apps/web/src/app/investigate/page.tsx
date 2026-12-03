import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { JourneySteps } from "@/components/journey";
import { ButtonLink } from "@/components/ui";
import { researchConnectors } from "@/lib/research/connectors";
import { InvestigationForm } from "./form";

export const metadata: Metadata = { title: "Start your investigation", description: "Enter your business and see which competitors AI recommends instead of you." };

/** Shown while no AI platform is configured, so visitors aren't sent through a form that can only fail. */
function CheckNotOpenYet() {
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">Opening soon</p>
      <h2 className="mt-3 text-xl font-medium tracking-tight">The free check isn’t open yet</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">
        We’re connecting it to ChatGPT, Claude, Gemini and Perplexity. If you’d like an AI visibility audit now, tell us about your business and we’ll reply with what we can do.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <ButtonLink href="/services?service=audit#enquire" variant="brand">
          Request an audit
        </ButtonLink>
        <ButtonLink href="/methodology" variant="secondary">
          How the check works
        </ButtonLink>
      </div>
    </div>
  );
}

export default async function InvestigatePage({ searchParams }: { searchParams: Promise<{ url?: string }> }) {
  const { url } = await searchParams;
  const open = researchConnectors().length > 0;
  return (
    <PageShell footerCta={open}>
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
        <JourneySteps current={0} />
        <h1 className="mt-10 text-[2.25rem] font-medium leading-tight tracking-tight sm:text-5xl">Tell us about <span className="serif-accent text-violet">your business</span></h1>
        <p className="mt-4 text-[17px] leading-relaxed text-muted">We use this to ask AI the same questions your buyers ask. The free preview takes a few minutes. No account needed.</p>
        <div className="mt-10 rounded-[26px] border border-line bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-8">
          {open ? <InvestigationForm initialUrl={typeof url === "string" ? url.slice(0, 2048) : ""} /> : <CheckNotOpenYet />}
        </div>
      </div>
    </PageShell>
  );
}
