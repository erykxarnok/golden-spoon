import type { Metadata } from "next";
import { PageShell } from "@/components/site";
import { FaqList } from "@/components/faq-list";
import { Arrow, ButtonLink, CtaBand } from "@/components/ui";
import { PageHero } from "@/components/page-hero";
import { ChatBubble } from "@/components/art";
import { freeCheckOpen } from "@/lib/free-check";

export const metadata: Metadata = { title: "FAQ", description: "How Fifty Worlds measures AI recommendations, what the reports contain, and how payment works." };

export default function FaqPage() {
  const open = freeCheckOpen();
  return (
    <PageShell>
      <PageHero eyebrow="FAQ" dot="sky" title="Frequently asked questions" art={<ChatBubble id="faq-bubble" className="w-[78%] rotate-[8deg]" />} />
      <div className="mx-auto max-w-[1240px] px-4 pb-24 sm:px-6">
        <div className="max-w-3xl">
          <FaqList />
          <CtaBand text={open ? "The fastest way to understand it is to see your own results." : "Still have a question? Tell us about your business and we’ll answer it."}>
            {open ? (
              <ButtonLink href="/investigate" size="lg" className="flex-none">
                Start free preview <Arrow />
              </ButtonLink>
            ) : (
              <ButtonLink href="/services#enquire" size="lg" className="flex-none">
                Talk to us <Arrow />
              </ButtonLink>
            )}
          </CtaBand>
        </div>
      </div>
    </PageShell>
  );
}
