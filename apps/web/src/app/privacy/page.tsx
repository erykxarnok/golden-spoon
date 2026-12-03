import type { Metadata } from "next";
import { F, LegalPage } from "@/components/legal";
import { company, hostingProviders, paymentProcessors } from "@/lib/company";

export const metadata: Metadata = { title: "Privacy policy" };
export const dynamic = "force-dynamic";

export default function Privacy() {
  const support = <F k="supportEmail" />;
  return (
    <LegalPage title="Privacy policy">
      <p>
        This policy explains what <F k="legalName" />, registered at <F k="address" /> (“Fifty Worlds”, “we”), collects when you use Fifty Worlds, and why. Contact: <F k="privacyEmail" fallback={company("supportEmail")} />.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>Investigation details you enter:</strong> website URL, business name, industry, target country, description and competitor names.</li>
        <li><strong>Research data:</strong> public pages we fetch from your website (only those its robots.txt allows) and, for paid reports, public pages of competitors that you list or that Gemini names; the questions we send to Google Gemini and the answers it returns, with the model version, token counts and timing of each request.</li>
        <li>
          <strong>Payment records:</strong> order ID, package, amount, status and the payment processor’s payment reference. If you pay by card, the card processor collects your card and billing details and your email for the receipt and invoice; we never see or store card numbers. If you pay in crypto, we never receive your wallet’s private keys, and the public blockchain records the transaction.
        </li>
        <li><strong>Service enquiries:</strong> if you contact us through the enquiry form, your name, work email, company, website (optional), the service you are interested in and your message. We use them only to reply and to prepare a proposal, never for unrelated marketing.</li>
        <li><strong>Security data:</strong> a salted hash of your IP address for rate limiting and abuse prevention, and error logs.</li>
      </ul>
      <p>We do not require an account to use the service. We only ask for your email if you send a service enquiry.</p>
      <h2>Why we use it</h2>
      <ul>
        <li>To produce and deliver your preview and report, and to process and verify payments and refunds.</li>
        <li>To reply to your enquiry and, if you ask for one, prepare a proposal.</li>
        <li>To prevent abuse and keep the service secure.</li>
        <li>Legal basis: <F k="legalBasis" />.</li>
      </ul>
      <h2>Who we share it with</h2>
      <ul>
        <li>
          Google, which provides the Gemini API we use for research and analysis. We send it buyer-style questions and, for analysis, the business details you enter, excerpts of public website content and collected answers. Google’s use of that data is governed by the{" "}
          <a href="https://ai.google.dev/gemini-api/terms" rel="noopener noreferrer" target="_blank">Gemini API terms</a>. We do not send your payment details or enquiry messages to Google.
        </li>
        <li>Payment processors: {paymentProcessors() ?? <mark className="rounded-md bg-warn/15 px-1 font-medium text-[#7d4500]">[PAYMENT PROCESSORS]</mark>}.</li>
        {process.env.ENQUIRY_WEBHOOK_URL && <li>Our team chat tool, which receives your name, company and the service you asked about when you send an enquiry (not your email or message).</li>}
        <li>Hosting and database: {hostingProviders() ?? <mark className="rounded-md bg-warn/15 px-1 font-medium text-[#7d4500]">[HOSTING AND DATABASE PROVIDERS]</mark>}.</li>
      </ul>
      <p>We do not sell personal data.</p>
      <h2>Retention</h2>
      <p>
        Access links expire after 180 days, or for paid packages with re-checks, 30 days after the re-check period ends. You can replace your link at any time, which immediately disables the old one. Investigation and research data is kept for <F k="retention" /> and then deleted. Payment records are kept for <F k="paymentRetention" />.
      </p>
      <h2>Your rights</h2>
      <p>
        Depending on where you live, you may have rights to access, correct, delete or object to processing of your personal data. Contact <F k="privacyEmail" fallback={company("supportEmail")} /> (or {support}) with your investigation link or order ID. <F k="rights" />
      </p>
      <h2>Cookies</h2>
      <p>The public site sets no tracking or advertising cookies. Your browser may store order references locally so that the payment return page can send you back to your report. Administrators use a strictly necessary session cookie. Card checkout pages are run by the card processor under its own policy.</p>
      <h2>International transfers</h2>
      <p>
        <F k="transfers" />
      </p>
    </LegalPage>
  );
}
