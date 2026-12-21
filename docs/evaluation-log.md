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
| 1 | Resume 1 — Full-Stack Engineer (Strong Match) | Senior Full-Stack Engineer (Next.js / TS) | 75–88 | v1.1 | `gemini-3.5-flash-lite` (fallback from `gemini-3.8-flash` timeout) | 78/100 | Yes | Yes | 2 items (good) | Verified API run (needs human UI check) | API run verified |
| 2 | Resume 2 — CS Student / AI Intern | AI/ML Engineering Intern (LLM Apps) | 55–72 | Pending | Pending | Pending | — | — | — | Pending human run | — |
| 3 | Resume 3 — Data Analyst (Formatting & Ambiguity) | Product Data Analyst (SQL / Exp.) | 48–66 | Pending | Pending | Pending | — | — | — | Pending human run | — |
| 4 | Resume 4 — Career Changer (Ops → PM) | Associate Product Manager (B2B Logistics) | 52–70 | Pending | Pending | Pending | — | — | — | Pending human run | — |
| 5 | Resume 5 — Sparse Frontend vs Backend Role | Staff Backend Distributed Systems Eng. | 15–32 | v1.1 | `gemini-3.5-flash-lite` | 10/100 | Yes (strict) | **Yes** (v1.1 fixed resume-only leak!) | 1 strategic item | Verified API run (needs human UI check) | API run verified |

## Iteration Notes

- **Baseline run (`v1.0 Evidence-First General` on live Vercel API):**
  - `gemini-3.8-flash` timed out at 50s; fallback to `gemini-3.5-flash-lite` succeeded cleanly.
  - Sample 5 accidentally included resume-only skills (`HTML, CSS, WordPress`) inside `missing` keywords.
  - Both runs returned only 1 improvement item.
- **Prompt iteration (`v1.1 Evidence-First General`) & retest results:**
  - **Keyword fix confirmed:** Sample 5 retest returned `Go, Rust, Java, Apache Kafka, Kubernetes, Terraform, AWS, Prometheus` — zero resume-only leakage.
  - **Default model optimization:** Because `gemini-3.8-flash` still timed out at 40s on Vercel free-tier calls while `gemini-3.5-flash-lite` returned validated structured JSON in **~4.0s**, SkillProof now defaults to `gemini-3.5-flash-lite` and keeps `gemini-3.8-flash` as an optional deeper-comparison model.
  - **Remaining:** Run Samples 2, 3, and 4 interactively in the browser UI, save screenshots, and complete final human review.
