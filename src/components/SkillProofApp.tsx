'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  FileSearch,
  History as HistoryIcon,
  SlidersHorizontal,
} from 'lucide-react';
import { PROMPT_PRESETS } from '@/lib/prompts';
import {
  buildDefaultEvaluations,
  getAllPromptVersions,
  loadActivePromptId,
  loadCustomPromptVersions,
  loadEvaluations,
  loadHistory,
  saveActivePromptId,
  saveCustomPromptVersions,
  saveEvaluations,
  saveHistory,
} from '@/lib/storage';
import type {
  AnalysisMeta,
  AnalysisResult,
  AppConfigResponse,
  EvaluationEntry,
  HistoryRecord,
  NavTab,
  OutputLanguage,
  PromptVersion,
} from '@/lib/types';
import AnalyzeView from './AnalyzeView';
import EvaluateView from './EvaluateView';
import GuideView from './GuideView';
import HistoryView from './HistoryView';
import PromptStudioView from './PromptStudioView';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof FileSearch }> = [
  { id: 'analyze', label: 'Analyze', icon: FileSearch },
  { id: 'prompts', label: 'Prompt Studio', icon: SlidersHorizontal },
  { id: 'history', label: 'History', icon: HistoryIcon },
  { id: 'evaluate', label: 'Evaluate (5)', icon: ClipboardCheck },
  { id: 'guide', label: 'Guide', icon: BookOpen },
];

