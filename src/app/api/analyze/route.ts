import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { NextResponse } from 'next/server';
import { getConfiguredModels, isAllowedModel } from '@/lib/models';
import {
  DEFAULT_PROMPT_SECTIONS,
  assembleSystemPrompt,
  buildUserPrompt,
} from '@/lib/prompts';
import {
  AnalysisResultSchema,
  AnalyzeRequestSchema,
  GEMINI_RESPONSE_SCHEMA,
  extractJsonObject,
} from '@/lib/schema';
import type { AnalyzeResponsePayload } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const REQUEST_TIMEOUT_MS = 40000;

interface ClassifiedError {
  status: number;
  code: string;
  message: string;
  hint: string;
  retryable: boolean;
}

function classifyGeminiError(err: unknown): ClassifiedError {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (lower.includes('abort') || lower.includes('timeout')) {
    return {
      status: 504,
      code: 'TIMEOUT',
      message: 'The analysis request timed out while waiting for Gemini.',
      hint: 'Try again, shorten the input slightly, or switch to the faster Gemini 3.5 Flash-Lite model.',
      retryable: true,
    };
  }

  if (
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit')
  ) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      message: 'Gemini API rate limit or quota was reached.',
      hint: 'Wait about 60 seconds and retry, or check usage limits in Google AI Studio. Free-tier quotas reset periodically.',
      retryable: true,
    };
  }

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('401') ||
    lower.includes('unauthenticated')
  ) {
    return {
      status: 401,
      code: 'INVALID_API_KEY',
      message: 'The configured GEMINI_API_KEY was rejected by Google Gemini.',
      hint: 'Verify GEMINI_API_KEY in .env.local (local) or Vercel Environment Variables and redeploy.',
      retryable: false,
    };
  }

  if (
    lower.includes('403') ||
    lower.includes('permission_denied') ||
    lower.includes('permission denied')
  ) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message: 'This API key does not have permission to call the selected Gemini model.',
      hint: 'Select Gemini 3.8 Flash or Gemini 3.5 Flash-Lite, or enable billing/access for this model in Google AI Studio.',
      retryable: false,
    };
  }

  if (
    lower.includes('404') ||
    lower.includes('not found') ||
    lower.includes('model_not_found') ||
    lower.includes('is not supported')
  ) {
    return {
      status: 404,
      code: 'MODEL_UNAVAILABLE',
      message: 'The selected Gemini model is unavailable or not enabled for this API key.',
      hint: 'Switch to Gemini 3.8 Flash or Gemini 3.5 Flash-Lite, or update GEMINI_MODEL in your environment variables.',
      retryable: false,
    };
  }

  if (
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded')
  ) {
    return {
      status: 503,
      code: 'MODEL_BUSY',
      message: 'The selected Gemini model is temporarily busy due to high demand on Google servers.',
      hint: 'Click Retry in a few seconds or switch to another model in the selector.',
      retryable: true,
    };
  }

  if (lower.includes('network') || lower.includes('fetch failed') || lower.includes('enotfound')) {
    return {
      status: 502,
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the Google Gemini API endpoint.',
      hint: 'Check internet connectivity and retry in a few moments.',
      retryable: true,
    };
  }

  return {
    status: 502,
    code: 'UPSTREAM_ERROR',
    message: `Gemini API returned an unexpected error: ${rawMessage.slice(0, 260)}`,
    hint: 'Retry the request. If the issue persists, try switching models or checking server logs.',
    retryable: true,
  };
}

function shouldAttemptFallback(classified: ClassifiedError): boolean {
  return (
    classified.code === 'MODEL_UNAVAILABLE' ||
    classified.code === 'MODEL_BUSY' ||
    classified.code === 'PERMISSION_DENIED' ||
    classified.code === 'UPSTREAM_ERROR' ||
    classified.code === 'TIMEOUT'
  );
}

