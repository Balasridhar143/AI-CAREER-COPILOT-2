'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileWarning,
  HelpCircle,
  MinusCircle,
  Printer,
  Quote,
  Sparkles,
} from 'lucide-react';
import { downloadTextFile, formatAnalysisMarkdown } from '@/lib/export';
import type {
  AnalysisMeta,
  AnalysisResult,
  FitTier,
  ModelOption,
  PriorityLevel,
} from '@/lib/types';

interface ResultsDossierProps {
  analysis: AnalysisResult;
  meta: AnalysisMeta;
  warnings: string[];
  models: ModelOption[];
  onCompareWithModel: (modelId: string) => void;
}

const FIT_META: Record<
  FitTier,
  { label: string; className: string }
> = {
  strong_fit: {
    label: 'Strong Fit',
    className: 'bg-[var(--good-bg)] text-[var(--good-ink)] border-[var(--good-border)]',
  },
  good_fit: {
    label: 'Good Fit',
    className: 'bg-[var(--accent-soft)] text-[var(--accent)] border-[#B7D7D2]',
  },
  partial_fit: {
    label: 'Partial Fit',
    className: 'bg-[var(--warn-bg)] text-[var(--warn-ink)] border-[var(--warn-border)]',
  },
  weak_fit: {
    label: 'Weak Fit',
    className: 'bg-[var(--miss-bg)] text-[var(--miss-ink)] border-[var(--miss-border)]',
  },
  insufficient_evidence: {
    label: 'Insufficient Evidence',
    className: 'bg-[var(--bg-inset)] text-[var(--ink-secondary)] border-[var(--rule-strong)]',
  },
};

const PRIORITY_STYLE: Record<PriorityLevel, string> = {
  high: 'bg-[var(--miss-bg)] text-[var(--miss-ink)] border-[var(--miss-border)]',
  medium: 'bg-[var(--warn-bg)] text-[var(--warn-ink)] border-[var(--warn-border)]',
  low: 'bg-[var(--bg-inset)] text-[var(--ink-secondary)] border-[var(--rule)]',
};

function scoreTone(score: number): string {
  if (score >= 78) return 'var(--good-ink)';
  if (score >= 55) return 'var(--warn-ink)';
  return 'var(--miss-ink)';
}

function BreakdownBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between text-[12.5px]">
        <span className="text-[var(--ink-secondary)] font-medium">{label}</span>
        <span className="font-mono font-semibold text-[var(--ink-primary)]">{value}</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-[var(--bg-inset)] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: scoreTone(value) }}
        />
      </div>
    </div>
  );
}

