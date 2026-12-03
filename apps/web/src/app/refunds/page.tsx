import type { Metadata } from "next";
import { F, LegalPage } from "@/components/legal";

export const metadata: Metadata = { title: "Refund policy" };
export const dynamic = "force-dynamic";

export default function Refunds() {
  return (
    <LegalPage title="Refund policy">
      <p>You see a free preview with real results before you pay, so you can judge whether the full report is useful to you. Paid reports are digital services delivered after payment verification.</p>
      <h2>Findings guarantee</h2>
      <p>
        If your full report finds <strong>no opportunities</strong>, meaning no collected answer in which a competitor is recommended instead of you, you get a full refund. The report shows this count, so it is easy to check.
      </p>
      <h2>You are also eligible for a refund when</h2>
      <ul>
        <li>
          We cannot deliver your paid report within <F k="refundDeliveryWindow" /> of a verified payment, for example because research repeatedly fails.
        </li>
        <li>You paid twice for the same report. Duplicate payments are detected automatically and flagged for refund.</li>
        <li>You were charged an amount different from the price shown at checkout.</li>
      </ul>
      <h2>Not normally refundable</h2>
      <ul>
        <li>A delivered report that found opportunities, because AI platforms did not later recommend you or the results differ from what you expected.</li>
        <li>For crypto payments: network fees, and value changes of the cryptocurrency between payment and refund.</li>
      </ul>
      <p>
        <F k="withdrawalRights" />
      </p>
      <h2>How refunds are paid</h2>
      <ul>
        <li>
          <strong>Card payments</strong> are refunded to the original card through our card processor. Banks usually show the refund within 5 to 10 business days.
        </li>
        <li>
          <strong>Crypto payments</strong> are refunded in the same cryptocurrency to a wallet address you provide, for the USD value of your order at <F k="cryptoRefundRate" />. Because crypto payments are anonymous, we need your order ID or payment reference and proof that you made the payment.
        </li>
      </ul>
      <h2>How to request one</h2>
      <p>
        Email <F k="supportEmail" /> with your order ID (shown on the payment return page, the invoice and the receipt) within <F k="refundRequestWindow" /> of payment. We reply within <F k="refundReplyTime" />.
      </p>
    </LegalPage>
  );
}
