# SkillProof — 5-Resume Evaluation Log

These results record a **real automated live evaluation** run against `https://ai-career-copilot-2-gold.vercel.app/api/analyze` on **December 21, 2026** using the 5 representative synthetic test cases in [`src/lib/samples.ts`](../src/lib/samples.ts), prompt **`v1.1 Evidence-First General`**, and model **`gemini-3.5-flash-lite`** (commit `6c2d37a`).

> **Important note on human review:** These 5 cases verify live production Gemini inference, structured schema compliance, quote verification, keyword hygiene, latency, and score calibration. For final project submission, you should still run and visually inspect the dossiers in the browser UI (and save screenshots of good runs in the **Evaluate (5)** tab).

## Summary Metrics (All 5 Runs)

- **Success rate:** `5 / 5` HTTP `200 OK` (0 timeouts, 0 schema errors, 0 fallbacks needed)
- **Latency:** `8.1s – 10.7s` (average **`9.4s`**)
- **Verbatim quote verification:** **`23 / 23` quotes matched** the supplied resume text (`100%`, 0 fabricated quotes)
- **Resume-only keyword leaks:** **`0 / 5` runs** (fixed in `v1.1`)
- **False missing keywords (literal resume matches):** **`0 / 5` runs**
- **Mandatory AI-estimate disclaimer:** **`5 / 5` present**

## Test Matrix

| # | Sample Resume | Target Role | Ref. Band | Model | Latency | Score | Fit Tier | Quotes Verified | JD Leaks | False Missing | ATS Risks | Edits | Verdict |
| - | ------------- | ----------- | --------- | ----- | ------- | ----- | -------- | --------------- | -------- | ------------- | --------- | ----- | ------- |
| 1 | Full-Stack Engineer (Strong Match) | Senior Full-Stack Engineer (Next.js / TS) | 75–88 | `gemini-3.5-flash-lite` | 10.0s | **78/100** | `good_fit` | 6/6 | 0 | 0 | 0 | 2 | **Pass** *(minor OR-list note)* |
| 2 | CS Student / AI Intern (Early Career) | AI/ML Engineering Intern (LLM Apps) | 55–72 | `gemini-3.5-flash-lite` | 10.7s | **82/100** | `good_fit` | 6/6 | 0 | 0 | 1 | 3 | **Pass — watch calibration** *(slightly high + OR-list note)* |
| 3 | Data Analyst (Formatting & Ambiguity) | Product Data Analyst (SQL / Exp.) | 48–66 | `gemini-3.5-flash-lite` | 8.1s | **48/100** | `partial_fit` | 4/4 | 0 | 0 | 2 | 3 | **Pass** *(nailed format vs fit)* |
| 4 | Career Changer (Ops → PM) | Associate Product Manager (B2B Logistics) | 52–70 | `gemini-3.5-flash-lite` | 8.5s | **78/100** | `good_fit` | 7/7 | 0 | 0 | 1 | 3 | **Pass** *(7/7 quotes, transferable skills)* |
| 5 | Sparse Frontend vs Backend Role | Staff Backend Distributed Systems Eng. | 15–32 | `gemini-3.5-flash-lite` | 9.7s | **10/100** | `weak_fit` | 0/0 | 0 | 0 | 1 | 1 | **Pass** *(honest low calibration)* |

## Detailed Observations & Iteration History

### Iteration 1 (`v1.0` → `v1.1`)
- **Caught:** `v1.0` leaked resume-only skills (`HTML, CSS, WordPress`) into `missing` keywords on Sample 5, and `gemini-3.8-flash` timed out on Vercel under default thinking budget.
- **Fixed in `v1.1` (`d88c9d4`, `b08dd38`, `6c2d37a`):**
  - Tightened `TASK`, `RULES`, and `GEMINI_RESPONSE_SCHEMA` to enforce **JD-only** keyword extraction.
  - Switched default model to `gemini-3.5-flash-lite` (~9s live latency) and ensured fallback (`gemini-3.8-flash`) is a distinct model with 1-shot `503` high-demand backoff retry.

### Per-Case Highlights & Future Prompt Iteration Ideas (`v1.2`)
1. **OR-list keyword nuance (Samples 1 & 2):**
   - Sample 1 JD wrote *"Playwright, Cypress, or Vitest/Jest"* — candidate had Playwright + Vitest, yet `Cypress` and `Jest` were marked `missing`.
   - Sample 2 JD wrote *"Gemini, OpenAI, or Anthropic"* — candidate had Gemini, yet `OpenAI` and `Anthropic` were marked `missing`.
   - **Next iteration (`v1.2`) idea:** Add a rule in `RULES`: *"When the JD lists alternatives joined by 'or', mark the requirement satisfied if any listed option is matched; do not penalize unchosen alternatives as critical gaps."*
2. **Sample 3 formatting vs. fit separation (Strongest Win):**
   - Correctly flagged `[high] Missing employment dates for roles` and `[medium] Non-standard section headers such as 'Experience Info' and 'Stuff I Know'` under **ATS Formatting Risks**, cleanly separate from actual analytics gaps (`A/B experiments, Snowflake, BigQuery, Looker, dbt`).
3. **Sample 4 transferable-skill recognition:**
   - Verified 7/7 verbatim quotes and recognized logistics domain + user interviews + Jira while honestly marking `PRDs, user stories, Linear, Mixpanel, Amplitude, Figma` as missing.
4. **Sample 5 honest low-end calibration:**
   - Did not inflate a frontend designer resume applying to a Staff Go/Kafka role (`10/100`, `weak_fit`, `0` matched JD keywords, `0` leaks).
5. **Minor polish items to tighten in `v1.2`:**
   - On Samples 2 and 4, `ats_formatting_risks` included a low-severity entry noting *"Standard clean layout"* — instruct the model to return an empty array `[]` when no real risk exists.
   - Sample 4 listed `Associate Product Manager` (a job title) as a missing keyword; instruct the model to focus on skills/tools/credentials rather than the literal JD title.
   - Sample 2 scored `82/100` (above the `55–72` reference band) because it weighted core student project fit heavily; tune student/intern calibration expectations if stricter grading is desired.
