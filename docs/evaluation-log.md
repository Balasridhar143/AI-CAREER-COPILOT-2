# SkillProof — 5-Resume Evaluation Log

Use this template (or the interactive **Evaluate (5)** tab inside SkillProof) to record **real, human-verified** evaluation runs. Do not mark any case as passed until you have run it live with a configured `GEMINI_API_KEY` and inspected every quote, keyword, and improvement suggestion.

## Evaluation Rubric

For each resume vs. job description run, verify:
1. **Score Realism:** Is `ats_score_estimate` calibrated to the actual evidence (e.g., strong match ~75–88, partial match ~48–70, weak/sparse mismatch ~15–35)?
2. **Evidence Accuracy:** Are `evidence_quote` snippets copied verbatim from the supplied resume text?
3. **Keyword Accuracy:** Are items labeled `missing` genuinely absent from the resume text?
4. **Formatting vs. Fit Separation:** Are `ats_formatting_risks` strictly about parsing/structure/clarity (not missing skills)?
5. **Actionable & Grounded Suggestions:** Are improvements specific to the resume and JD, with no fabricated metrics?

## Test Matrix

| # | Sample / Real Resume | Target Role | Reference Band | Prompt Version | Model Used | Score Given | Realistic? | Keywords Accurate? | Actionable? | Verdict | Screenshot |
| - | -------------------- | ----------- | -------------- | -------------- | ---------- | ----------- | ---------- | ------------------ | ----------- | ------- | ---------- |
| 1 | Resume 1 — Full-Stack Engineer (Strong Match) | Senior Full-Stack Engineer (Next.js / TS) | 75–88 | v1.0 baseline | `gemini-3.5-flash-lite` (fallback from `gemini-3.8-flash` timeout) | 78/100 | Yes | Yes | Too few (1 item) | Needs iteration (fixed in v1.1) | API run verified |
| 2 | Resume 2 — CS Student / AI Intern | AI/ML Engineering Intern (LLM Apps) | 55–72 | Pending | Pending | Pending | — | — | — | Pending human run | — |
| 3 | Resume 3 — Data Analyst (Formatting & Ambiguity) | Product Data Analyst (SQL / Exp.) | 48–66 | Pending | Pending | Pending | — | — | — | Pending human run | — |
| 4 | Resume 4 — Career Changer (Ops → PM) | Associate Product Manager (B2B Logistics) | 52–70 | Pending | Pending | Pending | — | — | — | Pending human run | — |
| 5 | Resume 5 — Sparse Frontend vs Backend Role | Staff Backend Distributed Systems Eng. | 15–32 | v1.0 baseline | `gemini-3.5-flash-lite` | 5/100 | Yes (strict) | **No** (included resume-only `HTML, CSS, WordPress`) | Too few (1 item) | Needs iteration (fixed in v1.1) | API run verified |

## Iteration Notes

- **Baseline run (`v1.0 Evidence-First General` on live Vercel API):**
  - **Finding 1 (Timeout):** `gemini-3.8-flash` hit the 50s timeout under default thinking budget; transparent fallback to `gemini-3.5-flash-lite` completed cleanly in ~4.4s. **Fix:** Set `thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }` for `gemini-3.8`/`gemini-4` models and `REQUEST_TIMEOUT_MS = 40000`.
  - **Finding 2 (Keyword hallucination source):** On Sample 5, `keyword_analysis` mistakenly listed resume-only skills (`HTML, CSS, WordPress`) under `missing`. **Fix:** Updated `TASK`, `RULES`, and `GEMINI_RESPONSE_SCHEMA` in `v1.1` to enforce *JD-only* keyword extraction.
  - **Finding 3 (Improvement count):** Only 1 improvement was returned in both runs. **Fix:** Updated `v1.1` to request 3–6 distinct prioritized improvements (or 2–4 for major mismatches).
- **Retest verification:** After Vercel redeploys `v1.1`, re-run Samples 1 and 5 to confirm `gemini-3.8-flash` latency, JD-only keywords, and 3+ improvements — then complete Samples 2, 3, and 4 manually with screenshots.
