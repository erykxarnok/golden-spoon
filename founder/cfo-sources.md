# Where every number in numbers.json comes from

Gathered 2026-11-15 through web search; pages could not be opened directly from this session. **Check each link before money moves.** Labels: **published** = the vendor's own pricing page or docs (via search); **estimate** = my calculation, with the reasoning; **assumption** = a business decision you had no preference on, so I used the first option offered.

## Price
- **$149** per AI Spot Report: `founder/pricing.md` (kept at $149, test $99).

## Variable cost per paid report (15 questions × 3 platforms, plus analysis)

| Line | Cost | Source |
|---|---:|---|
| OpenAI web search, per answer ~$0.07 | $1.05 | **Estimate.** Published: web search $10 per 1,000 calls + search-content tokens at model input rates ([OpenAI pricing](https://openai.com/api/pricing/)); GPT-5 $1.25 in / $10 out per 1M tokens ([GPT-5 model page](https://developers.openai.com/api/docs/models/gpt-5)). Assumed ~10k search tokens in and ~2–4k reasoning/answer tokens out per call. Forum reports say real web-search bills can run higher ([community thread](https://community.openai.com/t/heads-up-web-search-tool-billing-can-be-higher-than-you-expect-here-s-why/1236954)). **Measure on the real dashboard.** |
| Gemini grounding, per answer ~$0.04 | $0.60 | **Published** $35 per 1,000 grounded prompts for 2.5 Flash after a free daily allowance ([Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing)), plus a small token estimate. The free allowance (1,500/day; sources disagree with 500) is ignored here to be conservative. |
| Perplexity Sonar, per answer ~$0.01 | $0.15 | **Estimate.** The published per-request fees found were for Sonar Pro / Reasoning Pro, $6–$14 per 1,000 requests ([Perplexity pricing](https://docs.perplexity.ai/docs/getting-started/pricing)); base Sonar's table wasn't returned. Verify. |
| Analysis calls (profile, question top-up, competitor filter, interpretation) | $0.12 | **Estimate:** about 4 GPT-5 calls without search at about $0.03 each. |
| Free previews behind each sale | $10.20 | **Estimate.** One preview is 4 questions × 3 platforms ≈ $0.48, plus a profile call ≈ $0.51. At 5% preview-to-paid (the panel's buy rate, which `/founder-consumer` says is an upper bound), there are 20 previews per sale. |
| NOWPayments fee | $1.49 | **Published:** 1% for single-currency payments ([NOWPayments](https://nowpayments.io/help/about-nowpayments)); older pages say 0.5%. |
| *(Card alternative)* Stripe 2.9% + $0.30 | *$4.62* | **Published** ([Stripe pricing](https://stripe.com/pricing)); used only in the what-if. |

## Fixed monthly

| Line | Cost | Source |
|---|---:|---|
| Vercel Pro | $20 | **Published** ([Vercel pricing](https://vercel.com/pricing)). Usage beyond the included $20 credit is extra. |
| Neon Postgres | $15 | **Published estimate** of typical small spend; usage-based, no minimum ([Neon pricing](https://neon.com/pricing)) |
| Domain | $1.25 | **Estimate** (~$15/year) |
| Marketing | $500 | **Assumption** (you had no preference) |
| Salaries | $0 | **Assumption** (you had no preference). See the $2,000/month what-if. |

## Startup (one-off)

| Line | Cost | Source |
|---|---:|---|
| Lawyer review + launch costs | $2,500 | **Assumption** (you had no preference). Get a real quote. |
| 10 real end-to-end test reports (board condition) | $20 | **Estimate:** 10 × ~$1.92 API cost |

## Volume

- **Plan: 1 paid report a day.** This is an **assumption** (you had no preference).
- **Ramp:** 0.1 a day in month 1, rising to 1 a day by month 11. Sanity check against the panel: at a 5% preview-to-paid rate, 1 sale a day needs about **20 free previews a day (≈600 a month)**. Nothing yet shows that $500 a month of marketing produces that traffic. The panel's 5% is itself an upper bound, measured while checkout was crypto-only, where 19 of 20 buyers objected.
