# CFO's note: StealMySpot after the upgrade (v2)

*Not financial, tax or legal advice: an accountant should check structure, payroll and tax before money moves. Revenue is before tax; card checkout may add sales tax or VAT. Numbers come from `numbers.json` (v2) via the founder-cfo tool. Sources and estimates are in `cfo-sources.md`. The v1 note is kept below for comparison.*

- **The margin.** Each $149 report leaves **$129.14 (87%)** after four AI platforms, an included re-check, the free previews behind it and the Stripe card fee. At 1 report a day, the profit margin is **75%**. **Break-even is about 4 reports a month** (0.14 a day).
- **What changed against v1.** Contribution is down $6.25 a sale ($135.39 → $129.14): +Claude, +re-check, card fee instead of crypto, previews modelled at 10% instead of 5%. The year-1 result is $16,808 versus $18,055 at the same volume. The simulated panel's buy rate rose from 5% to 25%. If even part of that holds with real buyers, volume, the line that matters most, rises far more than $6 a sale is lost.
- **Upper tiers.** Agency $299 contributes $279.14 and Growth $499 contributes $479.14. The tool's what-ifs keep the same per-unit API costs, so they understate the extra questions and re-checks by roughly $5–$15 a sale.
- **Cash.** **$2,669** before it pays for itself; payback in month 6 at the assumed ramp.
- **Still unproven:** volume (the ramp), the real preview-to-paid rate, real API cost (estimates until the 10 real runs), and the cost to acquire a customer.

---

# Unit economics: StealMySpot (AI Spot Report after the founder-pack upgrade)

Every number below comes from the input file. Nothing is looked up or guessed.

## One paid AI Spot Report

| line | per paid AI Spot Report |
| --- | ---: |
| Price | $149.00 |
| OpenAI answers with web search, 15 x ~$0.07 (estimate) | -$1.05 |
| Claude answers with web search, 15 x ~$0.09 (estimate: $10/1K searches + Opus 5.5 tokens at $4/$20 per MTok) | -$1.35 |
| Gemini grounded answers, 15 x ~$0.04 (published $35/1K prompts + tokens) | -$0.60 |
| Perplexity Sonar answers, 15 x ~$0.01 (estimate) | -$0.15 |
| Analysis calls, 4 x ~$0.03 (estimate) | -$0.12 |
| Included re-check: same API cost again, assuming every buyer uses it (estimate) | -$3.27 |
| Free previews behind each sale: 10 previews x ~$0.87 (10% preview-to-paid; panel v2 said 25%, an upper bound) | -$8.70 |
| Stripe card fee, 2.9% + $0.30 (published) | -$4.62 |
| **Contribution** (what each paid AI Spot Report leaves to pay the fixed costs) | **$129.14** (87%) |

## The margin that matters