export default function SkillProofApp() {
  const [activeTab, setActiveTab] = useState<NavTab>('analyze');
  const [hydrated, setHydrated] = useState(false);

  // Server API config status (boolean only — never secrets)
  const [config, setConfig] = useState<AppConfigResponse | null>(null);
  const [configLoading, setConfigLoading] = useState(true);

  // Analyzer inputs (persisted in session memory across tabs)
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [resumeSource, setResumeSource] = useState<'text' | 'pdf'>('text');
  const [resumeFileName, setResumeFileName] = useState<string | undefined>(undefined);
  const [selectedModel, setSelectedModel] = useState<string>('gemini-3.5-flash-lite');
  const [allowFallback, setAllowFallback] = useState(true);
  const [language, setLanguage] = useState<OutputLanguage>('en');

  // Latest displayed analysis result
  const [currentResult, setCurrentResult] = useState<{
    analysis: AnalysisResult;
    meta: AnalysisMeta;
    warnings: string[];
  } | null>(null);

  // Local browser state
  const [customPrompts, setCustomPrompts] = useState<PromptVersion[]>([]);
  const [activePromptId, setActivePromptId] = useState<string>(PROMPT_PRESETS[0].id);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [evaluations, setEvaluations] = useState<EvaluationEntry[]>([]);
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);

  useEffect(() => {
    setCustomPrompts(loadCustomPromptVersions());
    setActivePromptId(loadActivePromptId());
    setHistory(loadHistory());
    setEvaluations(loadEvaluations());
    setHydrated(true);
  }, []);

  const refreshConfig = useCallback(async () => {
    setConfigLoading(true);
    try {
      const res = await fetch('/api/config', { cache: 'no-store' });
      if (!res.ok) throw new Error('Unable to load configuration status');
      const data = (await res.json()) as AppConfigResponse;
      setConfig(data);
      setSelectedModel((prev) => {
        if (data.models.some((m) => m.id === prev)) return prev;
        return data.defaultModel;
      });
    } catch {
      setConfig(null);
    } finally {
      setConfigLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshConfig();
  }, [refreshConfig]);

  const allPrompts = useMemo(() => getAllPromptVersions(customPrompts), [customPrompts]);

  const activePrompt = useMemo(
    () => allPrompts.find((p) => p.id === activePromptId) ?? PROMPT_PRESETS[0],
    [allPrompts, activePromptId]
  );

  const handleSelectPrompt = useCallback((id: string) => {
    setActivePromptId(id);
    saveActivePromptId(id);
  }, []);

  const handleSaveCustomPrompt = useCallback(
    (version: PromptVersion) => {
      setCustomPrompts((prev) => {
        const next = [version, ...prev.filter((p) => p.id !== version.id)];
        saveCustomPromptVersions(next);
        return next;
      });
      setActivePromptId(version.id);
      saveActivePromptId(version.id);
    },
    []
  );

  const handleDeleteCustomPrompt = useCallback(
    (id: string) => {
      setCustomPrompts((prev) => {
        const next = prev.filter((p) => p.id !== id);
        saveCustomPromptVersions(next);
        return next;
      });
      if (activePromptId === id) {
        setActivePromptId(PROMPT_PRESETS[0].id);
        saveActivePromptId(PROMPT_PRESETS[0].id);
      }
    },
    [activePromptId]
  );

  const handleAnalysisComplete = useCallback(
    (payload: { analysis: AnalysisResult; meta: AnalysisMeta; warnings: string[] }) => {
      setCurrentResult(payload);

      const record: HistoryRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: payload.meta.timestamp,
        roleTitle: payload.analysis.detected_role_title || 'Target Role',
        resumePreview: resumeText.slice(0, 140).replace(/\s+/g, ' ').trim(),
        jobPreview: jobDescription.slice(0, 140).replace(/\s+/g, ' ').trim(),
        resumeText,
        jobDescription,
        analysis: payload.analysis,
        meta: payload.meta,
      };

      setHistory((prev) => {
        const next = [record, ...prev].slice(0, 40);
        saveHistory(next);
        return next;
      });

      // If this run came from one of the 5 evaluation sample cases, pre-fill its run metadata
      if (activeSampleId) {
        setEvaluations((prev) => {
          const next = prev.map((entry) =>
            entry.sampleId === activeSampleId
              ? {
                  ...entry,
                  testedAt: new Date(payload.meta.timestamp).toLocaleString(),
                  promptVersion: payload.meta.promptVersionName,
                  modelUsed: payload.meta.model,
                  atsScore: payload.analysis.ats_score_estimate,
                }
              : entry
          );
          saveEvaluations(next);
          return next;
        });
      }
    },
    [activeSampleId, jobDescription, resumeText]
  );

  const handleOpenHistoryRecord = useCallback((record: HistoryRecord) => {
    setResumeText(record.resumeText);
    setJobDescription(record.jobDescription);
    setResumeSource(record.meta.resumeSource || 'text');
    setResumeFileName(record.meta.resumeFileName);
    setCurrentResult({
      analysis: record.analysis,
      meta: record.meta,
      warnings: [],
    });
    setActiveSampleId(null);
    setActiveTab('analyze');
  }, []);

  const handleDeleteHistoryRecord = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveHistory(next);
      return next;
    });
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    saveHistory([]);
  }, []);

  const handleUpdateEvaluation = useCallback((updated: EvaluationEntry) => {
    setEvaluations((prev) => {
      const next = prev.map((item) => (item.id === updated.id ? updated : item));
      saveEvaluations(next);
      return next;
    });
  }, []);

  const handleAddEvaluation = useCallback((entry: EvaluationEntry) => {
    setEvaluations((prev) => {
      const next = [...prev, entry];
      saveEvaluations(next);
      return next;
    });
  }, []);

  const handleResetEvaluations = useCallback(() => {
    const fresh = buildDefaultEvaluations();
    setEvaluations(fresh);
    saveEvaluations(fresh);
  }, []);

  const handleLoadSample = useCallback(
    (payload: { sampleId: string; resume: string; jobDescription: string }) => {
      setResumeText(payload.resume);
      setJobDescription(payload.jobDescription);
      setResumeSource('text');
      setResumeFileName(undefined);
      setActiveSampleId(payload.sampleId);
      setCurrentResult(null);
      setActiveTab('analyze');
    },
    []
  );

  const evaluatedCount = evaluations.filter((e) => e.verdict !== 'pending').length;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-paper)] text-[var(--ink-primary)]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[#FAF9F6]/95 backdrop-blur-sm no-print">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-4">
            {/* Brand */}
            <button
              type="button"
              onClick={() => setActiveTab('analyze')}
              className="flex items-center gap-2.5 text-left group shrink-0"
              aria-label="SkillProof home"
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect width="28" height="28" rx="6" fill="#0F524A" />
                <path
                  d="M8.5 9.5H15.5M8.5 14H13M8.5 18.5H12"
                  stroke="#FAF9F6"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M15.5 16.5L17.6 18.6L21.5 13.5"
                  stroke="#A7F3D0"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="leading-tight">
                <div className="font-serif text-[20px] font-semibold tracking-tight text-[var(--ink-primary)]">
                  SkillProof
                </div>
                <div className="text-[11px] text-[var(--ink-muted)] hidden sm:block">
                  Evidence-first career copilot
                </div>
              </div>
            </button>

            {/* Desktop Nav */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-1"
            >
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13.5px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{label}</span>
                    {id === 'history' && hydrated && history.length > 0 && (
                      <span className="ml-0.5 font-mono text-[11px] px-1.5 py-0.2 rounded bg-white/80 text-[var(--ink-secondary)] border border-[var(--rule)]">
                        {history.length}
                      </span>
                    )}
                    {id === 'evaluate' && hydrated && evaluatedCount > 0 && (
                      <span className="ml-0.5 font-mono text-[11px] px-1.5 py-0.2 rounded bg-white/80 text-[var(--ink-secondary)] border border-[var(--rule)]">
                        {evaluatedCount}/{evaluations.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* API Status Pill */}
            <div className="shrink-0 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('guide')}
                className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full border text-[12px] font-medium transition-colors ${
                  configLoading
                    ? 'border-[var(--rule)] bg-[var(--bg-surface)] text-[var(--ink-muted)]'
                    : config?.configured
                    ? 'border-[var(--good-border)] bg-[var(--good-bg)] text-[var(--good-ink)]'
                    : 'border-[var(--warn-border)] bg-[var(--warn-bg)] text-[var(--warn-ink)]'
                }`}
                title={config?.configurationNote || 'Checking server Gemini configuration'}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    configLoading
                      ? 'bg-[var(--ink-muted)]'
                      : config?.configured
                      ? 'bg-[var(--good-ink)]'
                      : 'bg-[var(--warn-ink)]'
                  }`}
                />
                <span className="hidden sm:inline">
                  {configLoading
                    ? 'Checking API'
                    : config?.configured
                    ? 'Gemini Ready'
                    : 'Key Required'}
                </span>
                <span className="sm:hidden">
                  {configLoading ? '…' : config?.configured ? 'Ready' : 'Setup'}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Scrollable Nav */}
          <nav
            aria-label="Mobile navigation"
            className="md:hidden flex items-center gap-1 pb-2.5 overflow-x-auto -mx-1 px-1"
          >
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-inset)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1260px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'analyze' && (
          <AnalyzeView
            config={config}
            onRefreshConfig={refreshConfig}
            resumeText={resumeText}
            onResumeTextChange={(val) => {
              setResumeText(val);
              if (!val) {
                setResumeSource('text');
                setResumeFileName(undefined);
              }
            }}
            jobDescription={jobDescription}
            onJobDescriptionChange={setJobDescription}
            resumeSource={resumeSource}
            resumeFileName={resumeFileName}
            onPdfExtracted={({ text, fileName }) => {
              setResumeText(text);
              setResumeSource('pdf');
              setResumeFileName(fileName);
            }}
            selectedModel={selectedModel}
            onSelectModel={setSelectedModel}
            allowFallback={allowFallback}
            onToggleFallback={setAllowFallback}
            language={language}
            onSelectLanguage={setLanguage}
            activePrompt={activePrompt}
            onOpenPromptStudio={() => setActiveTab('prompts')}
            onOpenGuide={() => setActiveTab('guide')}
            onOpenEvaluate={() => setActiveTab('evaluate')}
            currentResult={currentResult}
            onAnalysisComplete={handleAnalysisComplete}
            activeSampleLabel={
              activeSampleId
                ? evaluations.find((e) => e.sampleId === activeSampleId)?.label ?? null
                : null
            }
            onClearSample={() => setActiveSampleId(null)}
            onLoadSample={handleLoadSample}
          />
        )}

        {activeTab === 'prompts' && (
          <PromptStudioView
            allPrompts={allPrompts}
            activePrompt={activePrompt}
            onSelectPrompt={handleSelectPrompt}
            onSaveCustomPrompt={handleSaveCustomPrompt}
            onDeleteCustomPrompt={handleDeleteCustomPrompt}
            onGoAnalyze={() => setActiveTab('analyze')}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            records={history}
            onOpen={handleOpenHistoryRecord}
            onDelete={handleDeleteHistoryRecord}
            onClearAll={handleClearHistory}
            onGoAnalyze={() => setActiveTab('analyze')}
          />
        )}

        {activeTab === 'evaluate' && (
          <EvaluateView
            evaluations={evaluations}
            onUpdate={handleUpdateEvaluation}
            onAdd={handleAddEvaluation}
            onReset={handleResetEvaluations}
            onLoadSampleIntoAnalyzer={handleLoadSample}
            onGoPromptStudio={() => setActiveTab('prompts')}
          />
        )}

        {activeTab === 'guide' && (
          <GuideView
            config={config}
            activePrompt={activePrompt}
            evaluatedCount={evaluatedCount}
            totalEvaluations={evaluations.length}
            onGoTab={setActiveTab}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--rule)] bg-[var(--bg-paper)] no-print mt-12">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[12.5px] text-[var(--ink-muted)]">
          <div>
            <span className="font-serif font-semibold text-[var(--ink-primary)]">SkillProof</span>
            <span className="mx-2 text-[var(--rule-strong)]">·</span>
            <span>AI-generated estimates for review only — not hiring decisions or guaranteed ATS scores.</span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <span>Local storage only for History &amp; Prompts</span>
            <a
              href="https://github.com/Balasridhar143/AI-CAREER-COPILOT-2"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline font-medium"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
