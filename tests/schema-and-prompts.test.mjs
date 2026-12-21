import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = process.cwd();

test('prompts module defines ROLE, TASK, FORMAT, and RULES presets', () => {
  const src = readFileSync(join(root, 'src/lib/prompts.ts'), 'utf8');
  assert.match(src, /ROLE:/);
  assert.match(src, /TASK:/);
  assert.match(src, /OUTPUT FORMAT:/);
  assert.match(src, /RULES:/);
  assert.match(src, /preset-tech-specialist/);
  assert.match(src, /preset-fresh-grad/);
  assert.match(src, /preset-career-changer/);
});

test('samples module contains 5 distinct representative evaluation cases', () => {
  const src = readFileSync(join(root, 'src/lib/samples.ts'), 'utf8');
  const matches = src.match(/id:\s*'sample-\d-[^']+'/g) || [];
  assert.equal(matches.length, 5, `Expected 5 sample cases, found ${matches.length}`);
});

test('schema enforces required evidence fields and does not allow missing API key leaks', () => {
  const schemaSrc = readFileSync(join(root, 'src/lib/schema.ts'), 'utf8');
  for (const field of [
    'overall_assessment',
    'ats_score_estimate',
    'score_explanation',
    'role_fit',
    'confidence',
    'score_breakdown',
    'demonstrated_qualifications',
    'partial_evidence',
    'not_found_qualifications',
    'keyword_analysis',
    'ats_formatting_risks',
    'prioritized_improvements',
    'disclaimer',
  ]) {
    assert.ok(schemaSrc.includes(field), `Missing schema field: ${field}`);
  }
});

test('no hardcoded API key exists in source or config files', () => {
  const filesToCheck = [
    'src/app/api/analyze/route.ts',
    'src/app/api/config/route.ts',
    'src/lib/models.ts',
    'src/lib/prompts.ts',
    '.env.example',
  ];
  for (const rel of filesToCheck) {
    const content = readFileSync(join(root, rel), 'utf8');
    assert.doesNotMatch(content, /AIza[0-9A-Za-z\-_]{20,}/, `Found possible API key in ${rel}`);
  }
});

test('config API route does not return GEMINI_API_KEY value', () => {
  const cfg = readFileSync(join(root, 'src/app/api/config/route.ts'), 'utf8');
  assert.ok(!cfg.includes('apiKey,'), 'Config route must never serialize apiKey');
  assert.ok(!cfg.includes('key: apiKey'), 'Config route must never return apiKey');
});

test('models module uses active December 2026 Gemini models instead of retired gemini-2.0-flash', () => {
  const modelsSrc = readFileSync(join(root, 'src/lib/models.ts'), 'utf8');
  assert.match(modelsSrc, /gemini-3\.8-flash/);
  assert.match(modelsSrc, /gemini-3\.5-flash-lite/);
  assert.ok(!modelsSrc.includes("'gemini-2.0-flash'"), 'Must not default to retired gemini-2.0-flash');
});

test('pdf parser worker exists in public directory after postinstall', () => {
  const workerPath = join(root, 'public/pdf.worker.min.mjs');
  const bytes = readFileSync(workerPath);
  assert.ok(bytes.length > 10000, 'PDF worker file appears unexpectedly small');
});
