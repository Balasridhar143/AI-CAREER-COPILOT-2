export type OutputLanguage = 'en' | 'hi';

export type NavTab = 'analyze' | 'prompts' | 'history' | 'evaluate' | 'guide';

export type FitTier = 'strong_fit' | 'good_fit' | 'partial_fit' | 'weak_fit' | 'insufficient_evidence';

export type ConfidenceLevel = 'high' | 'moderate' | 'low';

export type PriorityLevel = 'high' | 'medium' | 'low';

export type KeywordStatus = 'matched' | 'partial' | 'missing';

export interface ScoreBreakdown {
  keyword_alignment: number;
  role_requirements: number;
  experience_depth: number;
  ats_structure: number;
}

export interface EvidenceItem {
  requirement: string;
  evidence_quote: string;
  source_section: string;
  assessment: string;
}

export interface MissingItem {
  requirement: string;
  importance: PriorityLevel;
  note: string;
}

export interface KeywordItem {
  term: string;
  status: KeywordStatus;
  importance: PriorityLevel;
  evidence_or_note: string;
}

export interface FormattingRisk {
  issue: string;
  severity: PriorityLevel;
  recommendation: string;
}

export interface PrioritizedImprovement {
  priority: PriorityLevel;
  category: 'content' | 'keywords' | 'structure' | 'clarity' | 'alignment';
  target_section: string;
  action: string;
  rationale: string;
  original_excerpt: string;
  suggested_rewrite: string;
  grounded_warning: string;
}

export interface AnalysisResult {
  overall_assessment: string;
  ats_score_estimate: number;
  score_explanation: string;
  role_fit: FitTier;
  role_fit_rationale: string;
  confidence: ConfidenceLevel;
  uncertainty_notes: string;
  detected_role_title: string;
  score_breakdown: ScoreBreakdown;
  demonstrated_qualifications: EvidenceItem[];
  partial_evidence: EvidenceItem[];
  not_found_qualifications: MissingItem[];
  keyword_analysis: KeywordItem[];
  ats_formatting_risks: FormattingRisk[];
  prioritized_improvements: PrioritizedImprovement[];
  disclaimer: string;
}

export interface AnalysisMeta {
  model: string;
  requestedModel: string;
  usedFallback: boolean;
  promptVersionId: string;
  promptVersionName: string;
  promptStyle: string;
  language: OutputLanguage;
  durationMs: number;
  timestamp: string;
  resumeSource: 'text' | 'pdf';
  resumeFileName?: string;
}

export interface AnalyzeResponsePayload {
  analysis: AnalysisResult;
  meta: AnalysisMeta;
  warnings: string[];
}

export interface PromptSections {
  role: string;
  task: string;
  format: string;
  rules: string;
}

export interface PromptVersion {
  id: string;
  name: string;
  style: string;
  description: string;
  sections: PromptSections;
  createdAt: string;
  isDefault?: boolean;
  isPreset?: boolean;
}

export interface HistoryRecord {
  id: string;
  createdAt: string;
  roleTitle: string;
  resumePreview: string;
  jobPreview: string;
  resumeText: string;
  jobDescription: string;
  analysis: AnalysisResult;
  meta: AnalysisMeta;
}

export interface ModelOption {
  id: string;
  label: string;
  tier: 'default' | 'fast' | 'frontier';
  description: string;
  speedNote: string;
  isDefault: boolean;
}

export interface AppConfigResponse {
  configured: boolean;
  defaultModel: string;
  fallbackModel: string;
  models: ModelOption[];
  checkedAt: string;
  configurationNote: string;
}

export type EvalVerdict = 'pass' | 'needs_iteration' | 'fail' | 'pending';

export interface EvaluationEntry {
  id: string;
  sampleId?: string;
  label: string;
  targetRole: string;
  testedAt: string;
  promptVersion: string;
  modelUsed: string;
  atsScore: number | '';
  scoreRealistic: 'yes' | 'no' | 'unsure' | '';
  missingKeywordsAccurate: 'yes' | 'no' | 'unsure' | '';
  suggestionsActionable: 'yes' | 'no' | 'unsure' | '';
  verdict: EvalVerdict;
  observations: string;
  iterationAction: string;
  screenshotRef: string;
}
