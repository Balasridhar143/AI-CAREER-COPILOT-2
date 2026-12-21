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
| 1 | Resume 1 — Full-Stack Engineer (Strong Match) | Senior Full-Stack Engineer (Next.js / TS) | 75–88 | Pending | Pending | Pending | — | — | — | Pending human run | — |
| 2 | Resume 2 — CS Student / AI Intern | AI/ML Engineering Intern (LLM Apps) | 55–72 | Pending | Pending | Pending | — | — | — | Pending human run | — |
| 3 | Resume 3 — Data Analyst (Formatting & Ambiguity) | Product Data Analyst (SQL / Exp.) | 48–66 | Pending | Pending | Pending | — | — | — | Pending human run | — |
| 4 | Resume 4 — Career Changer (Ops → PM) | Associate Product Manager (B2B Logistics) | 52–70 | Pending | Pending | Pending | — | — | — | Pending human run | — |
| 5 | Resume 5 — Sparse Frontend vs Backend Role | Staff Backend Distributed Systems Eng. | 15–32 | Pending | Pending | Pending | — | — | — | Pending human run | — |

## Iteration Notes

- **Baseline run (`v1.0 Evidence-First General`):** Pending live `GEMINI_API_KEY` execution.
- **Prompt changes after baseline:** Document what failed (e.g., inflated scores, vague advice, false missing keywords) and which section (`ROLE`, `TASK`, `FORMAT`, or `RULES`) you updated in **Prompt Studio**.
- **Retest verification:** Save screenshots of strong outputs (e.g., `docs/screenshots/eval-1-v1.1.png`) and export your interactive matrix using **Export .md** inside the app.