Fixed costs: $536 a month (Vercel Pro (published $20/mo) $20, Neon Postgres, typical small spend (Neon's own estimate) $15, Domain, ~$15/year (estimate) $1, Marketing (assumed $500/mo; founder had no preference) $500, Salaries (assumed none in year 1; founder had no preference) $0).

- **Break-even: 1 paid AI Spot Reports a day.** Below that you lose money every month.
- **Profit margin at your plan** (1 a day): **75%** of every sale, after every cost.

## Year 1, month by month

| month | paid AI Spot Reports a day | revenue | profit | cumulative (after $2,520 startup) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 0 | $447 | -$149 | -$2,669 |
| 2 | 0 | $670 | $45 | -$2,624 |
| 3 | 0 | $894 | $239 | -$2,385 |
| 4 | 0 | $1,341 | $626 | -$1,759 |
| 5 | 0 | $1,788 | $1,013 | -$746 |
| 6 | 0 | $2,235 | $1,401 | $655 |
| 7 | 1 | $2,682 | $1,788 | $2,443 |
| 8 | 1 | $3,129 | $2,176 | $4,619 |
| 9 | 1 | $3,576 | $2,563 | $7,182 |
| 10 | 1 | $4,023 | $2,951 | $10,133 |
| 11 | 1 | $4,470 | $3,338 | $13,470 |
| 12 | 1 | $4,470 | $3,338 | $16,808 |

- **Year 1 operating profit: $19,328** on $29,726 of revenue.
- After the $2,520 startup spend: $16,808.
- Startup money earned back: month 6.
- Cash you need before it pays for itself: **$2,669**.

## What if

| scenario | margin at plan | break-even a day | year 1 profit |
| --- | ---: | ---: | ---: |
| Base plan | 75% | 1 | $19,328 |
| Price -10% | 72% | 1 | $16,356 |
| Volume -20% | 72% | 1 | $14,176 |
| Unit costs +15% | 73% | 1 | $18,734 |

No red flags in these numbers. They are only as good as the inputs: check every cost against a real quote.


---

# v1 (before the upgrade, kept for comparison)

# CFO's note: StealMySpot

*Not financial, tax or legal advice. An accountant should check the company structure, any payroll and tax before money moves. Revenue below is **before tax**: digital services often carry sales tax or VAT depending on where the buyer is, which this model does not include. Every number comes from `numbers.json` (sources in `cfo-sources.md`) or from a what-if run of the tool. Most costs are estimates, and the volume, marketing, salary and startup figures are assumptions you did not set.*

- **The margin.** Each $149 report leaves a **$135.39 contribution (91%)** after API calls, the free previews behind it and payment fees. At the planned 1 report a day, the profit margin is **79%** after the $536/month fixed costs. **Break-even is about 4 paid reports a month** (0.13 a day; the table below rounds this up to "1").
- **The line to watch: volume.** Unit costs barely move the result (unit costs +15% → year-1 profit $20,575 → $20,168). The number of reports sold drives everything:
  - Base plan: **$18,055** year-1 result after startup.
  - Volume −50%: **$4,550**.
  - Zero sales all year: **−$8,955**.
  - 1 sale a day needs about **20 free previews a day** at the panel's 5% conversion, an upper bound measured with crypto-only checkout. Nothing yet shows $500/month of marketing produces that.
- **Cash.** **$2,650** before it pays for itself: the $2,520 startup spend plus the month-1 loss. Startup money is earned back in **month 6**, if the ramp holds. If no reports sell, the year costs **$8,955**.
- **Salary changes the picture.** A **$2,000/month** founder draw turns year 1 into **−$5,945**, with no payback inside 12 months and **$11,135** of cash needed. The plan is profitable only while the founder works unpaid.

## Three ways to improve the result (each from a what-if run)

1. **Keep $149, don't drop to $99.** Contribution $135.39 → $85.39. Year-1 result $18,055 → **$8,080** (−$9,975), and payback moves from month 6 to month 8.
2. **Raise preview-to-paid conversion,** chiefly by adding card payment (19 of 20 panel buyers asked for it). Moving from 5% to 10% halves the preview cost per sale, raising contribution to $140.49 and the year-1 result to **$19,073** (+$1,018). Stripe's fee is higher than NOWPayments' (−$3.13 a sale at the same conversion, −$624 a year), so **card payment pays for itself if it lifts conversion even slightly**. With card fees and 10% conversion, the result is $18,448. The bigger effect is on volume, which this what-if doesn't model. At 2% conversion the result falls to $15,003.
3. **Sell the higher tiers.** The Agency pack at $299 contributes **$285.39** a sale (year-1 result **$47,980** if it sold at the same volume). At $499 it's $485.39 and **$87,880**. These what-ifs understate API cost a little: 35 questions plus a re-check is about $9 instead of $2. They also assume the same volume, which the panel did not support at $499.
   - **A smaller lever:** use Gemini's free grounding allowance while volume is low. That adds **+$3.80** a sale and **+$758** a year.

## The board's money conditions

- **Measure API cost per report and per free preview: not met.** These are estimates from published prices. Run the 10 real reports and read the provider dashboards.
- **A guarantee the margin can pay for: open.** At $135.39 contribution per sale, a refund guarantee costs about $149 per refund claimed. At a 10% refund rate that is about $15 a sale, which the margin can absorb, but the real refund rate is unknown. Price it in `/founder-offer`.
- **A known cost to win each customer: not met.** The model assumes $500/month buys about 30 sales a month by month 11, about **$17 per sale**. That is untested. A real acquisition test is required before increasing spend.

---

# Unit economics: StealMySpot (AI Spot Report, the entry tier)

Every number below comes from the input file. Nothing is looked up or guessed.

## One paid AI Spot Report

| line | per paid AI Spot Report |
| --- | ---: |
| Price | $149.00 |
| OpenAI answers with web search, 15 x ~$0.07 (estimate) | -$1.05 |
| Gemini grounded answers, 15 x ~$0.04 (published $35/1K prompts + tokens) | -$0.60 |
| Perplexity Sonar answers, 15 x ~$0.01 (estimate) | -$0.15 |
| Analysis calls (profile, questions, filter, interpretation), 4 x ~$0.03 (estimate) | -$0.12 |
| Free previews behind each sale: 20 previews x ~$0.51 (5% preview-to-paid, panel upper bound) | -$10.20 |
| NOWPayments fee, 1% of $149 (published) | -$1.49 |
| **Contribution** (what each paid AI Spot Report leaves to pay the fixed costs) | **$135.39** (91%) |

## The margin that matters

Fixed costs: $536 a month (Vercel Pro (published $20/mo) $20, Neon Postgres, typical small spend (Neon's own estimate) $15, Domain, ~$15/year (estimate) $1, Marketing (assumed $500/mo; founder had no preference) $500, Salaries (assumed none in year 1; founder had no preference) $0).

- **Break-even: 1 paid AI Spot Reports a day.** Below that you lose money every month.
- **Profit margin at your plan** (1 a day): **79%** of every sale, after every cost.

## Year 1, month by month

| month | paid AI Spot Reports a day | revenue | profit | cumulative (after $2,520 startup) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 0 | $447 | -$130 | -$2,650 |
| 2 | 0 | $670 | $73 | -$2,577 |
| 3 | 0 | $894 | $276 | -$2,301 |
| 4 | 0 | $1,341 | $682 | -$1,619 |
| 5 | 0 | $1,788 | $1,088 | -$530 |
| 6 | 0 | $2,235 | $1,495 | $964 |
| 7 | 1 | $2,682 | $1,901 | $2,865 |
| 8 | 1 | $3,129 | $2,307 | $5,172 |
| 9 | 1 | $3,576 | $2,713 | $7,885 |
| 10 | 1 | $4,023 | $3,119 | $11,004 |
| 11 | 1 | $4,470 | $3,525 | $14,530 |
| 12 | 1 | $4,470 | $3,525 | $18,055 |

- **Year 1 operating profit: $20,575** on $29,726 of revenue.
- After the $2,520 startup spend: $18,055.
- Startup money earned back: month 6.
- Cash you need before it pays for itself: **$2,650**.

## What if

| scenario | margin at plan | break-even a day | year 1 profit |
| --- | ---: | ---: | ---: |
| Base plan | 79% | 1 | $20,575 |
| Price -10% | 77% | 1 | $17,603 |
| Volume -20% | 76% | 1 | $15,173 |
| Unit costs +15% | 77% | 1 | $20,168 |

No red flags in these numbers. They are only as good as the inputs: check every cost against a real quote.
