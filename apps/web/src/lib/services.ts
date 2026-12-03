// Fifty Worlds offer, from the founder's positioning (founder/strategy.md): an AI visibility and brand
// intelligence company. The audit is the self-serve product; the other services are agreed by proposal.
// Service prices are the founder's proposed starting ranges, not validated market rates.

export type ServiceId = "audit" | "improvement" | "management" | "enterprise";

export type Service = {
  id: ServiceId;
  n: string;
  name: string;
  price: string;
  priceNote: string;
  summary: string;
  bestFor: string;
  includes: string[];
  selfServe: boolean;
};

export const SERVICES: Service[] = [
  {
    id: "audit",
    n: "01",
    name: "AI Visibility Audit",
    price: "$149–$499",
    priceNote: "one-time · free preview first",
    summary: "Evidence of where you stand in AI answers, where competitors are stronger, and what to improve first.",
    bestFor: "Every engagement starts here",
    includes: [
      "Buyer questions asked to Google Gemini through the official Gemini API",
      "Mentions, recommendations, sources named and competitor appearances",
      "Your biggest gap and the source behind it",
      "Ranked opportunities and 7-day and 30-day plans",
      "Automatic re-checks that show what changed",
    ],
    selfServe: true,
  },
  {
    id: "improvement",
    n: "02",
    name: "AI Visibility Improvement Project",
    price: "$1,000–$2,500",
    priceNote: "per project · fixed in your proposal",
    summary: "We fix the signals AI relies on: what your website says, how your brand is described, and who credibly mentions you.",
    bestFor: "Businesses that want the work done for them",
    includes: [
      "Full audit and a written improvement plan",
      "Website content that clearly explains your products and expertise",
      "Consistent brand and product information, including structured data",
      "Digital PR and outreach to the websites AI answers name",
      "Re-check against the same questions, with a before/after report",
    ],
    selfServe: false,
  },
  {
    id: "management",
    n: "03",
    name: "Monthly Visibility Management",
    price: "$750–$2,000",
    priceNote: "per month · term agreed in your proposal",
    summary: "Ongoing monitoring and improvement, so your visibility keeps up as AI answers and competitors change.",
    bestFor: "Competitive markets where answers shift monthly",
    includes: [
      "Monthly re-checks across every connected AI platform",
      "Competitor visibility and new-source tracking",
      "Ongoing content, authority and PR work",
      "Monthly report: mentions, sources named, recommendations and enquiries",
      "A monthly strategy call",
    ],
    selfServe: false,
  },
  {
    id: "enterprise",
    n: "04",
    name: "Enterprise Strategy & Implementation",
    price: "Custom",
    priceNote: "scoped with your team",
    summary: "For multiple brands, markets or languages, with your marketing, content and PR teams.",
    bestFor: "Established brands in crowded markets",
    includes: [
      "Multi-brand, multi-market and multi-language coverage",
      "Custom question sets and reporting cadence",
      "Strategy workshops with your team",
      "Implementation alongside your in-house and agency teams",
    ],
    selfServe: false,
  },
];

export const SERVICE_LABELS: Record<ServiceId | "not_sure", string> = {
  audit: "AI Visibility Audit",
  improvement: "Improvement project",
  management: "Monthly management",
  enterprise: "Enterprise",
  not_sure: "Not sure yet",
};

/** What we do: the four capabilities. */
export const PILLARS = [
  {
    n: "01",
    t: "AI Visibility Analysis",
    d: "We test whether AI mentions, recommends and understands your business, using the questions your buyers actually ask. Our measurement covers Google Gemini today.",
  },
  {
    n: "02",
    t: "Brand Intelligence",
    d: "We analyse how AI understands your brand: your products, expertise, reputation, and how you compare with competitors.",
  },
  {
    n: "03",
    t: "Authority Building",
    d: "We improve the quality and consistency of your website, content, structured information and credible third-party references.",
  },
  {
    n: "04",
    t: "Growth & Measurement",
    d: "We monitor AI mentions, recommendations, the sources AI names, competitor visibility and the enquiries that follow.",
  },
];

/** How an engagement works, using a fictional client. */
export const ENGAGEMENT = [
  { t: "You approach us", d: "“We want more customers to discover our software through AI.”", quote: true },
  { t: "We audit your AI visibility", d: "We ask Google Gemini relevant buyer questions through the official Gemini API, and record mentions, recommendations, the sources it names and competitor appearances." },
  { t: "We identify the weaknesses", d: "Perhaps your website doesn’t clearly explain your products, your expertise is poorly documented, or credible independent sources rarely mention you." },
  { t: "We execute the improvements", d: "Website content, brand information, digital PR, authoritative references and technical discoverability." },
  { t: "We measure progress", d: "We repeat the same tests, compare the results, and report what improved and what did not." },
];

export const SEGMENTS = [
  { t: "SaaS & technology", d: "Buyers ask AI for shortlists before they book a demo." },
  { t: "E-commerce & consumer brands", d: "“Best brand for…” questions decide what goes in the basket." },
  { t: "Marketing & professional services", d: "“Recommend a reliable agency” is now an AI question." },
  { t: "Healthcare & education", d: "Trust and credible sources matter more than anywhere else." },
  { t: "Financial technology", d: "AI answers lean heavily on review sites and comparisons." },
  { t: "Established brands in crowded markets", d: "Being well known doesn’t mean AI recommends you." },
];

export const EXAMPLE_QUESTIONS = [
  "What’s the best CRM for a small business?",
  "Which company offers the best accounting software?",
  "Recommend a reliable marketing agency.",
  "What’s the best skincare brand for sensitive skin?",
];
