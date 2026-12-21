import { NextResponse } from 'next/server';
import { getConfiguredModels } from '@/lib/models';
import type { AppConfigResponse } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const configured = Boolean(apiKey && apiKey.length > 8 && apiKey !== 'YOUR_API_KEY_HERE');
  const { defaultModel, fallbackModel, models } = getConfiguredModels();

  const payload: AppConfigResponse = {
    configured,
    defaultModel,
    fallbackModel,
    models,
    checkedAt: new Date().toISOString(),
    configurationNote: configured
      ? 'Server-side GEMINI_API_KEY is configured. Keys are never sent to the browser.'
      : 'GEMINI_API_KEY is not configured on the server yet. Add it to .env.local locally or Project Settings → Environment Variables on Vercel.',
  };

  return NextResponse.json(payload, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
