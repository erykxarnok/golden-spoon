import type { Metadata } from "next";
import { LegalPage } from "@/components/legal";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" updated="[DATE]">
      <p>This policy explains what [LEGAL ENTITY NAME], registered at [ADDRESS] (“StealMySpot”, “we”), collects when you use stealmyspot.com, and why. Contact: [PRIVACY CONTACT EMAIL].</p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>Investigation details you enter:</strong> website URL, business name, industry, target country, description and competitor names.</li>
        <li><strong>Research data:</strong> public pages we fetch from your website and competitors’ websites, the questions we send to AI platforms and the answers and citations they return.</li>
        <li><strong>Payment records:</strong> order ID, package, amount, status and the payment processor’s payment reference. We do not receive or store your wallet’s private keys. Your payment processor and the public blockchain process transaction data under their own policies.</li>
        <li><strong>Security data:</strong> a salted hash of your IP address for rate limiting and abuse prevention, and error logs.</li>
      </ul>
      <p>We do not require an account, email address or name to use the service.</p>
      <h2>Why we use it</h2>
      <ul>
        <li>To produce and deliver your preview and report (performance of a contract / [LEGAL BASIS]).</li>
        <li>To process and verify payments and handle refunds.</li>
        <li>To prevent abuse and keep the service secure (legitimate interests / [LEGAL BASIS]).</li>
      </ul>
      <h2>Who we share it with</h2>
      <ul>
        <li>AI providers we query through their official APIs: OpenAI, Google (Gemini) and Perplexity. We send them buyer-style questions and, for analysis, excerpts of public website content and collected answers.</li>
        <li>Our payment processor: [PAYMENT PROCESSOR, e.g. NOWPayments].</li>
        <li>Our hosting and database providers: [HOSTING PROVIDER], [DATABASE PROVIDER].</li>
      </ul>
      <p>We do not sell personal data.</p>
      <h2>Retention</h2>
      <p>Access links expire after 180 days, or for paid packages with re-checks, 30 days after the re-check period ends (up to 395 days after payment). You can replace your link at any time, which immediately disables the old one. Investigation and research data is kept for [RETENTION PERIOD] and then deleted. Payment records are kept for [PERIOD REQUIRED BY ACCOUNTING LAW].</p>
      <h2>Your rights</h2>
      <p>Depending on where you live, you may have rights to access, correct, delete or object to processing of your personal data. Contact [PRIVACY CONTACT EMAIL] with your investigation link or order ID. [ADD SUPERVISORY AUTHORITY / JURISDICTION-SPECIFIC RIGHTS.]</p>
      <h2>Cookies</h2>
      <p>The public site sets no tracking or advertising cookies. Your browser may store order references locally so that the payment return page can send you back to your report. Administrators use a strictly necessary session cookie.</p>
      <h2>International transfers</h2>
      <p>[DESCRIBE TRANSFER MECHANISMS FOR DATA SENT TO PROVIDERS OUTSIDE YOUR JURISDICTION.]</p>
    </LegalPage>
  );
}