async function callGeminiOnce(params: {
  ai: GoogleGenAI;
  model: string;
  systemInstruction: string;
  userPrompt: string;
}): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  // Use LOW thinking level on 3.8-flash so structured JSON analysis finishes well within Vercel's 60s limit.
  const thinkingConfig = /gemini-3\.8|gemini-4/i.test(params.model)
    ? { thinkingLevel: ThinkingLevel.LOW }
    : undefined;

  try {
    const response = await params.ai.models.generateContent({
      model: params.model,
      contents: params.userPrompt,
      config: {
        systemInstruction: params.systemInstruction,
        temperature: 0.2,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',
        responseSchema: GEMINI_RESPONSE_SCHEMA,
        ...(thinkingConfig ? { thinkingConfig } : {}),
        abortSignal: controller.signal,
      },
    });

    const text = response.text;
    if (!text || !text.trim()) {
      throw new Error('Gemini returned an empty response body.');
    }
    return text;
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(request: Request) {
  const startTime = Date.now();
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
    return NextResponse.json(
      {
        error: {
          code: 'API_KEY_MISSING',
          message: 'GEMINI_API_KEY is not configured on the server.',
          hint: 'Create a free key at https://aistudio.google.com/apikey, set GEMINI_API_KEY in .env.local (for local runs) or Vercel Project Settings → Environment Variables, then restart or redeploy.',
          retryable: false,
        },
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: {
          code: 'INVALID_REQUEST_JSON',
          message: 'Request body must be valid JSON.',
          hint: 'Refresh the page and try submitting your analysis again.',
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  const parsedReq = AnalyzeRequestSchema.safeParse(body);
  if (!parsedReq.success) {
    const firstIssue = parsedReq.error.issues[0];
    return NextResponse.json(
      {
        error: {
          code: 'VALIDATION_ERROR',
          message: firstIssue?.message || 'Invalid resume or job description input.',
          hint: 'Paste complete resume and job description text (at least 60 characters each).',
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  const input = parsedReq.data;
  const { defaultModel, fallbackModel } = getConfiguredModels();
  const requestedModel = input.model || defaultModel;

  if (!isAllowedModel(requestedModel)) {
    return NextResponse.json(
      {
        error: {
          code: 'INVALID_MODEL',
          message: `Unsupported model identifier: "${requestedModel}".`,
          hint: `Choose one of the configured models such as ${defaultModel} or ${fallbackModel}.`,
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  const baseSystemPrompt = input.customSystemPrompt?.trim()
    ? input.customSystemPrompt.trim()
    : assembleSystemPrompt(DEFAULT_PROMPT_SECTIONS, input.language);

  const systemInstruction =
    input.customSystemPrompt?.trim() && input.language === 'hi'
      ? `${baseSystemPrompt}\n\nLANGUAGE:\nWrite all explanatory prose fields in clear, natural Hindi (Devanagari script), while keeping JSON keys, enum values, exact verbatim evidence_quote excerpts, and industry tool/keyword terms in their original language.`
      : baseSystemPrompt;

  const userPrompt = buildUserPrompt(input.resume, input.jobDescription);
  const ai = new GoogleGenAI({ apiKey });

  const warnings: string[] = [];
  let modelUsed = requestedModel;
  let usedFallback = false;
  let rawText = '';

  async function tryFallbackOrError(classified: ClassifiedError) {
    if (
      input.allowFallback &&
      requestedModel !== fallbackModel &&
      shouldAttemptFallback(classified)
    ) {
      warnings.push(
        `Primary model "${requestedModel}" failed (${classified.code}). Automatically retried with fallback model "${fallbackModel}".`
      );
      try {
        rawText = await callGeminiOnce({
          ai,
          model: fallbackModel,
          systemInstruction,
          userPrompt,
        });
        modelUsed = fallbackModel;
        usedFallback = true;
        return null;
      } catch (fallbackErr) {
        const fbClassified = classifyGeminiError(fallbackErr);
        return NextResponse.json(
          {
            error: {
              code: fbClassified.code,
              message: `${classified.message} Fallback to "${fallbackModel}" also failed: ${fbClassified.message}`,
              hint: fbClassified.hint,
              retryable: fbClassified.retryable,
            },
          },
          { status: fbClassified.status }
        );
      }
    }
    return NextResponse.json(
      {
        error: {
          code: classified.code,
          message: classified.message,
          hint: classified.hint,
          retryable: classified.retryable,
        },
      },
      { status: classified.status }
    );
  }

  try {
    rawText = await callGeminiOnce({
      ai,
      model: requestedModel,
      systemInstruction,
      userPrompt,
    });
  } catch (firstErr) {
    const firstClassified = classifyGeminiError(firstErr);
    if (firstClassified.code === 'MODEL_BUSY') {
      // One short backoff retry handles temporary 1–2s Google 503 demand spikes cleanly.
      await new Promise((r) => setTimeout(r, 1500));
      try {
        rawText = await callGeminiOnce({
          ai,
          model: requestedModel,
          systemInstruction,
          userPrompt,
        });
      } catch (primaryErr) {
        const classified = classifyGeminiError(primaryErr);
        const errorResponse = await tryFallbackOrError(classified);
        if (errorResponse) return errorResponse;
      }
    } else {
      const errorResponse = await tryFallbackOrError(firstClassified);
      if (errorResponse) return errorResponse;
    }
  }

  const jsonCandidate = extractJsonObject(rawText);
  if (!jsonCandidate) {
    return NextResponse.json(
      {
        error: {
          code: 'INVALID_MODEL_JSON',
          message: 'Gemini did not return a valid JSON object matching the expected schema.',
          hint: 'Review your OUTPUT FORMAT rules in Prompt Studio or retry with the default prompt.',
          retryable: true,
        },
      },
      { status: 502 }
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(jsonCandidate);
  } catch {
    return NextResponse.json(
      {
        error: {
          code: 'MALFORMED_MODEL_JSON',
          message: 'The model output could not be parsed as valid JSON.',
          hint: 'Retry the analysis. If using a custom prompt, verify it forbids extra text outside JSON.',
          retryable: true,
        },
      },
      { status: 502 }
    );
  }

  const validated = AnalysisResultSchema.safeParse(parsedJson);
  if (!validated.success) {
    const fieldSummary = validated.error.issues
      .slice(0, 3)
      .map((i) => `${i.path.join('.') || 'root'}: ${i.message}`)
      .join('; ');
    return NextResponse.json(
      {
        error: {
          code: 'SCHEMA_MISMATCH',
          message: `The model response missed or malformed required fields (${fieldSummary}).`,
          hint: 'Retry once or restore the default prompt in Prompt Studio if you edited the FORMAT section.',
          retryable: true,
        },
      },
      { status: 502 }
    );
  }

  const payload: AnalyzeResponsePayload = {
    analysis: validated.data,
    meta: {
      model: modelUsed,
      requestedModel,
      usedFallback,
      promptVersionId: input.promptVersionId,
      promptVersionName: input.promptVersionName,
      promptStyle: input.promptStyle,
      language: input.language,
      durationMs: Date.now() - startTime,
      timestamp: new Date().toISOString(),
      resumeSource: input.resumeSource,
      resumeFileName: input.resumeFileName,
    },
    warnings,
  };

  return NextResponse.json(payload, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
