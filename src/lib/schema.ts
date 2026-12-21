import { z } from 'zod';

const priorityEnum = z.enum(['high', 'medium', 'low']);
const fitEnum = z.enum([
  'strong_fit',
  'good_fit',
  'partial_fit',
  'weak_fit',
  'insufficient_evidence',
]);
const confidenceEnum = z.enum(['high', 'moderate', 'low']);
const keywordStatusEnum = z.enum(['matched', 'partial', 'missing']);
const improvementCategoryEnum = z.enum([
  'content',
  'keywords',
  'structure',
  'clarity',
  'alignment',
]);

const clampScore = z.number().finite().transform((n) => Math.round(Math.min(100, Math.max(0, n))));

export const AnalysisResultSchema = z.object({
  overall_assessment: z.string().min(10),
  ats_score_estimate: clampScore,
  score_explanation: z.string().min(10),
  role_fit: fitEnum,
  role_fit_rationale: z.string().min(10),
  confidence: confidenceEnum,
  uncertainty_notes: z.string(),
  detected_role_title: z.string().min(1),
  score_breakdown: z.object({
    keyword_alignment: clampScore,
    role_requirements: clampScore,
    experience_depth: clampScore,
    ats_structure: clampScore,
  }),
  demonstrated_qualifications: z.array(
    z.object({
      requirement: z.string().min(1),
      evidence_quote: z.string(),
      source_section: z.string(),
      assessment: z.string().min(1),
    })
  ),
  partial_evidence: z.array(
    z.object({
      requirement: z.string().min(1),
      evidence_quote: z.string(),
      source_section: z.string(),
      assessment: z.string().min(1),
    })
  ),
  not_found_qualifications: z.array(
    z.object({
      requirement: z.string().min(1),
      importance: priorityEnum,
      note: z.string().min(1),
    })
  ),
  keyword_analysis: z.array(
    z.object({
      term: z.string().min(1),
      status: keywordStatusEnum,
      importance: priorityEnum,
      evidence_or_note: z.string().min(1),
    })
  ),
  ats_formatting_risks: z.array(
    z.object({
      issue: z.string().min(1),
      severity: priorityEnum,
      recommendation: z.string().min(1),
    })
  ),
  prioritized_improvements: z.array(
    z.object({
      priority: priorityEnum,
      category: improvementCategoryEnum,
      target_section: z.string().min(1),
      action: z.string().min(1),
      rationale: z.string().min(1),
      original_excerpt: z.string(),
      suggested_rewrite: z.string(),
      grounded_warning: z.string(),
    })
  ),
  disclaimer: z.string().min(1),
});

export const AnalyzeRequestSchema = z.object({
  resume: z
    .string()
    .trim()
    .min(60, 'Please provide at least 60 characters of resume text for an evidence-based analysis.')
    .max(60000, 'Resume text exceeds the 60,000 character limit.'),
  jobDescription: z
    .string()
    .trim()
    .min(60, 'Please provide at least 60 characters of job description text.')
    .max(40000, 'Job description exceeds the 40,000 character limit.'),
  model: z.string().trim().min(1).max(100).optional(),
  allowFallback: z.boolean().optional().default(true),
  language: z.enum(['en', 'hi']).optional().default('en'),
  promptVersionId: z.string().trim().max(100).optional().default('v1-default'),
  promptVersionName: z.string().trim().max(120).optional().default('v1.0 Evidence-First Default'),
  promptStyle: z.string().trim().max(80).optional().default('ROLE + TASK + FORMAT + RULES'),
  customSystemPrompt: z.string().trim().max(16000).optional(),
  resumeSource: z.enum(['text', 'pdf']).optional().default('text'),
  resumeFileName: z.string().trim().max(200).optional(),
});

export type AnalyzeRequestInput = z.infer<typeof AnalyzeRequestSchema>;

/**
 * Gemini OpenAPI-style JSON schema passed to `responseSchema` in `@google/genai`.
 * Keeps output strictly structured and predictable at generation time.
 */
