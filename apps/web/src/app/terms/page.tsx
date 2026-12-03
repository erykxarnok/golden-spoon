import type { Metadata } from "next";
import Link from "next/link";
import { F, LegalPage } from "@/components/legal";
import { paymentProcessors } from "@/lib/company";

export const metadata: Metadata = { title: "Terms of service" };
export const dynamic = "force-dynamic";

export default function Terms() {
  return (
    <LegalPage title="Terms of service">
      <p>
        These terms govern your use of Fifty Worlds, operated by <F k="legalName" />, <F k="address" /> (“we”). By starting an investigation or making a purchase you agree to them.
      </p>
      <h2>The service</h2>
      <p>
        Fifty Worlds asks Google Gemini buyer questions through the official Gemini API, analyses its answers and the sources they name, and produces reports with recommendations. The current version measures Gemini API answers only, without web search; it does not measure the consumer Gemini app or other AI assistants. A free preview is limited. Paid packages are one-time purchases described on the <Link href="/pricing">pricing page</Link>; included re-checks run automatically, or when you start them, within the period stated for your package.
      </p>
      <h2>Done-for-you services</h2>
      <p>
        Improvement projects, monthly visibility management and enterprise work are not sold through this website. Each is governed by a separate written proposal or agreement that sets out its scope, price, term and deliverables. Where that agreement conflicts with these terms, the agreement applies to that work. Prices shown on the <Link href="/services">services page</Link> are indicative ranges, not offers.
      </p>
      <h2>No guarantee of results</h2>
      <p>AI platforms change their answers over time and differ from their consumer apps. Our metrics describe a sample of answers at a point in time. Opportunity scores are a priority index, not a prediction. We do not guarantee that following our recommendations will cause any AI system to recommend you. The findings guarantee in our <Link href="/refunds">refund policy</Link> applies.</p>
      <h2>Your responsibilities</h2>
      <ul>
        <li>Submit only websites and businesses you are entitled to research, and accurate information.</li>
        <li>Do not use the service to harass, defame or unlawfully target any person or business, or to overload or attack any website.</li>
        <li>Keep your private access link confidential. Anyone with the link can view the investigation; replace the link if you think it was shared.</li>
        <li>Follow the rules of any third-party platform you act on (for example, review sites and communities) when carrying out recommendations.</li>
      </ul>
      <h2>Payment</h2>
      <p>
        Prices are in US dollars and paid by card or in cryptocurrency through {paymentProcessors() ?? <mark className="rounded-md bg-warn/15 px-1 font-medium text-[#7d4500]">[PAYMENT PROCESSORS]</mark>}. A report unlocks only after our server verifies the payment with the processor. For crypto payments, network fees and exchange-rate differences are your responsibility unless stated otherwise on the invoice, and underpaid invoices do not unlock a report until completed. Applicable sales tax or VAT may be added at checkout.
      </p>
      <h2>Refunds</h2>
      <p>
        See our <Link href="/refunds">refund policy</Link>.
      </p>
      <h2>Intellectual property</h2>
      <p>You may use your report for your own business and, with Agency or Growth packs, share it with your clients. Quoted AI answers remain subject to the respective providers’ terms. The Fifty Worlds software, design and methodology remain ours.</p>
      <h2>Limitation of liability</h2>
      <p>
        To the extent permitted by law, our total liability for any claim relating to the service is limited to the amount you paid for the relevant report. <F k="liabilityCarveOuts" />
      </p>
      <h2>Governing law</h2>
      <p>
        These terms are governed by the laws of <F k="jurisdiction" />. Disputes will be resolved in <F k="venue" />.
      </p>
      <h2>Contact</h2>
      <p>
        <F k="supportEmail" />
      </p>
    </LegalPage>
  );
}
