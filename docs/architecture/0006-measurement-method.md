# 0006: Measurement: individual observations with context, never universal rankings

- **Status:** Accepted (2026-12-03). For V1's platform scope (Gemini API only, no web search) see 0008.
- **Context:** AI answers vary by model version, wording, country, language, time and from one run to the next. One answer is a sample, not a ranking.
- **Decision:**
  - Store every answer as an append-only **observation**. Each one records:
    - platform, model and model version
    - prompt snapshot and category
    - country and language
    - timestamp and sample index
    - request parameters
    - the raw response
  - Extracted mentions and citations record their `method`, `method_version` and `confidence`.
  - Metrics are derived, recomputable snapshots carrying `n` and Wilson confidence intervals.
  - Reports say "mentioned in X of N answers (95% CI …)" and never "ranked #1 on ChatGPT".
  - Extraction quality is measured against a labelled evaluation set before it is claimed.
- **Consequences:**
  - Sampling multiplies API cost by k, so k is set per plan and capped by per-org budgets.
  - Old observations can be re-extracted when the extractor improves.