export default function ResultsDossier({
  analysis,
  meta,
  warnings,
  models,
  onCompareWithModel,
}: ResultsDossierProps) {
  const [copied, setCopied] = useState(false);
  const [showRawJson, setShowRawJson] = useState(false);
  const [keywordFilter, setKeywordFilter] = useState<'all' | 'matched' | 'partial' | 'missing'>('all');

  const fit = FIT_META[analysis.role_fit] ?? FIT_META.partial_fit;
  const alternateModels = models.filter((m) => m.id !== meta.model);

  const filteredKeywords =
    keywordFilter === 'all'
      ? analysis.keyword_analysis
      : analysis.keyword_analysis.filter((k) => k.status === keywordFilter);

  const kwCounts = {
    matched: analysis.keyword_analysis.filter((k) => k.status === 'matched').length,
    partial: analysis.keyword_analysis.filter((k) => k.status === 'partial').length,
    missing: analysis.keyword_analysis.filter((k) => k.status === 'missing').length,
  };

  const handleCopyMarkdown = async () => {
    const md = formatAnalysisMarkdown(analysis, meta);
    await navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportJson = () => {
    const slug = analysis.detected_role_title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'analysis';
    downloadTextFile(
      `skillproof-${slug}.json`,
      JSON.stringify({ meta, analysis }, null, 2),
      'application/json'
    );
  };

  const handleExportMarkdown = () => {
    const slug = analysis.detected_role_title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'analysis';
    downloadTextFile(
      `skillproof-${slug}.md`,
      formatAnalysisMarkdown(analysis, meta),
      'text/markdown;charset=utf-8'
    );
  };

  return (
    <article className="animate-dossier print-dossier space-y-6">
      {/* Transparent Fallback Warnings */}
      {warnings.length > 0 && (
        <div className="no-print rounded-md border border-[var(--warn-border)] bg-[var(--warn-bg)] px-4 py-2.5 text-[13px] text-[var(--warn-ink)] flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <div className="space-y-0.5">
            {warnings.map((w, i) => (
              <p key={i}>{w}</p>
            ))}
          </div>
        </div>
      )}

      {/* Executive Summary Sheet */}
      <section className="rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] overflow-hidden print-break-inside-avoid">
        {/* Top Metadata & Actions */}
        <div className="px-5 py-3 border-b border-[var(--rule)] bg-[var(--bg-inset)]/55 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11.5px] text-[var(--ink-secondary)]">
            <span className="font-semibold text-[var(--accent)]">DOSSIER</span>
            <span>·</span>
            <span>{meta.model}</span>
            {meta.usedFallback && (
              <span className="text-[var(--warn-ink)]">(fallback)</span>
            )}
            <span>·</span>
            <span title={meta.promptStyle}>{meta.promptVersionName}</span>
            <span>·</span>
            <span>{(meta.durationMs / 1000).toFixed(1)}s</span>
            <span>·</span>
            <span>{new Date(meta.timestamp).toLocaleString()}</span>
          </div>

          <div className="no-print flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleCopyMarkdown()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--rule-strong)] bg-white text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
            >
              {copied ? (
                <Check className="w-3 h-3 text-[var(--good-ink)]" aria-hidden="true" />
              ) : (
                <Copy className="w-3 h-3" aria-hidden="true" />
              )}
              {copied ? 'Copied' : 'Copy MD'}
            </button>
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--rule-strong)] bg-white text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
            >
              <Download className="w-3 h-3" aria-hidden="true" />
              .md
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--rule-strong)] bg-white text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
            >
              <Download className="w-3 h-3" aria-hidden="true" />
              .json
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--rule-strong)] bg-white text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
            >
              <Printer className="w-3 h-3" aria-hidden="true" />
              Print / PDF
            </button>
          </div>
        </div>

        {/* Main Score & Assessment Grid */}
        <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Score Column */}
          <div className="lg:col-span-4 flex flex-col justify-between lg:border-r lg:border-[var(--rule)] lg:pr-7">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                ATS-Style Alignment Estimate
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span
                  className="font-serif text-[64px] leading-none font-medium tracking-tight"
                  style={{ color: scoreTone(analysis.ats_score_estimate) }}
                >
                  {analysis.ats_score_estimate}
                </span>
                <span className="font-mono text-[16px] text-[var(--ink-muted)]">/ 100</span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[12px] font-semibold ${fit.className}`}
                >
                  {fit.label}
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full border border-[var(--rule)] bg-[var(--bg-paper)] font-mono text-[11px] text-[var(--ink-secondary)]">
                  Confidence: {analysis.confidence}
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <BreakdownBar
                label="Keyword Alignment"
                value={analysis.score_breakdown.keyword_alignment}
              />
              <BreakdownBar
                label="Role Requirements"
                value={analysis.score_breakdown.role_requirements}
              />
              <BreakdownBar
                label="Experience Depth"
                value={analysis.score_breakdown.experience_depth}
              />
              <BreakdownBar
                label="ATS Structure"
                value={analysis.score_breakdown.ats_structure}
              />
            </div>
          </div>

          {/* Narrative Column */}
          <div className="lg:col-span-8 flex flex-col justify-between gap-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--accent)]">
                {analysis.detected_role_title}
              </p>
              <h2 className="mt-1 font-serif text-[26px] font-medium leading-snug text-[var(--ink-primary)]">
                Overall Evidence Assessment
              </h2>
              <p className="mt-2.5 text-[15px] leading-[1.65] text-[var(--ink-primary)]">
                {analysis.overall_assessment}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-md border border-[var(--rule)] bg-[var(--bg-paper)] p-3.5">
                <div className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--ink-muted)] mb-1">
                  Why this score estimate
                </div>
                <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                  {analysis.score_explanation}
                </p>
              </div>
              <div className="rounded-md border border-[var(--rule)] bg-[var(--bg-paper)] p-3.5">
                <div className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--ink-muted)] mb-1">
                  Role fit rationale
                </div>
                <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                  {analysis.role_fit_rationale}
                </p>
              </div>
            </div>

            {analysis.uncertainty_notes && (
              <div className="rounded-md border border-[var(--info-border)] bg-[var(--info-bg)] px-3.5 py-2.5 text-[12.5px] text-[var(--info-ink)] flex items-start gap-2">
                <HelpCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <strong className="font-semibold">Uncertainty &amp; evidence limits:</strong>{' '}
                  {analysis.uncertainty_notes}
                </div>
              </div>
            )}

            {/* Quick Compare with Another Model */}
            {alternateModels.length > 0 && (
              <div className="no-print pt-3 border-t border-[var(--rule)] flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                <span className="text-[var(--ink-muted)]">
                  Want to compare consistency across Gemini models?
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {alternateModels.slice(0, 2).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onCompareWithModel(m.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--rule-strong)] bg-[var(--bg-paper)] text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
                    >
                      <Sparkles className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
                      Re-run with {m.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Three-Column Evidence Matrix */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-serif text-[23px] font-medium text-[var(--ink-primary)]">
            Evidence-Backed Qualification Review
          </h3>
          <span className="text-[12px] text-[var(--ink-muted)] hidden sm:inline">
            Missing from resume ≠ lacks the skill
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Demonstrated */}
          <div className="rounded-lg border border-[var(--good-border)] bg-[var(--bg-surface)] flex flex-col print-break-inside-avoid">
            <div className="px-4 py-3 border-b border-[var(--good-border)] bg-[var(--good-bg)] flex items-center justify-between">
              <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[var(--good-ink)]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                Demonstrated
              </div>
              <span className="font-mono text-[11.5px] text-[var(--good-ink)]">
                {analysis.demonstrated_qualifications.length}
              </span>
            </div>
            <div className="p-4 space-y-4">
              {analysis.demonstrated_qualifications.length === 0 ? (
                <p className="text-[13px] text-[var(--ink-muted)]">
                  No job requirements were explicitly substantiated in the text.
                </p>
              ) : (
                analysis.demonstrated_qualifications.map((item, i) => (
                  <div key={i} className="pb-3.5 border-b border-[var(--rule)] last:border-0 last:pb-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[13.5px] font-semibold text-[var(--ink-primary)] leading-snug">
                        {item.requirement}
                      </p>
                      {item.source_section && (
                        <span className="shrink-0 font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-inset)] text-[var(--ink-secondary)]">
                          {item.source_section}
                        </span>
                      )}
                    </div>
                    {item.evidence_quote && (
                      <blockquote className="flex gap-1.5 text-[12px] italic text-[var(--ink-secondary)] border-l-2 border-[var(--good-border)] pl-2.5 py-0.5">
                        <Quote className="w-3 h-3 text-[var(--good-ink)] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item.evidence_quote}</span>
                      </blockquote>
                    )}
                    <p className="text-[12.5px] text-[var(--ink-secondary)] leading-relaxed">
                      {item.assessment}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Partial Evidence */}
          <div className="rounded-lg border border-[var(--warn-border)] bg-[var(--bg-surface)] flex flex-col print-break-inside-avoid">
            <div className="px-4 py-3 border-b border-[var(--warn-border)] bg-[var(--warn-bg)] flex items-center justify-between">
              <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[var(--warn-ink)]">
                <MinusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                Partial Evidence
              </div>
              <span className="font-mono text-[11.5px] text-[var(--warn-ink)]">
                {analysis.partial_evidence.length}
              </span>
            </div>
            <div className="p-4 space-y-4">
              {analysis.partial_evidence.length === 0 ? (
                <p className="text-[13px] text-[var(--ink-muted)]">
                  No partial or adjacent-only qualifications flagged.
                </p>
              ) : (
                analysis.partial_evidence.map((item, i) => (
                  <div key={i} className="pb-3.5 border-b border-[var(--rule)] last:border-0 last:pb-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[13.5px] font-semibold text-[var(--ink-primary)] leading-snug">
                        {item.requirement}
                      </p>
                      {item.source_section && (
                        <span className="shrink-0 font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-inset)] text-[var(--ink-secondary)]">
                          {item.source_section}
                        </span>
                      )}
                    </div>
                    {item.evidence_quote && (
                      <blockquote className="flex gap-1.5 text-[12px] italic text-[var(--ink-secondary)] border-l-2 border-[var(--warn-border)] pl-2.5 py-0.5">
                        <Quote className="w-3 h-3 text-[var(--warn-ink)] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item.evidence_quote}</span>
                      </blockquote>
                    )}
                    <p className="text-[12.5px] text-[var(--ink-secondary)] leading-relaxed">
                      {item.assessment}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Not Found in Resume */}
          <div className="rounded-lg border border-[var(--miss-border)] bg-[var(--bg-surface)] flex flex-col print-break-inside-avoid">
            <div className="px-4 py-3 border-b border-[var(--miss-border)] bg-[var(--miss-bg)] flex items-center justify-between">
              <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[var(--miss-ink)]">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                Not Found in Text
              </div>
              <span className="font-mono text-[11.5px] text-[var(--miss-ink)]">
                {analysis.not_found_qualifications.length}
              </span>
            </div>
            <div className="p-4 space-y-4">
              {analysis.not_found_qualifications.length === 0 ? (
                <p className="text-[13px] text-[var(--ink-muted)]">
                  All major job requirements appear represented in the resume.
                </p>
              ) : (
                analysis.not_found_qualifications.map((item, i) => (
                  <div key={i} className="pb-3.5 border-b border-[var(--rule)] last:border-0 last:pb-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[13.5px] font-semibold text-[var(--ink-primary)] leading-snug">
                        {item.requirement}
                      </p>
                      <span
                        className={`shrink-0 font-mono text-[10px] uppercase px-1.5 py-0.5 rounded border ${PRIORITY_STYLE[item.importance]}`}
                      >
                        {item.importance}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[var(--ink-secondary)] leading-relaxed">
                      {item.note}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Keyword Analysis + ATS Formatting Risks */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Keywords */}
        <div className="lg:col-span-7 rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] print-break-inside-avoid">
          <div className="px-5 py-3.5 border-b border-[var(--rule)] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-[20px] font-medium text-[var(--ink-primary)]">
                Keyword &amp; Skill Coverage
              </h3>
              <p className="text-[12px] text-[var(--ink-muted)]">
                Terms pulled directly from the job description
              </p>
            </div>
            <div className="no-print flex items-center gap-1 rounded-md border border-[var(--rule)] bg-[var(--bg-paper)] p-0.5 text-[11.5px] font-medium">
              {(
                [
                  ['all', `All (${analysis.keyword_analysis.length})`],
                  ['matched', `Matched (${kwCounts.matched})`],
                  ['partial', `Partial (${kwCounts.partial})`],
                  ['missing', `Missing (${kwCounts.missing})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setKeywordFilter(key)}
                  className={`px-2 py-1 rounded transition-colors ${
                    keywordFilter === key
                      ? 'bg-white text-[var(--ink-primary)] shadow-xs border border-[var(--rule)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 overflow-x-auto">
            {filteredKeywords.length === 0 ? (
              <p className="text-[13px] text-[var(--ink-muted)]">
                No keywords in this category.
              </p>
            ) : (
              <div className="space-y-2.5">
                {filteredKeywords.map((kw, i) => {
                  const statusStyle =
                    kw.status === 'matched'
                      ? 'bg-[var(--good-bg)] text-[var(--good-ink)] border-[var(--good-border)]'
                      : kw.status === 'partial'
                      ? 'bg-[var(--warn-bg)] text-[var(--warn-ink)] border-[var(--warn-border)]'
                      : 'bg-[var(--miss-bg)] text-[var(--miss-ink)] border-[var(--miss-border)]';
                  return (
                    <div
                      key={i}
                      className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 sm:gap-4 pb-2.5 border-b border-[var(--rule)] last:border-0 last:pb-0"
                    >
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`inline-block font-mono text-[10.5px] uppercase px-1.5 py-0.5 rounded border ${statusStyle}`}
                        >
                          {kw.status}
                        </span>
                        <span className="text-[13.5px] font-semibold text-[var(--ink-primary)]">
                          {kw.term}
                        </span>
                        <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                          ({kw.importance})
                        </span>
                      </div>
                      <p className="text-[12.5px] text-[var(--ink-secondary)] sm:text-right">
                        {kw.evidence_or_note}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ATS Formatting Risks */}
        <div className="lg:col-span-5 rounded-lg border border-[var(--info-border)] bg-[var(--bg-surface)] print-break-inside-avoid">
          <div className="px-5 py-3.5 border-b border-[var(--info-border)] bg-[var(--info-bg)]/70">
            <div className="flex items-center gap-2">
              <FileWarning className="w-4 h-4 text-[var(--info-ink)] shrink-0" aria-hidden="true" />
              <h3 className="font-serif text-[20px] font-medium text-[var(--ink-primary)]">
                ATS Formatting Risks
              </h3>
            </div>
            <p className="text-[12px] text-[var(--info-ink)] mt-0.5">
              Parsing &amp; structure only — separate from skill gaps
            </p>
          </div>
          <div className="p-5 space-y-4">
            {analysis.ats_formatting_risks.length === 0 ? (
              <p className="text-[13px] text-[var(--ink-secondary)]">
                No notable plain-text parsing or formatting issues were detected in the supplied text.
              </p>
            ) : (
              analysis.ats_formatting_risks.map((risk, i) => (
                <div key={i} className="pb-3.5 border-b border-[var(--rule)] last:border-0 last:pb-0 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13.5px] font-semibold text-[var(--ink-primary)]">
                      {risk.issue}
                    </p>
                    <span
                      className={`shrink-0 font-mono text-[10px] uppercase px-1.5 py-0.5 rounded border ${PRIORITY_STYLE[risk.severity]}`}
                    >
                      {risk.severity}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[var(--ink-secondary)] leading-relaxed">
                    {risk.recommendation}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Prioritized Improvements & Grounded Rewrites */}
      <section className="rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--rule)] flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="font-serif text-[23px] font-medium text-[var(--ink-primary)]">
              Prioritized Improvements
            </h3>
            <p className="text-[12.5px] text-[var(--ink-muted)] mt-0.5">
              Ordered by likely impact. Rewrites stay grounded in your actual experience — replace
              bracketed placeholders only with verified facts.
            </p>
          </div>
          <span className="font-mono text-[11.5px] text-[var(--ink-muted)]">
            {analysis.prioritized_improvements.length} items
          </span>
        </div>

        <div className="divide-y divide-[var(--rule)]">
          {analysis.prioritized_improvements.map((imp, idx) => (
            <div key={idx} className="p-5 space-y-3 print-break-inside-avoid">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11.5px] text-[var(--ink-muted)]">
                  #{idx + 1}
                </span>
                <span
                  className={`font-mono text-[10.5px] uppercase px-2 py-0.5 rounded border font-semibold ${PRIORITY_STYLE[imp.priority]}`}
                >
                  {imp.priority} impact
                </span>
                <span className="font-mono text-[10.5px] px-2 py-0.5 rounded bg-[var(--bg-inset)] text-[var(--ink-secondary)]">
                  {imp.target_section}
                </span>
                <span className="font-mono text-[10.5px] text-[var(--ink-muted)]">
                  · {imp.category}
                </span>
              </div>

              <div>
                <h4 className="text-[15px] font-semibold text-[var(--ink-primary)]">
                  {imp.action}
                </h4>
                <p className="mt-1 text-[13.5px] text-[var(--ink-secondary)] leading-relaxed">
                  {imp.rationale}
                </p>
              </div>

              {(imp.original_excerpt || imp.suggested_rewrite) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {imp.original_excerpt && (
                    <div className="rounded-md border border-[var(--rule)] bg-[var(--bg-paper)] p-3">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] mb-1">
                        Current resume excerpt
                      </div>
                      <p className="text-[12.5px] text-[var(--ink-secondary)] leading-relaxed">
                        {imp.original_excerpt}
                      </p>
                    </div>
                  )}
                  {imp.suggested_rewrite && (
                    <div className="rounded-md border border-[var(--accent)]/25 bg-[var(--accent-soft)]/50 p-3">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] mb-1">
                        Grounded rewrite draft
                      </div>
                      <p className="text-[12.5px] text-[var(--ink-primary)] leading-relaxed">
                        {imp.suggested_rewrite}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {imp.grounded_warning && (
                <p className="text-[12px] text-[var(--warn-ink)] bg-[var(--warn-bg)] border border-[var(--warn-border)] rounded px-3 py-1.5">
                  <strong>Verify before using:</strong> {imp.grounded_warning}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Disclaimer & Raw JSON Inspector */}
      <section className="space-y-3">
        <div className="rounded-md border border-[var(--rule)] bg-[var(--bg-inset)]/60 px-4 py-3 text-[12.5px] text-[var(--ink-secondary)]">
          <strong className="text-[var(--ink-primary)]">Estimate Disclaimer:</strong>{' '}
          {analysis.disclaimer}
        </div>

        <div className="no-print rounded-md border border-[var(--rule)] bg-[var(--bg-surface)] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowRawJson((v) => !v)}
            className="w-full px-4 py-2.5 flex items-center justify-between text-[12.5px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-paper)]"
            aria-expanded={showRawJson}
          >
            <span className="font-mono">Structured JSON Output Inspector (Zod-validated)</span>
            {showRawJson ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
          {showRawJson && (
            <pre className="p-4 border-t border-[var(--rule)] bg-[#17191C] text-[#E5E7EB] font-mono text-[11.5px] leading-relaxed overflow-x-auto max-h-[420px]">
              {JSON.stringify({ meta, analysis }, null, 2)}
            </pre>
          )}
        </div>
      </section>
    </article>
  );
}
