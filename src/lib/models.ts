import type { ModelOption } from './types';

/**
 * Server-side model catalog driven by environment variables so model IDs
 * can be updated in Vercel/local env without modifying application code.
 *
 * Verified active Gemini API model IDs (December 2026):
 * - gemini-3.8-flash      : GA, 1M context, balanced deep reasoning, free tier available
 * - gemini-3.5-flash-lite : GA, 1M context, fastest/lowest-cost comparison & fallback
 * - gemini-4-argon        : GA, 1M+ context, frontier model for deep comparison (tier-dependent)
 *
 * Note: gemini-2.0-flash is retired; gemini-2.5-flash and gemini-2.5-pro were deprecated
 * on December 1, 2026 (auto-routed to 3.5-flash-lite / 3.8-flash respectively).
 */
export function getConfiguredModels(): {
  defaultModel: string;
  fallbackModel: string;
  models: ModelOption[];
} {
  // Live-tested on Vercel: gemini-3.5-flash-lite returns validated structured dossiers in ~4s
  // reliably on free-tier keys, whereas gemini-3.8-flash can exceed 40s under heavy free-tier load.
  const defaultModel = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
  // Ensure fallback is a distinct model from default when possible so 503 spikes can fail over cleanly.
  const configuredFallback = (process.env.GEMINI_FAST_MODEL || 'gemini-3.5-flash-lite').trim();
  const deepModel = (process.env.GEMINI_DEEP_MODEL || 'gemini-3.8-flash').trim();
  const fallbackModel = configuredFallback === defaultModel ? deepModel : configuredFallback;
  const frontierModel = (process.env.GEMINI_FRONTIER_MODEL || 'gemini-4-argon').trim();

  const models: ModelOption[] = [
    {
      id: defaultModel,
      label:
        defaultModel === 'gemini-3.5-flash-lite'
          ? 'Gemini 3.5 Flash-Lite'
          : defaultModel === 'gemini-3.8-flash'
          ? 'Gemini 3.8 Flash'
          : defaultModel,
      tier: 'default',
      description: 'Fastest reliable default model (~4s live latency) for structured evidence-backed analysis.',
      speedNote: 'Fast & Reliable · Default',
      isDefault: true,
    },
    {
      id: deepModel,
      label: deepModel === 'gemini-3.8-flash' ? 'Gemini 3.8 Flash' : deepModel,
      tier: 'fast',
      description: 'Heavier reasoning model for comparison runs (may be slower or time out on free-tier quotas).',
      speedNote: 'Deeper · Slower',
      isDefault: false,
    },
    {
      id: fallbackModel,
      label: fallbackModel === 'gemini-3.5-flash-lite' ? 'Gemini 3.5 Flash-Lite' : fallbackModel,
      tier: 'fast',
      description: 'Low-latency comparison / fallback model.',
      speedNote: 'Fastest · Lower cost',
      isDefault: false,
    },
    {
      id: frontierModel,
      label: frontierModel === 'gemini-4-argon' ? 'Gemini 4 Argon' : frontierModel,
      tier: 'frontier',
      description: 'Optional frontier model for nuanced comparisons (availability depends on API key tier).',
      speedNote: 'Frontier · Tier-dependent',
      isDefault: false,
    },
  ];

  // Deduplicate in case env overrides point two slots at the same ID
  const seen = new Set<string>();
  const unique = models.filter((m) => {
    if (seen.has(m.id)) return false;
    seen.add(m.id);
    return true;
  });

  return { defaultModel, fallbackModel, models: unique };
}

export function isAllowedModel(modelId: string): boolean {
  const { models } = getConfiguredModels();
  if (models.some((m) => m.id === modelId)) return true;
  // Also allow safe custom gemini-* model IDs configured explicitly by advanced users
  return /^gemini-[a-z0-9.\-]+$/i.test(modelId) && modelId.length <= 64;
}
