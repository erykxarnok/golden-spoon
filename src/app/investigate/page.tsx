import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { JourneySteps } from "@/components/journey";
import { InvestigationForm } from "./form";

export const metadata: Metadata = { title: "Start your investigation", description: "Enter your business and see which competitors AI recommends instead of you." };

export default function InvestigatePage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
        <JourneySteps current={0} />
        <h1 className="mt-10 text-3xl font-semibold tracking-tight sm:text-4xl">Tell us about your business</h1>
        <p className="mt-3 text-muted">We use this to ask AI the same questions your buyers ask. The free preview takes a few minutes. No account needed.</p>
        <div className="mt-10">
          <InvestigationForm />
        </div>
      </div>
    </PageShell>
  );
}
