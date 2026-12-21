'use client';

import {
  ArrowUpRight,
  Download,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { downloadTextFile, formatEvaluationsMarkdown } from '@/lib/export';
import { SAMPLE_CASES } from '@/lib/samples';
import type { EvalVerdict, EvaluationEntry } from '@/lib/types';

interface EvaluateViewProps {
  evaluations: EvaluationEntry[];
  onUpdate: (entry: EvaluationEntry) => void;
  onAdd: (entry: EvaluationEntry) => void;
  onReset: () => void;
  onLoadSampleIntoAnalyzer: (payload: {
    sampleId: string;
    resume: string;
    jobDescription: string;
  }) => void;
  onGoPromptStudio: () => void;
}

const VERDICT_OPTIONS: Array<{ value: EvalVerdict; label: string }> = [
  { value: 'pending', label: 'Pending human review' },
  { value: 'pass', label: 'Pass (accurate & useful)' },
  { value: 'needs_iteration', label: 'Needs prompt iteration' },
  { value: 'fail', label: 'Fail (inaccurate / generic)' },
];

const VERDICT_STYLE: Record<EvalVerdict, string> = {
  pending: 'bg-[var(--bg-inset)] text-[var(--ink-secondary)] border-[var(--rule)]',
  pass: 'bg-[var(--good-bg)] text-[var(--good-ink)] border-[var(--good-border)]',
  needs_iteration: 'bg-[var(--warn-bg)] text-[var(--warn-ink)] border-[var(--warn-border)]',
  fail: 'bg-[var(--miss-bg)] text-[var(--miss-ink)] border-[var(--miss-border)]',
};

export default function EvaluateView({
  evaluations,
  onUpdate,
  onAdd,
  onReset,
  onLoadSampleIntoAnalyzer,
  onGoPromptStudio,
}: EvaluateViewProps) {
  const reviewedCount = evaluations.filter((e) => e.verdict !== 'pending').length;
  const passCount = evaluations.filter((e) => e.verdict === 'pass').length;
  const iterCount = evaluations.filter((e) => e.verdict === 'needs_iteration').length;

  const handleExportMd = () => {
    downloadTextFile(
      'skillproof-evaluation-log.md',
      formatEvaluationsMarkdown(evaluations),
      'text/markdown;charset=utf-8'
    );
  };

  const handleExportJson = () => {
    downloadTextFile(
      'skillproof-evaluation-log.json',
      JSON.stringify(evaluations, null, 2),
      'application/json'
    );
  };

  const handleAddCustomRow = () => {
    const num = evaluations.length + 1;
    onAdd({
      id: `eval-custom-${Date.now()}`,
      label: `Resume ${num} — Custom Real Resume`,
      targetRole: 'Target role title',
      testedAt: '',
      promptVersion: '',
      modelUsed: '',
      atsScore: '',
      scoreRealistic: '',
      missingKeywordsAccurate: '',
      suggestionsActionable: '',
      verdict: 'pending',
      observations: '',
      iterationAction: '',
      screenshotRef: '',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[var(--rule)]">
        <div className="max-w-2xl">
          <p className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-[var(--accent)] mb-1.5">
            Evaluation &amp; Prompt Iteration Rubric
          </p>
          <h1 className="font-serif text-[32px] leading-[1.15] font-medium text-[var(--ink-primary)]">
            Test with five resumes — evaluate like a pro.
          </h1>
          <p className="mt-2 text-[14px] text-[var(--ink-secondary)] leading-relaxed">
            Pre-loaded with five diverse, representative sample cases (strong match, fresh grad,
            messy formatting, career changer, and sparse mismatch). Load each into Analyze, run
            live Gemini evaluations, judge output quality honestly, and refine your prompt.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportMd}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--rule-strong)] bg-[var(--bg-surface)] text-[12.5px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export .md
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--rule-strong)] bg-[var(--bg-surface)] text-[12.5px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export .json
          </button>
          <button
            type="button"
            onClick={onGoPromptStudio}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--accent)] text-white text-[12.5px] font-semibold hover:bg-[var(--accent-hover)]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            Iterate in Prompt Studio
          </button>
        </div>
      </section>

      {/* Truthful Progress Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] p-4">
          <div className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--ink-muted)]">
            Human Reviewed
          </div>
          <div className="mt-1 font-serif text-[30px] leading-none font-medium text-[var(--ink-primary)]">
            {reviewedCount} / {evaluations.length}
          </div>
          <p className="mt-1 text-[12px] text-[var(--ink-muted)]">
            Only count cases you actually tested live and inspected.
          </p>
        </div>
        <div className="rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] p-4">
          <div className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--ink-muted)]">
            Marked Pass
          </div>
          <div className="mt-1 font-serif text-[30px] leading-none font-medium text-[var(--good-ink)]">
            {passCount}
          </div>
          <p className="mt-1 text-[12px] text-[var(--ink-muted)]">
            Realistic score, accurate keywords, specific edits.
          </p>
        </div>
        <div className="rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] p-4">
          <div className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--ink-muted)]">
            Flagged for Iteration
          </div>
          <div className="mt-1 font-serif text-[30px] leading-none font-medium text-[var(--warn-ink)]">
            {iterCount}
          </div>
          <p className="mt-1 text-[12px] text-[var(--ink-muted)]">
            Fix the prompt — not just the UI — when outputs drift.
          </p>
        </div>
      </section>

      {/* Evaluation Cards */}
      <div className="space-y-4">
        {evaluations.map((entry) => {
          const sample = SAMPLE_CASES.find((s) => s.id === entry.sampleId);
          return (
            <section
              key={entry.id}
              className="rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] overflow-hidden"
            >
              <div className="px-5 py-3.5 border-b border-[var(--rule)] bg-[var(--bg-inset)]/45 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[15px] font-semibold text-[var(--ink-primary)]">
                      {entry.label}
                    </h2>
                    <span
                      className={`font-mono text-[10.5px] uppercase px-2 py-0.5 rounded-full border ${VERDICT_STYLE[entry.verdict]}`}
                    >
                      {entry.verdict.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[var(--ink-secondary)] mt-0.5">
                    Target role: {entry.targetRole}
                    {sample && (
                      <span className="text-[var(--ink-muted)]">
                        {' '}
                        · Reference band: {sample.expectedRange}
                      </span>
                    )}
                  </p>
                </div>

                {sample && (
                  <button
                    type="button"
                    onClick={() =>
                      onLoadSampleIntoAnalyzer({
                        sampleId: sample.id,
                        resume: sample.resume,
                        jobDescription: sample.jobDescription,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--accent)]/35 bg-[var(--accent-soft)] text-[12.5px] font-semibold text-[var(--accent)] hover:bg-[#dcebe8]"
                  >
                    Load in Analyzer
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="p-5 space-y-4">
                {sample && (
                  <p className="text-[12.5px] text-[var(--ink-secondary)] bg-[var(--bg-paper)] border border-[var(--rule)] rounded px-3 py-2">
                    <strong className="text-[var(--ink-primary)]">What to verify:</strong>{' '}
                    {sample.focusNotes}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[var(--ink-muted)] mb-1">
                      ATS Score Given
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={entry.atsScore}
                      onChange={(e) =>
                        onUpdate({
                          ...entry,
                          atsScore: e.target.value === '' ? '' : Number(e.target.value),
                        })
                      }
                      placeholder="0–100"
                      className="w-full h-9 rounded border border-[var(--rule-strong)] bg-[var(--bg-paper)] px-2.5 text-[13px] focus:bg-white focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[var(--ink-muted)] mb-1">
                      Score Realistic?
                    </label>
                    <select
                      value={entry.scoreRealistic}
                      onChange={(e) =>
                        onUpdate({
                          ...entry,
                          scoreRealistic: e.target.value as EvaluationEntry['scoreRealistic'],
                        })
                      }
                      className="w-full h-9 rounded border border-[var(--rule-strong)] bg-[var(--bg-paper)] px-2 text-[13px] focus:border-[var(--accent)] focus:outline-none"
                    >
                      <option value="">Not checked</option>
                      <option value="yes">Yes</option>
                      <option value="unsure">Unsure</option>
                      <option value="no">No</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[var(--ink-muted)] mb-1">
                      Keywords Accurate?
                    </label>
                    <select
                      value={entry.missingKeywordsAccurate}
                      onChange={(e) =>
                        onUpdate({
                          ...entry,
                          missingKeywordsAccurate: e.target
                            .value as EvaluationEntry['missingKeywordsAccurate'],
                        })
                      }
                      className="w-full h-9 rounded border border-[var(--rule-strong)] bg-[var(--bg-paper)] px-2 text-[13px] focus:border-[var(--accent)] focus:outline-none"
                    >
                      <option value="">Not checked</option>
                      <option value="yes">Yes</option>
                      <option value="unsure">Unsure</option>
                      <option value="no">No</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[var(--ink-muted)] mb-1">
                      Edits Actionable?
                    </label>
                    <select
                      value={entry.suggestionsActionable}
                      onChange={(e) =>
                        onUpdate({
                          ...entry,
                          suggestionsActionable: e.target
                            .value as EvaluationEntry['suggestionsActionable'],
                        })
                      }
                      className="w-full h-9 rounded border border-[var(--rule-strong)] bg-[var(--bg-paper)] px-2 text-[13px] focus:border-[var(--accent)] focus:outline-none"
                    >
                      <option value="">Not checked</option>
                      <option value="yes">Yes</option>
                      <option value="unsure">Unsure</option>
                      <option value="no">No</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[var(--ink-muted)] mb-1">
                      Verdict
                    </label>
                    <select
                      value={entry.verdict}
                      onChange={(e) =>
                        onUpdate({
                          ...entry,
                          verdict: e.target.value as EvalVerdict,
                        })
                      }
                      className="w-full h-9 rounded border border-[var(--rule-strong)] bg-[var(--bg-paper)] px-2 text-[13px] focus:border-[var(--accent)] focus:outline-none"
                    >
                      {VERDICT_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[var(--ink-muted)] mb-1">
                      Observations (quotes, hallucinations, tone, calibration)
                    </label>
                    <textarea
                      rows={2}
                      value={entry.observations}
                      onChange={(e) => onUpdate({ ...entry, observations: e.target.value })}
                      placeholder="Record specific things Gemini got right or wrong…"
                      className="w-full rounded border border-[var(--rule-strong)] bg-[var(--bg-paper)] p-2.5 text-[12.5px] focus:bg-white focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-[var(--ink-muted)] mb-1">
                      Prompt Iteration Action / Screenshot Note
                    </label>
                    <textarea
                      rows={2}
                      value={entry.iterationAction}
                      onChange={(e) => onUpdate({ ...entry, iterationAction: e.target.value })}
                      placeholder="e.g., Tighten RULES to distinguish listed vs used skills; saved screenshot eval-1-v1.1.png"
                      className="w-full rounded border border-[var(--rule-strong)] bg-[var(--bg-paper)] p-2.5 text-[12.5px] focus:bg-white focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11.5px]">
                  <input
                    type="text"
                    value={entry.promptVersion}
                    onChange={(e) => onUpdate({ ...entry, promptVersion: e.target.value })}
                    placeholder="Prompt version tested (auto-filled on run)"
                    className="h-8 rounded border border-[var(--rule)] bg-[var(--bg-paper)] px-2.5 font-mono focus:border-[var(--accent)] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={entry.modelUsed}
                    onChange={(e) => onUpdate({ ...entry, modelUsed: e.target.value })}
                    placeholder="Model used (auto-filled on run)"
                    className="h-8 rounded border border-[var(--rule)] bg-[var(--bg-paper)] px-2.5 font-mono focus:border-[var(--accent)] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={entry.screenshotRef}
                    onChange={(e) => onUpdate({ ...entry, screenshotRef: e.target.value })}
                    placeholder="Screenshot filename / link (optional)"
                    className="h-8 rounded border border-[var(--rule)] bg-[var(--bg-paper)] px-2.5 font-mono focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={handleAddCustomRow}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--rule-strong)] bg-[var(--bg-surface)] text-[13px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Add real resume row
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--rule)] text-[12.5px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset evaluation log
        </button>
      </div>
    </div>
  );
}
