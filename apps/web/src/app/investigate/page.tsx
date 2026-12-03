import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { JourneySteps } from "@/components/journey";
import { Arrow, ButtonLink } from "@/components/ui";
import { freeCheckOpen } from "@/lib/free-check";
import { InvestigationForm } from "./form";

export const metadata: Metadata = { title: "Start your investigation", description: "Enter your business and see which competitors AI recommends instead of you." };

/** Shown while Gemini is not configured, so visitors aren't sent through a form that can only fail. */
function CheckNotOpenYet() {
  return (
    <div>
      <p className="text-[13px] font-medium text-accent">Opening soon</p>
      <h2 className="mt-2 text-xl font-medium tracking-tight">The free check isn’t open yet</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">
        It will ask Google Gemini your buyers’ questions through the official Gemini API, and it opens as soon as that connection is live. If you’d like an AI visibility audit now, tell us about your business and we’ll reply with what we can do.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <ButtonLink href="/services?service=audit#enquire">
          Request an audit <Arrow />
        </ButtonLink>
        <ButtonLink href="/methodology" variant="secondary">
          How the check works
        </ButtonLink>
      </div>
    </div>
  );
}

// Static: served from the CDN and prefetched by links. Whether the check is open is decided at build time (redeploy
// after adding an AI key); the `?url=` prefill is read in the browser. No footer call to action: this page is the form.
export default function InvestigatePage() {
  const open = freeCheckOpen();
  return (
    <PageShell footerCta={false}>
      <div className="mx-auto max-w-2xl px-5 py-12 sm:px-6 sm:py-16">
        <JourneySteps current={0} />
        <h1 className="mt-10 text-[2.25rem] font-medium leading-[1.06] tracking-[-0.035em] sm:text-5xl">Tell us about your business</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-muted">We use this to ask AI the same questions your buyers ask. The free preview takes a few minutes. No account needed.</p>
        <div className="mt-10 rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-8">
          {open ? <InvestigationForm /> : <CheckNotOpenYet />}
        </div>
      </div>
    </PageShell>
  );
}
