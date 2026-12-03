import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { JourneySteps } from "@/components/journey";
import { InvestigationForm } from "./form";

export const metadata: Metadata = { title: "Start your investigation", description: "Enter your business and see which competitors AI recommends instead of you." };

export default async function InvestigatePage({ searchParams }: { searchParams: Promise<{ url?: string }> }) {
  const { url } = await searchParams;
  return (
    <PageShell>
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
        <JourneySteps current={0} />
        <h1 className="mt-10 text-[2.25rem] font-medium leading-tight tracking-tight sm:text-5xl">Tell us about <span className="serif-accent text-violet">your business</span></h1>
        <p className="mt-4 text-[17px] leading-relaxed text-muted">We use this to ask AI the same questions your buyers ask. The free preview takes a few minutes. No account needed.</p>
        <div className="mt-10 rounded-[26px] border border-line bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-8">
          <InvestigationForm initialUrl={typeof url === "string" ? url.slice(0, 2048) : ""} />
        </div>
      </div>
    </PageShell>
  );
}