export const GEMINI_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  required: [
    'overall_assessment',
    'ats_score_estimate',
    'score_explanation',
    'role_fit',
    'role_fit_rationale',
    'confidence',
    'uncertainty_notes',
    'detected_role_title',
    'score_breakdown',
    'demonstrated_qualifications',
    'partial_evidence',
    'not_found_qualifications',
    'keyword_analysis',
    'ats_formatting_risks',
    'prioritized_improvements',
    'disclaimer',
  ],
  properties: {
    overall_assessment: {
      type: 'STRING',
      description: 'Concise 2-4 sentence evidence-based synthesis comparing the resume directly to the supplied job description.',
    },
    ats_score_estimate: {
      type: 'INTEGER',
      description: 'Estimated ATS-style alignment score from 0 to 100. Must reflect actual evidence and keyword coverage, not flattery.',
    },
    score_explanation: {
      type: 'STRING',
      description: 'Explain clearly why this score estimate was assigned, referencing key matches, gaps, and weighting.',
    },
    role_fit: {
      type: 'STRING',
      enum: ['strong_fit', 'good_fit', 'partial_fit', 'weak_fit', 'insufficient_evidence'],
    },
    role_fit_rationale: {
      type: 'STRING',
      description: 'Direct explanation of fit tier tied strictly to stated job requirements and resume evidence.',
    },
    confidence: {
      type: 'STRING',
      enum: ['high', 'moderate', 'low'],
    },
    uncertainty_notes: {
      type: 'STRING',
      description: 'State ambiguities, missing context, or reasons the score/evaluation carries uncertainty.',
    },
    detected_role_title: {
      type: 'STRING',
      description: 'The target role title extracted from the job description (or "Target Role" if unspecified).',
    },
    score_breakdown: {
      type: 'OBJECT',
      required: ['keyword_alignment', 'role_requirements', 'experience_depth', 'ats_structure'],
      properties: {
        keyword_alignment: { type: 'INTEGER', description: '0-100 score for literal and semantic JD keyword presence.' },
        role_requirements: { type: 'INTEGER', description: '0-100 score for must-have requirement coverage.' },
        experience_depth: { type: 'INTEGER', description: '0-100 score for demonstrated depth, scope, and impact.' },
        ats_structure: { type: 'INTEGER', description: '0-100 score for plain-text parseability, section clarity, and consistency.' },
      },
    },
    demonstrated_qualifications: {
      type: 'ARRAY',
      description: 'Requirements explicitly supported by concrete evidence in the resume.',
      items: {
        type: 'OBJECT',
        required: ['requirement', 'evidence_quote', 'source_section', 'assessment'],
        properties: {
          requirement: { type: 'STRING' },
          evidence_quote: { type: 'STRING', description: 'Short verbatim quote copied accurately from the resume.' },
          source_section: { type: 'STRING', description: 'Resume section where the quote appears (e.g. Experience, Projects, Skills).' },
          assessment: { type: 'STRING' },
        },
      },
    },
    partial_evidence: {
      type: 'ARRAY',
      description: 'Requirements only partially supported, implied without depth, or weakly demonstrated.',
      items: {
        type: 'OBJECT',
        required: ['requirement', 'evidence_quote', 'source_section', 'assessment'],
        properties: {
          requirement: { type: 'STRING' },
          evidence_quote: { type: 'STRING' },
          source_section: { type: 'STRING' },
          assessment: { type: 'STRING' },
        },
      },
    },
    not_found_qualifications: {
      type: 'ARRAY',
      description: 'Requirements from the JD with no visible evidence in the resume. Remember: absent text is not proof the candidate lacks the skill.',
      items: {
        type: 'OBJECT',
        required: ['requirement', 'importance', 'note'],
        properties: {
          requirement: { type: 'STRING' },
          importance: { type: 'STRING', enum: ['high', 'medium', 'low'] },
          note: { type: 'STRING', description: 'Clarify why it matters and remind that absence in the resume does not prove lack of ability.' },
        },
      },
    },
    keyword_analysis: {
      type: 'ARRAY',
      description: 'Important skills, tools, credentials, and domain terms taken EXCLUSIVELY from the SUPPLIED JOB DESCRIPTION. Never include resume-only terms that do not appear in the job description.',
      items: {
        type: 'OBJECT',
        required: ['term', 'status', 'importance', 'evidence_or_note'],
        properties: {
          term: { type: 'STRING' },
          status: { type: 'STRING', enum: ['matched', 'partial', 'missing'] },
          importance: { type: 'STRING', enum: ['high', 'medium', 'low'] },
          evidence_or_note: { type: 'STRING' },
        },
      },
    },
    ats_formatting_risks: {
      type: 'ARRAY',
      description: 'Formatting, parsing, structural, or clarity risks ONLY (do NOT put qualification gaps here).',
      items: {
        type: 'OBJECT',
        required: ['issue', 'severity', 'recommendation'],
        properties: {
          issue: { type: 'STRING' },
          severity: { type: 'STRING', enum: ['high', 'medium', 'low'] },
          recommendation: { type: 'STRING' },
        },
      },
    },
    prioritized_improvements: {
      type: 'ARRAY',
      description: 'Return 3 to 6 distinct improvements (or 2 to 4 if major role mismatch) ordered from highest likely impact to lowest. Suggest rewrites ONLY grounded in actual resume facts; never fabricate metrics.',
      items: {
        type: 'OBJECT',
        required: [
          'priority',
          'category',
          'target_section',
          'action',
          'rationale',
          'original_excerpt',
          'suggested_rewrite',
          'grounded_warning',
        ],
        properties: {
          priority: { type: 'STRING', enum: ['high', 'medium', 'low'] },
          category: { type: 'STRING', enum: ['content', 'keywords', 'structure', 'clarity', 'alignment'] },
          target_section: { type: 'STRING' },
          action: { type: 'STRING' },
          rationale: { type: 'STRING' },
          original_excerpt: { type: 'STRING', description: 'Exact resume line being revised, or empty string if adding a structural note.' },
          suggested_rewrite: { type: 'STRING', description: 'Grounded rewrite using only facts from the resume. Use placeholders like [add verified metric] instead of inventing numbers.' },
          grounded_warning: { type: 'STRING', description: 'Note any info the candidate should verify or supply before using the rewrite.' },
        },
      },
    },
    disclaimer: {
      type: 'STRING',
      description: 'Clear statement that this is an AI-generated estimate, not a hiring decision or guaranteed ATS score.',
    },
  },
} as const;

export function extractJsonObject(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) return trimmed;

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    const inner = fenced[1].trim();
    if (inner.startsWith('{') && inner.endsWith('}')) return inner;
  }

  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start !== -1 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  return null;
}
