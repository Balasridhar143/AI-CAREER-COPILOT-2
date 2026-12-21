import type { AnalysisMeta, AnalysisResult, EvaluationEntry } from './types';

const FIT_LABELS: Record<AnalysisResult['role_fit'], string> = {
  strong_fit: 'Strong Fit',
  good_fit: 'Good Fit',
  partial_fit: 'Partial Fit',
  weak_fit: 'Weak Fit',
  insufficient_evidence: 'Insufficient Evidence',
};

export function formatAnalysisMarkdown(analysis: AnalysisResult, meta: AnalysisMeta): string {
  const lines: string[] = [
    `# SkillProof Evaluation Dossier — ${analysis.detected_role_title}`,
    '',
    `- **Estimated ATS Alignment Score:** ${analysis.ats_score_estimate}/100 (AI estimate — not a hiring decision or guaranteed ATS score)`,
    `- **Role Fit:** ${FIT_LABELS[analysis.role_fit]}`,
    `- **Confidence:** ${analysis.confidence}`,
    `- **Model Used:** \`${meta.model}\`${meta.usedFallback ? ` (fallback from \`${meta.requestedModel}\`)` : ''}`,
    `- **Prompt Version:** ${meta.promptVersionName} (\`${meta.promptStyle}\`)`,
    `- **Analyzed At:** ${new Date(meta.timestamp).toLocaleString()}`,
    '',
    '## Overall Assessment',
    analysis.overall_assessment,
    '',
    '## Score Breakdown & Rationale',
    `- Keyword Alignment: ${analysis.score_breakdown.keyword_alignment}/100`,
    `- Role Requirements: ${analysis.score_breakdown.role_requirements}/100`,
    `- Experience Depth: ${analysis.score_breakdown.experience_depth}/100`,
    `- ATS Structure: ${analysis.score_breakdown.ats_structure}/100`,
    '',
    analysis.score_explanation,
    '',
    '## Explicitly Demonstrated Qualifications',
    ...(analysis.demonstrated_qualifications.length
      ? analysis.demonstrated_qualifications.map(
          (item) =>
            `- **${item.requirement}** (${item.source_section || 'Resume'})\n  - Quote: "${item.evidence_quote}"\n  - Note: ${item.assessment}`
        )
      : ['- None clearly verified from the supplied text.']),
    '',
    '## Partial Evidence',
    ...(analysis.partial_evidence.length
      ? analysis.partial_evidence.map(
          (item) =>
            `- **${item.requirement}** (${item.source_section || 'Resume'})\n  - Quote: "${item.evidence_quote}"\n  - Note: ${item.assessment}`
        )
      : ['- None flagged.']),
    '',
    '## Not Found in Resume',
    '> Absence from the resume text is not proof the candidate lacks the skill.',
    ...(analysis.not_found_qualifications.length
      ? analysis.not_found_qualifications.map(
          (item) => `- **[${item.importance.toUpperCase()}] ${item.requirement}:** ${item.note}`
        )
      : ['- No major job requirements missing from the text.']),
    '',
    '## Keyword Analysis',
    ...(analysis.keyword_analysis.length
      ? analysis.keyword_analysis.map(
          (kw) => `- **${kw.term}** — \`${kw.status}\` (${kw.importance}): ${kw.evidence_or_note}`
        )
      : ['- No keywords extracted.']),
    '',
    '## ATS Formatting & Parsing Risks',
    ...(analysis.ats_formatting_risks.length
      ? analysis.ats_formatting_risks.map(
          (risk) => `- **[${risk.severity.toUpperCase()}] ${risk.issue}:** ${risk.recommendation}`
        )
      : ['- No major formatting risks detected in the extracted text.']),
    '',
    '## Prioritized Improvements',
    ...(analysis.prioritized_improvements.length
      ? analysis.prioritized_improvements.map((imp, idx) => {
          const parts = [
            `${idx + 1}. **[${imp.priority.toUpperCase()} · ${imp.target_section}]** ${imp.action}`,
            `   - *Why:* ${imp.rationale}`,
          ];
          if (imp.original_excerpt) {
            parts.push(`   - *Original:* "${imp.original_excerpt}"`);
          }
          if (imp.suggested_rewrite) {
            parts.push(`   - *Grounded Rewrite:* ${imp.suggested_rewrite}`);
          }
          if (imp.grounded_warning) {
            parts.push(`   - *Verify:* ${imp.grounded_warning}`);
          }
          return parts.join('\n');
        })
      : ['- No edits suggested.']),
    '',
    '## Uncertainty & Disclaimer',
    analysis.uncertainty_notes ? `**Uncertainty:** ${analysis.uncertainty_notes}\n` : '',
    analysis.disclaimer,
  ];
  return lines.join('\n');
}

export function formatEvaluationsMarkdown(entries: EvaluationEntry[]): string {
  const header = [
    '# SkillProof — 5-Resume Evaluation Log',
    '',
    `Exported: ${new Date().toLocaleString()}`,
    '',
    '| Resume | Target Role | Prompt Version | Model | Score | Realistic? | Keywords Accurate? | Actionable? | Verdict |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  ];

  const rows = entries.map(
    (e) =>
      `| ${e.label.replace(/\|/g, '/')} | ${e.targetRole.replace(/\|/g, '/')} | ${e.promptVersion || '—'} | ${e.modelUsed || '—'} | ${e.atsScore === '' ? '—' : `${e.atsScore}/100`} | ${e.scoreRealistic || '—'} | ${e.missingKeywordsAccurate || '—'} | ${e.suggestionsActionable || '—'} | ${e.verdict} |`
  );

  const notes = [
    '',
    '## Observations & Iteration Notes',
    ...entries.flatMap((e) => [
      `### ${e.label}`,
      `- **Status:** ${e.verdict}`,
      `- **Tested At:** ${e.testedAt || 'Not yet tested'}`,
      `- **Observations:** ${e.observations || '—'}`,
      `- **Prompt Iteration Action:** ${e.iterationAction || '—'}`,
      `- **Screenshot / Artifact Ref:** ${e.screenshotRef || '—'}`,
      '',
    ]),
  ];

  return [...header, ...rows, ...notes].join('\n');
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
