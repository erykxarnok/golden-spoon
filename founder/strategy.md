# Strategy: Fifty Worlds as an AI visibility and brand intelligence company

*Source: the founder's positioning brief (2026-12-03), reconciled with the earlier founder-pack evidence (`board.md`, `panel/`, `panel-v2/`, `pricing.md`, `cfo.md`). Simulated buyers and estimates are labelled as such. Not legal or financial advice.*

## The position

**Fifty Worlds helps businesses become visible, recognised, trusted and recommended wherever people search for information, especially through AI.**

- **Tagline:** AI visibility · Brand intelligence · Growth.
- **Not an SEO agency.** SEO can be one capability. The job is how AI platforms discover, describe, cite and recommend a brand, measured with the questions buyers ask them.
- **Honest limit, stated everywhere:** we cannot guarantee that an AI platform will recommend a client. We improve the signals AI relies on and measure the result with the same questions.

## The offer (now live on the site)

| # | Service | Price (founder's proposed range, not validated) | How it is sold |
|---|---|---|---|
| 01 | AI Visibility Audit | $149 / $299 / $499 one-time | Self-serve, free preview, card or crypto (this codebase) |
| 02 | Improvement project | $1,000–$2,500 per project | Enquiry → call → written proposal |
| 03 | Monthly visibility management | $750–$2,000 per month | Enquiry → call → written proposal |
| 04 | Enterprise strategy & implementation | Custom | Enquiry → scoping |

The four capabilities (Analysis, Brand Intelligence, Authority Building, Growth & Measurement), the five-step engagement (illustrative client "ABC CRM"), customer segments, and the Agency → Intelligence → Technology vision are on `/`, `/services` and `/company`.

## Where the brief and the evidence disagree, and what I chose

1. **Audit price: brief says $299–$499; evidence supports $149 as the entry.** The 20 simulated buyers put "getting expensive" at a median $249 (panel v2), and the closest competitor charges €149. I kept $149 as the entry tier and $299 / $499 for the larger tiers, which sit inside the brief's range. **Test:** offer the $299 tier first to SaaS companies in outreach and see whether it closes. If it does, raise the entry price.
2. **Who the customer is: the board's strongest version sold to agencies; the brief makes Fifty Worlds the agency.** These conflict: the Agency Pack (white-label PDF) arms the competitors of the improvement service. **Recommendation:** follow the brief, with SaaS and digital-first businesses first. Keep the Agency Pack on sale but don't market it for 90 days, then decide from the data. If agencies buy more audits than end businesses buy projects, the board was right.
3. **"Don't code a platform yet."** The platform already exists, and it is step 4 of the brief's own sequence ("build a repeatable AI visibility audit"). Use it for steps 5–6: test on real businesses and approach clients with evidence. Build nothing new until the manual service work repeats.
4. **Guarantee.** The brief's "no guarantee of recommendation" and the existing findings guarantee (refund if the audit finds no gap where a competitor is recommended instead of you) don't conflict. One is about outcomes, the other about the audit's usefulness. Both stay.

## Unit economics: what is known and what is not

- **Audit:** modelled in `cfo.md`: $129.14 contribution on $149 (87%), break-even about 4 sales a month. API costs are estimates until the 10 real runs.
- **Services: not modelled.** They are labour, not API calls. Before quoting, write down for one improvement project: hours by task (content, structured data, PR outreach, re-check, report), your hourly cost, and tools. Then margin = price − hours × hourly cost − tools. Put those numbers in `numbers.json` (unit = one project) and run `/founder-cfo`. **Don't sell a $1,000 project that takes 40 hours** without knowing that's $25 an hour.

## The first 90 days (brief §7, made concrete)

| Weeks | Do | Measure | Gate to continue (my suggestion) |
|---|---|---|---|
| 1–2 | Run 10 real audits on SaaS companies with live API keys (board condition). Judge each: "would I pay for this?" | API cost per audit, quality score | 8 of 10 worth paying for |
| 2–5 | Send 50 SaaS companies their free preview's **biggest gap** as the opener: evidence-led outreach, not a pitch | replies, calls, audits sold, enquiries | ≥5 calls and ≥1 paid audit |
| 4–8 | Deliver 1–2 improvement projects at a launch price you can afford, re-check with the same questions | before/after mentions and citations | One documented before/after case |
| 8–12 | Publish the case study (with permission), offer monthly management to project clients | proposals sent → won (in `/admin/enquiries`) | ≥1 retainer, or a clear reason why not |

If the gates fail, change one thing at a time: segment first, then offer, then price.

## What the product tracks for this

- `/admin`: previews, paid audits, refunds, API health, new enquiries.
- `/admin/enquiries`: the service pipeline (new → contacted → proposal sent → won / lost / spam).
- Enquiry alerts to Slack or Discord via `ENQUIRY_WEBHOOK_URL` (untested until a real webhook receives one).

## Deliberately not built yet

Client portal, monthly-management dashboards beyond re-checks, CRM or email integrations, invoicing for services (use your accounting tool), and the "Intelligence" data product. Each waits until the manual version has paying clients.
