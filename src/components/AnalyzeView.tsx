'use client';

import { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  FileUp,
  Info,
  Loader2,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { extractTextFromPdf } from '@/lib/pdf-parser';
import { assembleSystemPrompt } from '@/lib/prompts';
import { SAMPLE_CASES } from '@/lib/samples';
import type {
  AnalysisMeta,
  AnalysisResult,
  AnalyzeResponsePayload,
  AppConfigResponse,
  OutputLanguage,
  PromptVersion,
} from '@/lib/types';
import ResultsDossier from './ResultsDossier';

interface AnalyzeViewProps {
  config: AppConfigResponse | null;
  onRefreshConfig: () => Promise<void>;
  resumeText: string;
  onResumeTextChange: (val: string) => void;
  jobDescription: string;
  onJobDescriptionChange: (val: string) => void;
  resumeSource: 'text' | 'pdf';
  resumeFileName?: string;
  onPdfExtracted: (payload: { text: string; fileName: string }) => void;
  selectedModel: string;
  onSelectModel: (id: string) => void;
  allowFallback: boolean;
  onToggleFallback: (val: boolean) => void;
  language: OutputLanguage;
  onSelectLanguage: (lang: OutputLanguage) => void;
  activePrompt: PromptVersion;
  onOpenPromptStudio: () => void;
  onOpenGuide: () => void;
  onOpenEvaluate: () => void;
  currentResult: {
    analysis: AnalysisResult;
    meta: AnalysisMeta;
    warnings: string[];
  } | null;
  onAnalysisComplete: (payload: {
    analysis: AnalysisResult;
    meta: AnalysisMeta;
    warnings: string[];
  }) => void;
  activeSampleLabel: string | null;
  onClearSample: () => void;
  onLoadSample: (payload: { sampleId: string; resume: string; jobDescription: string }) => void;
}

interface UiError {
  code?: string;
  message: string;
  hint?: string;
  retryable?: boolean;
}

export default function AnalyzeView(props: AnalyzeViewProps) {
  const {
    config,
    onRefreshConfig,
    resumeText,
    onResumeTextChange,
    jobDescription,
    onJobDescriptionChange,
    resumeSource,
    resumeFileName,
    onPdfExtracted,
    selectedModel,
    onSelectModel,
    allowFallback,
    onToggleFallback,
    language,
    onSelectLanguage,
    activePrompt,
    onOpenPromptStudio,
    onOpenGuide,
    onOpenEvaluate,
    currentResult,
    onAnalysisComplete,
    activeSampleLabel,
    onClearSample,
    onLoadSample,
  } = props;

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resultsAnchorRef = useRef<HTMLDivElement | null>(null);

  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfWarnings, setPdfWarnings] = useState<string[]>([]);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfMeta, setPdfMeta] = useState<{ pages: number; name: string } | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<UiError | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const models = config?.models ?? [
    {
      id: 'gemini-3.5-flash-lite',
      label: 'Gemini 3.5 Flash-Lite',
      tier: 'default' as const,
      description: 'Fastest reliable default model (~4s) for evidence-backed resume analysis.',
      speedNote: 'Fast & Reliable · Default',
      isDefault: true,
    },
  ];
  const selectedModelMeta = models.find((m) => m.id === selectedModel) ?? models[0];

  const handlePdfFile = async (file: File | undefined | null) => {
    if (!file) return;
    setPdfError(null);
    setPdfWarnings([]);
    setPdfLoading(true);
    try {
      const parsed = await extractTextFromPdf(file);
      onPdfExtracted({ text: parsed.text, fileName: parsed.fileName });
      setPdfMeta({ pages: parsed.pageCount, name: parsed.fileName });
      setPdfWarnings(parsed.warnings);
      setError(null);
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : 'Failed to parse PDF file.');
    } finally {
      setPdfLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const runAnalysis = async (overrideModel?: string) => {
    const trimmedResume = resumeText.trim();
    const trimmedJd = jobDescription.trim();

    setError(null);

    if (!trimmedResume || !trimmedJd) {
      setError({
        code: 'VALIDATION_ERROR',
        message: 'Both resume text and a job description are required.',
        hint: 'Paste or upload your resume on the left, and paste the full target job description on the right.',
        retryable: false,
      });
      return;
    }

    if (trimmedResume.length < 60 || trimmedJd.length < 60) {
      setError({
        code: 'VALIDATION_ERROR',
        message: 'Please provide more detail in both fields (at least 60 characters each).',
        hint: 'Short snippets produce unreliable estimates. Include full experience, skills, and role requirements.',
        retryable: false,
      });
      return;
    }

    const modelToUse = overrideModel || selectedModel;
    if (overrideModel && overrideModel !== selectedModel) {
      onSelectModel(overrideModel);
    }

    setIsAnalyzing(true);
    try {
      const assembledPrompt = assembleSystemPrompt(activePrompt.sections, language);

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resume: trimmedResume,
          jobDescription: trimmedJd,
          model: modelToUse,
          allowFallback,
          language,
          promptVersionId: activePrompt.id,
          promptVersionName: activePrompt.name,
          promptStyle: activePrompt.style,
          customSystemPrompt: assembledPrompt,
          resumeSource,
          resumeFileName,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const apiErr = data?.error;
        setError({
          code: apiErr?.code || `HTTP_${res.status}`,
          message: apiErr?.message || `Analysis failed with status ${res.status}.`,
          hint: apiErr?.hint || 'Check your connection or API configuration and try again.',
          retryable: apiErr?.retryable ?? res.status >= 429,
        });
        return;
      }

      const payload = data as AnalyzeResponsePayload;
      onAnalysisComplete(payload);

      setTimeout(() => {
        resultsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch {
      setError({
        code: 'NETWORK_ERROR',
        message: 'Network error while communicating with the analysis server.',
        hint: 'Ensure the app is running and your connection is stable, then click Retry.',
        retryable: true,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Editorial Header Strip */}
      <section className="no-print flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[var(--rule)]">
        <div className="max-w-2xl">
          <p className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-[var(--accent)] mb-1.5">
            Resume-to-Role Audit Workbench
          </p>
          <h1 className="font-serif text-[32px] sm:text-[38px] leading-[1.12] font-medium tracking-tight text-[var(--ink-primary)]">
            Measure what your resume actually proves.
          </h1>
          <p className="mt-2 text-[14.5px] text-[var(--ink-secondary)] leading-relaxed">
            Compare direct resume quotes against a real job description. SkillProof separates
            demonstrated evidence, partial signals, missing keywords, and ATS formatting risks —
            never fabricating skills or metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              const first = SAMPLE_CASES[0];
              onLoadSample({
                sampleId: first.id,
                resume: first.resume,
                jobDescription: first.jobDescription,
              });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--rule-strong)] bg-[var(--bg-surface)] text-[13px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)] transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
            Load sample case
          </button>
          <button
            type="button"
            onClick={onOpenEvaluate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--rule)] bg-transparent text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-inset)] transition-colors"
          >
            5-resume eval kit
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Missing API Key Banner */}
      {config && !config.configured && (
        <div
          role="alert"
          className="no-print rounded-lg border border-[var(--warn-border)] bg-[var(--warn-bg)] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-[var(--warn-ink)] mt-0.5 shrink-0" aria-hidden="true" />
            <div className="text-[13.5px] text-[var(--warn-ink)]">
              <strong className="font-semibold">Server Gemini API key not configured.</strong>{' '}
              Add <code className="font-mono text-[12px] bg-white/70 px-1.5 py-0.5 rounded">GEMINI_API_KEY</code>{' '}
              in <code className="font-mono text-[12px]">.env.local</code> (local) or Vercel Environment
              Variables to enable live analysis. SkillProof never substitutes fake sample data as live AI output.
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void onRefreshConfig()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--warn-border)] bg-white text-[12.5px] font-medium text-[var(--warn-ink)] hover:bg-[#FFFDF7]"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              Re-check
            </button>
            <button
              type="button"
              onClick={onOpenGuide}
              className="px-2.5 py-1 rounded bg-[var(--warn-ink)] text-white text-[12.5px] font-medium hover:opacity-90"
            >
              Setup steps
            </button>
          </div>
        </div>
      )}

      {/* Active Sample Indicator */}
      {activeSampleLabel && (
        <div className="no-print flex items-center justify-between gap-3 rounded-md border border-[var(--accent)]/25 bg-[var(--accent-soft)] px-3.5 py-2 text-[13px] text-[var(--accent)]">
          <div className="flex items-center gap-2">
            <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              Loaded representative evaluation sample: <strong>{activeSampleLabel}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={onClearSample}
            className="p-0.5 hover:bg-white/60 rounded"
            aria-label="Dismiss sample label"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Input Workbench */}
      <section className="no-print grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Resume Column */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const dropped = e.dataTransfer.files?.[0];
            void handlePdfFile(dropped);
          }}
          className={`rounded-lg border bg-[var(--bg-surface)] flex flex-col transition-colors ${
            dragOver ? 'border-[var(--accent)] bg-[var(--accent-soft)]/30' : 'border-[var(--rule)]'
          }`}
        >
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--rule)]">
            <div>
              <label
                htmlFor="resume-input"
                className="block text-[14px] font-semibold text-[var(--ink-primary)]"
              >
                Candidate Resume
              </label>
              <span className="text-[12px] text-[var(--ink-muted)]">
                Paste full text or upload a text-based PDF (max 5 MB, 15 pages)
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="sr-only"
                id="pdf-upload-input"
                onChange={(e) => void handlePdfFile(e.target.files?.[0])}
              />
              <button
                type="button"
                disabled={pdfLoading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[var(--rule-strong)] bg-[var(--bg-paper)] text-[12.5px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)] disabled:opacity-60 transition-colors"
              >
                {pdfLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <FileUp className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                )}
                {pdfLoading ? 'Reading PDF…' : 'Upload PDF'}
              </button>
              {resumeText && (
                <button
                  type="button"
                  onClick={() => {
                    onResumeTextChange('');
                    setPdfMeta(null);
                    setPdfWarnings([]);
                    setPdfError(null);
                  }}
                  className="text-[12px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] px-1.5 py-1"
                  aria-label="Clear resume text"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {pdfMeta && resumeSource === 'pdf' && (
            <div className="px-4 py-2 bg-[var(--good-bg)] border-b border-[var(--good-border)] flex items-center gap-2 text-[12px] text-[var(--good-ink)]">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                Extracted from <strong>{pdfMeta.name}</strong> ({pdfMeta.pages}{' '}
                {pdfMeta.pages === 1 ? 'page' : 'pages'}). Review text below before running.
              </span>
            </div>
          )}

          {pdfError && (
            <div
              role="alert"
              className="px-4 py-2.5 bg-[var(--miss-bg)] border-b border-[var(--miss-border)] flex items-start gap-2 text-[12.5px] text-[var(--miss-ink)]"
            >
              <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{pdfError}</span>
            </div>
          )}

          <div className="p-4 flex-1 flex flex-col">
            <textarea
              id="resume-input"
              value={resumeText}
              onChange={(e) => onResumeTextChange(e.target.value)}
              placeholder={`Paste your complete resume text here (or drag & drop a PDF)...\n\nInclude:\n• Summary & contact details\n• Work experience & projects with concrete outcomes\n• Technical & domain skills\n• Education & certifications`}
              className="w-full min-h-[290px] flex-1 resize-y rounded-md border border-[var(--rule)] bg-[#FCFBF9] p-3.5 text-[13.5px] leading-[1.6] text-[var(--ink-primary)] placeholder:text-[#8E949E] focus:bg-white focus:border-[var(--accent)] focus:outline-none transition-colors"
            />
            <div className="mt-2.5 flex items-center justify-between text-[11.5px] text-[var(--ink-muted)] font-mono">
              <span className="inline-flex items-center gap-1.5">
                <Upload className="w-3 h-3" aria-hidden="true" />
                {resumeSource === 'pdf' ? 'Source: PDF extracted locally' : 'Source: plain text'}
              </span>
              <span>
                {resumeText.trim().length.toLocaleString()} chars ·{' '}
                {resumeText.trim() ? resumeText.trim().split(/\s+/).length.toLocaleString() : 0} words
              </span>
            </div>

            {pdfWarnings.length > 0 && (
              <ul className="mt-2.5 space-y-1 rounded border border-[var(--rule)] bg-[var(--bg-inset)] px-3 py-2 text-[11.5px] text-[var(--ink-secondary)]">
                {pdfWarnings.map((w, idx) => (
                  <li key={idx}>• {w}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Job Description Column */}
        <div className="rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] flex flex-col">
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--rule)]">
            <div>
              <label
                htmlFor="jd-input"
                className="block text-[14px] font-semibold text-[var(--ink-primary)]"
              >
                Target Job Description
              </label>
              <span className="text-[12px] text-[var(--ink-muted)]">
                Include title, responsibilities, required skills, and preferred items
              </span>
            </div>

            {jobDescription && (
              <button
                type="button"
                onClick={() => onJobDescriptionChange('')}
                className="text-[12px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] px-1.5 py-1"
                aria-label="Clear job description"
              >
                Clear
              </button>
            )}
          </div>

          <div className="p-4 flex-1 flex flex-col">
            <textarea
              id="jd-input"
              value={jobDescription}
              onChange={(e) => onJobDescriptionChange(e.target.value)}
              placeholder={`Paste the full job description here...\n\nInclude:\n• Role title & team context\n• Day-to-day responsibilities\n• Must-have qualifications & stack\n• Nice-to-have skills or credentials`}
              className="w-full min-h-[290px] flex-1 resize-y rounded-md border border-[var(--rule)] bg-[#FCFBF9] p-3.5 text-[13.5px] leading-[1.6] text-[var(--ink-primary)] placeholder:text-[#8E949E] focus:bg-white focus:border-[var(--accent)] focus:outline-none transition-colors"
            />
            <div className="mt-2.5 flex items-center justify-between text-[11.5px] text-[var(--ink-muted)] font-mono">
              <span>Tip: Keep full requirements for fair scoring</span>
              <span>
                {jobDescription.trim().length.toLocaleString()} chars ·{' '}
                {jobDescription.trim()
                  ? jobDescription.trim().split(/\s+/).length.toLocaleString()
                  : 0}{' '}
                words
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Analysis Control Bar */}
      <section className="no-print rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          {/* Model Selector */}
          <div>
            <label
              htmlFor="model-select"
              className="block font-mono text-[10.5px] uppercase tracking-wider text-[var(--ink-muted)] mb-1"
            >
              Gemini Model
            </label>
            <select
              id="model-select"
              value={selectedModel}
              onChange={(e) => onSelectModel(e.target.value)}
              className="w-full h-9 rounded-md border border-[var(--rule-strong)] bg-[var(--bg-paper)] px-2.5 text-[13px] font-medium text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({m.speedNote})
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-[var(--ink-muted)] truncate" title={selectedModelMeta.description}>
              {selectedModelMeta.id}
            </p>
          </div>

          {/* Active Prompt Version */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--ink-muted)]">
                Active Prompt Version
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenPromptStudio}
              className="w-full h-9 rounded-md border border-[var(--rule-strong)] bg-[var(--bg-paper)] px-2.5 text-[13px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)] flex items-center justify-between gap-2 transition-colors"
            >
              <span className="truncate">{activePrompt.name}</span>
              <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
            </button>
            <p className="mt-1 text-[11px] text-[var(--ink-muted)] truncate">
              {activePrompt.style}
            </p>
          </div>

          {/* Language + Fallback */}
          <div>
            <label
              htmlFor="lang-select"
              className="block font-mono text-[10.5px] uppercase tracking-wider text-[var(--ink-muted)] mb-1"
            >
              Output Language
            </label>
            <select
              id="lang-select"
              value={language}
              onChange={(e) => onSelectLanguage(e.target.value as OutputLanguage)}
              className="w-full h-9 rounded-md border border-[var(--rule-strong)] bg-[var(--bg-paper)] px-2.5 text-[13px] font-medium text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="en">English</option>
              <option value="hi">Hindi (हिन्दी)</option>
            </select>
            <label className="mt-1 flex items-center gap-1.5 text-[11px] text-[var(--ink-secondary)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={allowFallback}
                onChange={(e) => onToggleFallback(e.target.checked)}
                className="accent-[var(--accent)] rounded"
              />
              Allow fallback to lighter model on error
            </label>
          </div>
        </div>

        <div className="flex items-center gap-2 lg:self-center shrink-0">
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => void runAnalysis()}
            className="w-full lg:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-md bg-[var(--accent)] text-white text-[14px] font-semibold hover:bg-[var(--accent-hover)] disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Analyzing evidence…
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Analyze Resume
              </>
            )}
          </button>
        </div>
      </section>

      {/* Error State */}
      {error && (
        <section
          role="alert"
          className="no-print rounded-lg border border-[var(--miss-border)] bg-[var(--miss-bg)] p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[var(--miss-ink)] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 text-[13.5px] text-[var(--miss-ink)]">
              <div className="font-semibold">
                {error.message}
                {error.code && (
                  <span className="ml-2 font-mono text-[11px] px-1.5 py-0.5 rounded bg-white/70 border border-[var(--miss-border)]">
                    {error.code}
                  </span>
                )}
              </div>
              {error.hint && <p className="text-[13px] text-[#7F1D1D]">{error.hint}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {error.code === 'API_KEY_MISSING' && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="px-3 py-1.5 rounded-md bg-[var(--miss-ink)] text-white text-[12.5px] font-medium hover:opacity-90"
              >
                View Setup Guide
              </button>
            )}
            {error.retryable && (
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => void runAnalysis()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--miss-border)] bg-white text-[12.5px] font-medium text-[var(--miss-ink)] hover:bg-[#FFF5F5]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Retry
              </button>
            )}
          </div>
        </section>
      )}

      {/* Loading State */}
      {isAnalyzing && (
        <section
          aria-live="polite"
          className="no-print rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] px-6 py-12 text-center"
        >
          <Loader2
            className="w-7 h-7 animate-spin text-[var(--accent)] mx-auto mb-3"
            aria-hidden="true"
          />
          <h2 className="font-serif text-[22px] font-medium text-[var(--ink-primary)]">
            Cross-referencing resume evidence…
          </h2>
          <p className="mt-1.5 text-[13.5px] text-[var(--ink-secondary)] max-w-md mx-auto">
            Calling <code className="font-mono text-[12px]">{selectedModel}</code> with{' '}
            <strong>{activePrompt.name}</strong> and validating the structured JSON response.
            Typically takes 5–20 seconds.
          </p>
        </section>
      )}

      {/* Results Dossier */}
      <div ref={resultsAnchorRef} className="scroll-mt-20">
        {!isAnalyzing && currentResult && (
          <ResultsDossier
            analysis={currentResult.analysis}
            meta={currentResult.meta}
            warnings={currentResult.warnings}
            models={models}
            onCompareWithModel={(modelId) => void runAnalysis(modelId)}
          />
        )}

        {/* Thoughtful Empty State */}
        {!isAnalyzing && !currentResult && !error && (
          <section className="no-print rounded-lg border border-dashed border-[var(--rule-strong)] bg-[var(--bg-paper)] px-6 py-10">
            <div className="max-w-3xl mx-auto">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)] mb-2">
                What each evaluation dossier includes
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-3">
                {[
                  {
                    num: '01',
                    title: 'Evidence Matrix',
                    body: 'Verbatim quotes separating demonstrated, partial, and unfound qualifications.',
                  },
                  {
                    num: '02',
                    title: 'Calibrated Estimate',
                    body: 'ATS-style alignment estimate with 4 sub-scores, explanation, and uncertainty notes.',
                  },
                  {
                    num: '03',
                    title: 'Format vs. Fit',
                    body: 'ATS parsing and layout risks kept cleanly separate from actual skill gaps.',
                  },
                  {
                    num: '04',
                    title: 'Grounded Edits',
                    body: 'Prioritized improvements and rewrites anchored strictly in your existing facts.',
                  },
                ].map((item) => (
                  <div
                    key={item.num}
                    className="rounded-md border border-[var(--rule)] bg-[var(--bg-surface)] p-3.5"
                  >
                    <div className="font-mono text-[11px] text-[var(--accent)] mb-1">
                      {item.num}
                    </div>
                    <div className="text-[13.5px] font-semibold text-[var(--ink-primary)]">
                      {item.title}
                    </div>
                    <p className="mt-1 text-[12.5px] text-[var(--ink-secondary)] leading-snug">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-[12px] text-[var(--ink-muted)] text-center">
                AI-generated guidance is an estimate for review and preparation — never a hiring
                decision or guaranteed ATS score.
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
