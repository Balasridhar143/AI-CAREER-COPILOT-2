'use client';

import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Eye,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { DEFAULT_PROMPT_SECTIONS, assembleSystemPrompt } from '@/lib/prompts';
import type { PromptSections, PromptVersion } from '@/lib/types';

interface PromptStudioViewProps {
  allPrompts: PromptVersion[];
  activePrompt: PromptVersion;
  onSelectPrompt: (id: string) => void;
  onSaveCustomPrompt: (version: PromptVersion) => void;
  onDeleteCustomPrompt: (id: string) => void;
  onGoAnalyze: () => void;
}

const SECTION_META: Array<{
  key: keyof PromptSections;
  tag: string;
  title: string;
  guidance: string;
  rows: number;
}> = [
  {
    key: 'role',
    tag: 'ROLE',
    title: 'Persona & Evaluation Stance',
    guidance: 'Defines who Gemini acts as and the standard of evidence it applies.',
    rows: 4,
  },
  {
    key: 'task',
    tag: 'TASK',
    title: 'Step-by-Step Analysis Job',
    guidance: 'Specifies exactly how to compare the resume and JD, categorize evidence, and prioritize edits.',
    rows: 8,
  },
  {
    key: 'format',
    tag: 'FORMAT',
    title: 'Structured Output Contract',
    guidance: 'Keeps the JSON keys aligned with the server Zod validator. Edit cautiously so schema validation passes.',
    rows: 7,
  },
  {
    key: 'rules',
    tag: 'RULES',
    title: 'Guardrails & Calibration Rules',
    guidance: 'Prevents hallucinations, fabricated metrics, score inflation, and conflating formatting with skill gaps.',
    rows: 8,
  },
];

