'use client';

import type { EvaluationEntry, HistoryRecord, PromptVersion } from './types';
import { PROMPT_PRESETS } from './prompts';
import { SAMPLE_CASES } from './samples';

const KEYS = {
  history: 'skillproof_history_v1',
  prompts: 'skillproof_prompt_versions_v1',
  activePromptId: 'skillproof_active_prompt_id_v1',
  evaluations: 'skillproof_evaluations_v1',
} as const;

const MAX_HISTORY_ITEMS = 40;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadHistory(): HistoryRecord[] {
  const data = readJson<HistoryRecord[]>(KEYS.history, []);
  return Array.isArray(data) ? data : [];
}

export function saveHistory(records: HistoryRecord[]): boolean {
  return writeJson(KEYS.history, records.slice(0, MAX_HISTORY_ITEMS));
}

export function loadCustomPromptVersions(): PromptVersion[] {
  const saved = readJson<PromptVersion[]>(KEYS.prompts, []);
  return Array.isArray(saved) ? saved : [];
}

export function saveCustomPromptVersions(versions: PromptVersion[]): boolean {
  return writeJson(KEYS.prompts, versions);
}

export function getAllPromptVersions(customVersions: PromptVersion[]): PromptVersion[] {
  return [...PROMPT_PRESETS, ...customVersions];
}

export function loadActivePromptId(): string {
  if (typeof window === 'undefined') return PROMPT_PRESETS[0].id;
  try {
    return window.localStorage.getItem(KEYS.activePromptId) || PROMPT_PRESETS[0].id;
  } catch {
    return PROMPT_PRESETS[0].id;
  }
}

export function saveActivePromptId(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.activePromptId, id);
  } catch {
    // ignore storage errors
  }
}

export function buildDefaultEvaluations(): EvaluationEntry[] {
  return SAMPLE_CASES.map((s) => ({
    id: `eval-${s.id}`,
    sampleId: s.id,
    label: s.label,
    targetRole: s.targetRole,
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
  }));
}

export function loadEvaluations(): EvaluationEntry[] {
  const saved = readJson<EvaluationEntry[]>(KEYS.evaluations, []);
  if (!Array.isArray(saved) || saved.length === 0) {
    return buildDefaultEvaluations();
  }
  return saved;
}

export function saveEvaluations(entries: EvaluationEntry[]): boolean {
  return writeJson(KEYS.evaluations, entries);
}
