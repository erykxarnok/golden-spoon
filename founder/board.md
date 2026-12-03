# Board verdict: StealMySpot

**Vote: 2 FUND IF, 1 PASS. Average score 4.0 / 10.**

| Member | Score | Vote |
|---|---|---|
| Offers lens | 4 | FUND IF |
| Monopoly lens | 3 | PASS |
| Product lens | 5 | FUND IF |

Members' memos: `board/offers.md`, `board/monopoly.md`, `board/product.md`. Brief: `board/brief.md`.

## Risks more than one member raised

1. **Crypto-only checkout (all three).** The target buyer is a non-technical owner or an agency paying by company card. They are asked for USDC at the moment of highest intent. All three members named this, and two ranked it the most dangerous risk. Whether these buyers will pay in crypto at all is unknown.
2. **No distribution and no first niche (all three).** There are six segments and no named channel, no cost to win a customer and no route to the first 100 buyers. All three point at agencies as the natural first niche, given the "Prepared by" pack.
3. **A one-time snapshot of a moving target (Offers, Monopoly, Product).** AI answers change, so a single report loses value quickly. One-off pricing never builds a lasting relationship or a historical dataset. The Product lens also asks what a $149 buyer does on day 8.
4. **The outcome is unproven (Offers, Product).** No report has run with real API keys. There is no case study and no guarantee, and the buyer pays for a diagnosis while the result they want depends on their own follow-through.
5. **The cost per report is unknown (Offers, Monopoly, Product).** API spend per report, and so the margin at $149 and the cost of the free preview, has not been measured.

## Where the members disagree

- **Can it be defended?** The Monopoly lens passes mainly because the engine runs on other companies' public APIs plus a published formula, so it is easy to copy. The other two lenses do not score defensibility and would fund a well-executed, honest product. The Monopoly lens is right that being honest is not a moat. The others are right that execution can still make money while one is built.
- **What to fix first.** The Offers lens wants proof and a guarantee. The Product lens wants focus: one buyer, one headline finding. The Monopoly lens wants data that builds up over time, through recurring tracking. All three can be done, in different orders.

## Conditions checklist

*Status after the upgrade (2026-11-15): [x] done, [~] partly done, [ ] open. Founder-only items: real runs, proof, distribution, legal.*

- [x] **Payments:** *(done in code: Stripe card checkout with invoice and receipt, crypto kept as an option; panel v2 payment complaints 20 → 2. Live keys still needed.)* — add a card option, or show buyer evidence that the first segment will pay in crypto. → `/founder-consumer`
- [~] **Unit economics:** *(modelled in `cfo.md`: $129.14 contribution, 87%; API costs are estimates until the 10 real runs.)* — measure the API cost per report and per free preview, and confirm the margin at each tier. → `/founder-cfo`
- [ ] **Real runs:** run end-to-end reports on at least 10 real businesses with live API keys; the founder judges each one "I would pay for this".
- [ ] **Proof:** get one documented before-and-after case (AI recommendations changed after following the plan), and lead the offer with it.
- [~] **Guarantee:** *(findings guarantee live in terms and copy: refund if no competitor gap is found; included re-check on every tier. Panel v2: 7 of 20 still call it weak; a stronger one needs real refund data first.)* — offer one the margin can pay for (e.g. a free re-check and a refund if the report finds fewer than N fixable gaps), with its cost signed off. → `/founder-offer`, `/founder-cfo`
- [~] **Focus:** *(agency tier has white-label "Prepared by" PDF and 2 re-checks; the client pitch script is still open.)* — choose one first segment (the board leans towards agencies) and build the stack around it: white-label, re-checks for client retainers, a client pitch script.
- [x] **One hero finding:** *(done: "Your biggest gap" leads the preview, report and PDF, with a copy-the-question check-it-yourself button.)* — redesign the report's first screen around the single finding that matters most, with the rest below it.
- [x] **Competitors:** map them with real prices, and identify a gap nobody holds. → `/founder-competitors`
- [ ] **Distribution:** name a tested route to the first 100 customers with a known cost per customer. → `/founder-marketing`
- [~] **Data that builds up:** *(like-for-like re-checks with a "What changed" section and $49 add-on; recurring subscription not built.)* — plan recurring tracking that grows a time-stamped history of AI answers by category, which a copycat can't recreate later. → `/founder-pricing` (recurring tier vs one-time)
- [ ] **Legal:** complete and review the legal documents so checkout and refunds are trustworthy.

## The strongest version the board can see

Not quite what was pitched. The strongest version is **an AI-visibility tracker for marketing agencies, sold by card**. Agencies run the free check on a prospect's business as a sales tool, buy white-label "Prepared by" reports to win and keep clients, and pay to re-check those clients on a schedule. That turns one-off reports into a recurring relationship. Each re-check adds to a time-stamped history of which businesses AI recommends in each category, the one asset a copycat can't rebuild later. The current honesty (every answer stored, every claim labelled, a published formula) stays as the brand. It would be earned with ten real reports and one documented before-and-after case before charging anyone. This conflicts with two current decisions, crypto-only payments and no subscriptions, and the board is saying plainly that it would revisit both.