export default function PromptStudioView({
  allPrompts,
  activePrompt,
  onSelectPrompt,
  onSaveCustomPrompt,
  onDeleteCustomPrompt,
  onGoAnalyze,
}: PromptStudioViewProps) {
  const [draft, setDraft] = useState<PromptSections>(activePrompt.sections);
  const [versionName, setVersionName] = useState('');
  const [versionStyle, setVersionStyle] = useState('ROLE + TASK + FORMAT + RULES');
  const [versionDesc, setVersionDesc] = useState('');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  useEffect(() => {
    setDraft(activePrompt.sections);
    setVersionStyle(activePrompt.style);
  }, [activePrompt]);

  const isDirty =
    draft.role !== activePrompt.sections.role ||
    draft.task !== activePrompt.sections.task ||
    draft.format !== activePrompt.sections.format ||
    draft.rules !== activePrompt.sections.rules;

  const isDifferentFromDefault =
    draft.role !== DEFAULT_PROMPT_SECTIONS.role ||
    draft.task !== DEFAULT_PROMPT_SECTIONS.task ||
    draft.format !== DEFAULT_PROMPT_SECTIONS.format ||
    draft.rules !== DEFAULT_PROMPT_SECTIONS.rules;

  const handleSaveNewVersion = () => {
    const cleanName = versionName.trim();
    if (!cleanName) {
      setSaveFeedback('Please enter a name for this prompt version (e.g., "v1.1 Stricter Keywords").');
      return;
    }
    const newVersion: PromptVersion = {
      id: `custom-${Date.now()}`,
      name: cleanName,
      style: versionStyle.trim() || 'ROLE + TASK + FORMAT + RULES',
      description:
        versionDesc.trim() ||
        'Custom locally saved iteration structured with ROLE, TASK, FORMAT, and RULES.',
      sections: { ...draft },
      createdAt: new Date().toISOString(),
      isDefault: false,
      isPreset: false,
    };
    onSaveCustomPrompt(newVersion);
    setVersionName('');
    setVersionDesc('');
    setSaveFeedback(`Saved and activated "${newVersion.name}" in this browser.`);
    setTimeout(() => setSaveFeedback(null), 4000);
  };

  const handleRestoreDefault = () => {
    setDraft(DEFAULT_PROMPT_SECTIONS);
    onSelectPrompt('v1-default');
    setSaveFeedback('Restored v1.0 Evidence-First Default prompt.');
    setTimeout(() => setSaveFeedback(null), 3000);
  };

  const assembledPreview = assembleSystemPrompt(draft, 'en');

  const handleCopyPreview = async () => {
    await navigator.clipboard.writeText(assembledPreview);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[var(--rule)]">
        <div className="max-w-2xl">
          <p className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-[var(--accent)] mb-1.5">
            Prompt Studio &amp; Versioning
          </p>
          <h1 className="font-serif text-[32px] leading-[1.15] font-medium text-[var(--ink-primary)]">
            Inspect, refine, and version your system prompt.
          </h1>
          <p className="mt-2 text-[14px] text-[var(--ink-secondary)] leading-relaxed">
            Built on the <strong>ROLE + TASK + FORMAT + RULES</strong> framework. Save named
            iterations as you test against real resumes, and every dossier automatically records
            which version produced it.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRestoreDefault}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--rule-strong)] bg-[var(--bg-surface)] text-[13px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Restore Default
          </button>
          <button
            type="button"
            onClick={onGoAnalyze}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[var(--accent)] text-white text-[13px] font-semibold hover:bg-[var(--accent-hover)]"
          >
            Test in Analyzer
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Local Storage Privacy Notice */}
      <div className="rounded-md border border-[var(--rule)] bg-[var(--bg-inset)]/70 px-4 py-2.5 flex items-center gap-2.5 text-[12.5px] text-[var(--ink-secondary)]">
        <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
        <span>
          <strong>Browser-only storage:</strong> Custom prompt versions are stored locally in{' '}
          <code className="font-mono text-[11.5px]">localStorage</code> on this device only. They
          are never pushed to GitHub or shared with other users.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Version Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--rule)] bg-[var(--bg-inset)]/50">
              <h2 className="text-[13.5px] font-semibold text-[var(--ink-primary)]">
                Saved &amp; Built-in Versions
              </h2>
              <p className="text-[11.5px] text-[var(--ink-muted)] mt-0.5">
                Click any version to load &amp; activate it for analysis.
              </p>
            </div>
            <div className="divide-y divide-[var(--rule)] max-h-[540px] overflow-y-auto">
              {allPrompts.map((version) => {
                const isSelected = version.id === activePrompt.id;
                return (
                  <div
                    key={version.id}
                    className={`p-3.5 transition-colors ${
                      isSelected ? 'bg-[var(--accent-soft)]/70' : 'hover:bg-[var(--bg-paper)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectPrompt(version.id)}
                        className="text-left flex-1 min-w-0"
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[13.5px] font-semibold text-[var(--ink-primary)]">
                            {version.name}
                          </span>
                          {isSelected && (
                            <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-[var(--accent)] text-white">
                              Active
                            </span>
                          )}
                          {version.isPreset && !version.isDefault && (
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-inset)] text-[var(--ink-secondary)]">
                              Preset
                            </span>
                          )}
                          {!version.isPreset && (
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--info-bg)] text-[var(--info-ink)]">
                              Local
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[12px] text-[var(--ink-secondary)] leading-snug">
                          {version.description}
                        </p>
                        <p className="mt-1 font-mono text-[10.5px] text-[var(--ink-muted)]">
                          {version.style}
                        </p>
                      </button>
                      {!version.isPreset && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomPrompt(version.id)}
                          aria-label={`Delete prompt version ${version.name}`}
                          className="p-1 rounded text-[var(--ink-muted)] hover:text-[var(--miss-ink)] hover:bg-[var(--miss-bg)] shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Save New Version Card */}
          <div className="rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] p-4 space-y-3">
            <h3 className="text-[13.5px] font-semibold text-[var(--ink-primary)]">
              Save Current Draft as New Version
            </h3>
            <p className="text-[12px] text-[var(--ink-muted)]">
              {isDirty
                ? 'You have unsaved edits in the editor. Save them as a named version to activate and track them.'
                : 'Clone or rename the active prompt to create a tracked iteration.'}
            </p>
            <div className="space-y-2.5">
              <div>
                <label
                  htmlFor="prompt-version-name"
                  className="block text-[11.5px] font-medium text-[var(--ink-secondary)] mb-1"
                >
                  Version name
                </label>
                <input
                  id="prompt-version-name"
                  type="text"
                  value={versionName}
                  onChange={(e) => setVersionName(e.target.value)}
                  placeholder="e.g., v1.1 Tighter Evidence Rules"
                  className="w-full h-9 rounded-md border border-[var(--rule-strong)] bg-[var(--bg-paper)] px-2.5 text-[13px] text-[var(--ink-primary)] focus:bg-white focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="prompt-version-style"
                  className="block text-[11.5px] font-medium text-[var(--ink-secondary)] mb-1"
                >
                  Prompt style label
                </label>
                <input
                  id="prompt-version-style"
                  type="text"
                  value={versionStyle}
                  onChange={(e) => setVersionStyle(e.target.value)}
                  className="w-full h-9 rounded-md border border-[var(--rule-strong)] bg-[var(--bg-paper)] px-2.5 text-[13px] text-[var(--ink-primary)] focus:bg-white focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="prompt-version-desc"
                  className="block text-[11.5px] font-medium text-[var(--ink-secondary)] mb-1"
                >
                  What changed &amp; why (optional)
                </label>
                <textarea
                  id="prompt-version-desc"
                  rows={2}
                  value={versionDesc}
                  onChange={(e) => setVersionDesc(e.target.value)}
                  placeholder="e.g., Penalizes keyword stuffing and demands exact quotes."
                  className="w-full rounded-md border border-[var(--rule-strong)] bg-[var(--bg-paper)] p-2.5 text-[12.5px] text-[var(--ink-primary)] focus:bg-white focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleSaveNewVersion}
                className="w-full inline-flex items-center justify-center gap-1.5 h-9 rounded-md bg-[var(--ink-primary)] text-white text-[13px] font-medium hover:opacity-90"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                Save &amp; Activate Version
              </button>
              {saveFeedback && (
                <p role="status" className="text-[12px] text-[var(--accent)] font-medium">
                  {saveFeedback}
                </p>
              )}
            </div>
          </div>
        </aside>

        {/* Structured Editor */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-[13px] text-[var(--ink-secondary)]">
              Editing: <strong className="text-[var(--ink-primary)]">{activePrompt.name}</strong>
              {isDifferentFromDefault && (
                <span className="ml-2 font-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--warn-bg)] text-[var(--warn-ink)] border border-[var(--warn-border)]">
                  Modified from default
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[var(--rule-strong)] bg-[var(--bg-surface)] text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              {showPreview ? 'Back to Section Editor' : 'Preview Full Prompt'}
            </button>
          </div>

          {showPreview ? (
            <div className="rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--rule)] flex items-center justify-between bg-[var(--bg-inset)]/60">
                <span className="font-mono text-[12px] text-[var(--ink-secondary)]">
                  Assembled System Instruction ({assembledPreview.length.toLocaleString()} chars)
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyPreview()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--rule-strong)] bg-white text-[12px] font-medium text-[var(--ink-primary)]"
                >
                  {copiedPrompt ? (
                    <Check className="w-3 h-3 text-[var(--good-ink)]" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3 h-3" aria-hidden="true" />
                  )}
                  {copiedPrompt ? 'Copied' : 'Copy prompt'}
                </button>
              </div>
              <pre className="p-5 font-mono text-[12px] leading-relaxed text-[var(--ink-primary)] whitespace-pre-wrap overflow-x-auto">
                {assembledPreview}
              </pre>
            </div>
          ) : (
            <div className="space-y-4">
              {SECTION_META.map((sec) => (
                <div
                  key={sec.key}
                  className="rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] overflow-hidden"
                >
                  <div className="px-4 py-2.5 border-b border-[var(--rule)] bg-[var(--bg-inset)]/45 flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)]">
                        {sec.tag}
                      </span>
                      <label
                        htmlFor={`prompt-section-${sec.key}`}
                        className="text-[13.5px] font-semibold text-[var(--ink-primary)]"
                      >
                        {sec.title}
                      </label>
                    </div>
                    <span className="text-[11.5px] text-[var(--ink-muted)]">{sec.guidance}</span>
                  </div>
                  <div className="p-3.5">
                    <textarea
                      id={`prompt-section-${sec.key}`}
                      rows={sec.rows}
                      value={draft[sec.key]}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, [sec.key]: e.target.value }))
                      }
                      className="w-full font-mono text-[12.5px] leading-[1.6] rounded-md border border-[var(--rule)] bg-[#FCFBF9] p-3 text-[var(--ink-primary)] focus:bg-white focus:border-[var(--accent)] focus:outline-none resize-y"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
