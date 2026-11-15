import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal";

export const metadata: Metadata = { title: "Terms of service" };

export default function Terms() {
  return (
    <LegalPage title="Terms of service" updated="[DATE]">
      <p>These terms govern your use of StealMySpot, operated by [LEGAL ENTITY NAME], [ADDRESS] (“we”). By starting an investigation or making a purchase you agree to them.</p>
      <h2>The service</h2>
      <p>StealMySpot queries third-party AI platforms through their official APIs, analyses their answers and the sources they cite, and produces reports with recommendations. A free preview is limited. Paid packages are one-time purchases described on the <Link href="/pricing">pricing page</Link>.</p>
      <h2>No guarantee of results</h2>
      <p>AI platforms change their answers over time and differ from their consumer apps. Our metrics describe a sample of answers at a point in time. Opportunity scores are a priority index, not a prediction. We do not guarantee that following our recommendations will cause any AI system to recommend you.</p>
      <h2>Your responsibilities</h2>
      <ul>
        <li>Submit only websites and businesses you are entitled to research, and accurate information.</li>
        <li>Do not use the service to harass, defame or unlawfully target any person or business, or to overload or attack any website.</li>
        <li>Keep your private access link confidential. Anyone with the link can view the investigation.</li>
        <li>Follow the rules of any third-party platform you act on (for example, review sites and communities) when carrying out recommendations.</li>
      </ul>
      <h2>Payment</h2>
      <p>Prices are in US dollars and paid in cryptocurrency through [PAYMENT PROCESSOR]. A report unlocks only after our server verifies the payment with the processor. Network fees and exchange-rate differences are your responsibility unless stated otherwise on the invoice. Underpaid invoices do not unlock a report until completed.</p>
      <h2>Refunds</h2>
      <p>See our <Link href="/refunds">refund policy</Link>.</p>
      <h2>Intellectual property</h2>
      <p>You may use your report for your own business and, with Agency or Growth packs, share it with your clients. Quoted AI answers remain subject to the respective providers’ terms. The StealMySpot software, design and methodology remain ours.</p>
      <h2>Limitation of liability</h2>
      <p>To the extent permitted by law, our total liability for any claim relating to the service is limited to the amount you paid for the relevant report. [JURISDICTION-SPECIFIC CONSUMER-LAW CARVE-OUTS.]</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of [JURISDICTION]. Disputes will be resolved in [VENUE].</p>
      <h2>Contact</h2>
      <p>[SUPPORT EMAIL]</p>
    </LegalPage>
  );
}
