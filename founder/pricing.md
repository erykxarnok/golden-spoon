# Pricing: StealMySpot (v2, after the upgrade)

*Simulated buyers choose what to test. They don't prove what will sell. The v1 analysis is kept below for comparison.*

## The ladder that is now built

| tier | price | questions per platform | competitors | re-checks | contribution (cfo tool) |
|---|---:|---:|---:|---|---:|
| AI Spot Report | $149 | 15 | 5 | 1 within 60 days | $129.14 |
| Agency (white-label PDF) | $299 | 35 | 10 | 2 within 120 days | $279.14* |
| Growth | $499 | 60 | 15 | 4 within 365 days | $479.14* |
| Extra re-check (add-on) | $49 | same questions | — | +1, valid 365 days | ~$44 |

\* The what-ifs keep the $149 tier's API cost, so they overstate these by roughly $5–$15.

- **Why step up:** Agency adds the client-ready "Prepared by" PDF and enough re-checks for a retainer. Growth is the quarterly tracker. Re-checks are what builds the time-stamped history the board asked for.
- **No fake anchors:** there is no "was $X" price anywhere.

## What the re-run panel said (panel v2, same seed 48200, 20 buyers)

| | v1 | v2 |
|---|---:|---:|
| buy | 1 (5%) | 5 (25%) |
| payment named as the problem | 20 | 2 |
| median "bargain" / "expensive" / "too expensive" | $99 / $299 / $600 | $79 / $249 / $450 |

- **The price itself is still not why people pass.** The top remaining objections are "API answers vs what I see in the app" (17), trust and proof (11), staleness (9), the guarantee seen as weak (7), and habit ("waiting for Semrush") (6).
- **The answers to those objections:** the copy-the-question check-it-yourself button and the model/date label on every answer cover API-vs-app. One real case study covers proof (founder action; never fabricate it). Included re-checks cover staleness.

## What to test with real buyers

1. **$149 vs $99** for the Spot Report: two landing variants, same preview, a real checkout in Stripe test mode first, then live.
2. **The guarantee wording:** "refund if no competitor gap" vs "refund if you don't find one fix worth doing". Each refund gives back $149 and keeps the ~$8 of API spend and fees already paid, which is more than one sale's $129 contribution. Don't widen the guarantee until real refund data exists.
3. **Launch offer:** the first 20 agency buyers get one extra re-check free, ending on a fixed date. That's a bonus, not a discount, so it doesn't train buyers to wait.

---

# v1 (before the upgrade)

# Pricing: StealMySpot

Inputs: `pricing-curve.md` (20 simulated buyers), `competitors.md` (public prices, gathered through web search) and the board's conditions. **Missing: `numbers.json`.** `/founder-cfo` has not run, so the cost per report (API calls, payment fees, hosting) and the margin at each price are **unknown**. Nothing below claims a margin. Every recommendation is provisional until the CFO runs.

## 1. The price: keep the AI Spot Report at $149

**Where it sits in what buyers accept** (simulated panel, n = 20):

| point | price |
|---|---:|
| Too cheap below (PMC) | $48 |
| Least resistance (OPP) | $51 |
| Bargain = expensive (IPP) | $130 |
| Too expensive above (PME) | $299 |

- $149 is inside the acceptable range ($48–$299), a little above the point where as many buyers call it a bargain as call it expensive ($130).
- The median buyer called $99 a bargain, $299 "getting expensive" and $600 "too expensive". **No buyer named the price as the reason to pass.** All 19 passes were about crypto payment, trust or coverage.

**Against competitors** (from `competitors.md`; confirm the links before relying on them):

- The median one-time paid audit in USD is about **$150**. The closest look-alike, geo-tracker, charges **€149** for a comparable audit with transcripts and a refund promise.
- Cheaper one-time scans exist ($19, €29), and free checks (HubSpot AI Search Grader, Firecrawl) cover the basics.
- Subscription trackers start at **$29–$99 a month**.
- So $149 is priced like-for-like with the nearest competitor. Charging less would mean competing on price, which the board warned against.

