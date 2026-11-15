import type { Metadata } from "next";
import { LegalPage } from "@/components/legal";

export const metadata: Metadata = { title: "Refund policy" };

export default function Refunds() {
  return (
    <LegalPage title="Refund policy" updated="[DATE]">
      <p>You see a free preview with real results before you pay, so you can judge whether the full report is useful to you. Paid reports are digital services delivered immediately after payment verification.</p>
      <h2>You are eligible for a refund when</h2>
      <ul>
        <li>We cannot deliver your paid report within [72 HOURS] of a verified payment, for example because research repeatedly fails.</li>
        <li>You paid twice for the same investigation. Duplicate payments are detected automatically and flagged for refund.</li>
        <li>You were charged an amount different from the price shown at checkout.</li>
      </ul>
      <h2>Not normally refundable</h2>
      <ul>
        <li>A delivered report, because AI platforms did not recommend you or the results differ from what you expected.</li>
        <li>Network fees, and value changes of the cryptocurrency between payment and refund.</li>
      </ul>
      <p>[ADD ANY STATUTORY WITHDRAWAL RIGHTS THAT APPLY IN YOUR JURISDICTION AND HOW CONSUMERS WAIVE THEM FOR IMMEDIATELY DELIVERED DIGITAL SERVICES.]</p>
      <h2>How refunds are paid</h2>
      <p>Refunds are sent in the same cryptocurrency to a wallet address you provide, for the USD value of your order at [THE ORIGINAL RATE / THE RATE ON THE REFUND DATE]. Because payments are anonymous, we need your order ID or payment reference and proof that you made the payment.</p>
      <h2>How to request one</h2>
      <p>Email [SUPPORT EMAIL] with your order ID (shown on the payment return page and invoice) within [30 DAYS] of payment. We reply within [5 BUSINESS DAYS].</p>
    </LegalPage>
  );
}
