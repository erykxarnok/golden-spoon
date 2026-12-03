import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { JourneySteps } from "@/components/journey";
import { Arrow, ButtonLink, Sticker } from "@/components/ui";
import { Magnifier, Orbits } from "@/components/art";
import { freeCheckOpen } from "@/lib/free-check";
import { InvestigationForm } from "./form";

export const metadata: Metadata = { title: "Start your investigation", description: "Enter your business and see which competitors AI recommends instead of you." };

/** Shown while Gemini is not configured, so visitors aren't sent through a form that can only fail. */
function CheckNotOpenYet() {
  return (
    <div>
      <Sticker>Opening soon</Sticker>
      <h2 className="mt-4 font-display text-[1.6rem] font-extrabold leading-tight tracking-[-0.025em]">The free check isn’t open yet</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">
        It will ask Google Gemini your buyers’ questions through the official Gemini API, and it opens as soon as that connection is live. If you’d like an AI visibility audit now, tell us about your business and we’ll reply with what we can do.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <ButtonLink href="/services?service=audit#enquire">
          Request an audit <Arrow />
        </ButtonLink>
        <ButtonLink href="/methodology" variant="outline">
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
      <div className="relative isolate overflow-clip">
        <Orbits className="pointer-events-none absolute left-1/2 top-[220px] -z-10 w-[min(1100px,180%)] -translate-x-1/2 -translate-y-1/2" />
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
        <JourneySteps current={0} />
        <div className="relative mt-10">
          <Magnifier id="inv-magnifier" className="pointer-events-none absolute -right-2 -top-8 hidden w-24 -rotate-12 sm:block" />
          <h1 className="max-w-[30rem] font-display text-[2.6rem] font-extrabold leading-[0.98] tracking-[-0.036em] sm:text-[3.6rem]">Tell us about your business</h1>
        </div>
        <p className="mt-5 text-[17px] leading-relaxed text-muted">We use this to ask AI the same questions your buyers ask. The free preview takes a few minutes. No account needed.</p>
        <div className="mt-10 rounded-[var(--radius-card)] bg-surface p-5 shadow-[var(--shadow-float)] ring-1 ring-line sm:p-8">
          {open ? <InvestigationForm /> : <CheckNotOpenYet />}
        </div>
      </div>
      </div>
    </PageShell>
  );
}