**Margin:** unknown. Run `/founder-cfo` with the real API cost per report. If one report costs more than a few dollars in API calls, the free preview's cost per paying buyer matters as much as the price.

**Decision:** keep $149, and test $99 against it (see section 4).

## 2. The ladder

The current ladder is $149 / $499 / $999, all one-time. The panel and the competitor map both push against the top two rungs.

| Rung | Today | Recommendation | Why |
|---|---|---|---|
| Good | AI Spot Report $149 | **Keep $149** | Inside the range, at competitor parity |
| Better | Agency Takeover Pack $499 | **Test $299 against $499** | $499 is above what the panel accepts for a one-off ($299). Agency owners (7 of 20) gave a median "getting expensive" of $299 and "too expensive" of $600. One agency buyer valued resale higher ($499 expensive, $1,200 too expensive). The client-ready "Prepared by" PDF is the step-up reason, and only real agencies can say what reselling is worth to them. |
| Best | Growth Pack $999 one-time | **Replace with a recurring re-check, if you accept subscriptions** | $999 is 3x the panel's upper limit and 10 months of a $99/month tracker. 5 of 20 buyers said a cheap monthly re-check would flip their no ("so I'm tracking it over time and not just getting one snapshot"). Subscription trackers start at $29–$99 a month. A **$49/month re-check** sits inside that entry band. |

**This is a decision for you.** A monthly re-check contradicts the original "no subscriptions" rule. The board, the competitor map and the panel all point the same way, but it is your call. If you keep one-time only, re-price Growth at about $499 (within reach of the agency median "too expensive" of $600) and keep its 3 re-checks as the reason to step up.

## 3. The opening offer: a bonus, not a discount

**Launch bonus:** reports bought before **[launch date + 30 days]** get a free re-check 30 days after purchase, showing what changed.

- It answers the most-repeated product doubt ("a one-off report goes stale").
- It produces before-and-after data, the proof 10 of 20 buyers asked for, and the board's condition for a documented case.
- It keeps $149 as the real price, so buyers aren't trained to wait for discounts.
- Set the exact end date when the launch date is fixed, and honour it.
- No "was $X" anchors: no price has ever been charged, so none can be shown as crossed out.

## 4. What to test with real buyers

**Fix payment first.** 19 of 20 simulated buyers said card payment would change their answer. A price test run while checkout is crypto-only would measure the crypto barrier, not the price.

1. **AI Spot Report: $99 vs $149.** Use two landing pages with the same pitch and card checkout (or a refundable pre-order), split traffic evenly, and compare paid conversion and revenue per visitor. $99 is the median "bargain"; $149 is competitor parity.
2. **Agency pack: $299 vs $499,** shown only to agencies (e.g. outreach to 30–50 small agencies, half quoted each price). Measure replies and pre-orders.
3. **If subscriptions are accepted:** offer a $49/month re-check add-on at checkout and measure the attach rate.

Simulated price answers chose these test points. They do not prove anything. Decide on real conversion data.

## 5. Price objections, in the buyers' own words

Marketing needs to answer these. They're from the simulated panel, so they're not testimonials.

1. *"AI answers change every week, so a one-off $149 report is stale in a month, and the API results aren't even what my buyers see in the ChatGPT app."* (P012)
2. *"A one-time snapshot of AI answers goes stale within weeks anyway, so $149 is hard to justify for something I'd need to redo."* (P015)
3. *"API answers that might not match what buyers see in the ChatGPT app make me doubt the report is worth $149."* (P019)

Two further price objections: *"HubSpot gives me an AI grader for free"* (P001), and *"Peec or Otterly would track this every month for less hassle"* (P003).

## Next

- `/founder-cfo`: the cost per report and per free preview, and margins at $99, $149, $299, $499 and $49/month.
- `/founder-offer`: build the stack (card payment, the launch re-check bonus, a guarantee the CFO can afford, proof).
