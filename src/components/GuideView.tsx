'use client';

import { useEffect, useState } from 'react';
import { Check, CheckCircle2, Clock, Copy, ExternalLink, KeyRound } from 'lucide-react';
import type { AppConfigResponse, NavTab, PromptVersion } from '@/lib/types';

interface GuideViewProps {
  config: AppConfigResponse | null;
  activePrompt: PromptVersion;
  onGoTab: (tab: NavTab) => void;
}

const REPO_URL = 'https://github.com/Balasridhar143/AI-CAREER-COPILOT-2';

export default function GuideView({
  config,
  activePrompt,
  onGoTab,
}: GuideViewProps) {
  const [origin, setOrigin] = useState('<your-vercel-url>.vercel.app');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
  }, []);

  const copyText = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const submissionNotes = `GitHub Repo: ${REPO_URL}
Prompt Style: ${activePrompt.style}
Description: SkillProof — an evidence-first AI Career Copilot built with Next.js, TypeScript, and Google Gemini (${config?.defaultModel || 'gemini-3.8-flash'}) featuring verbatim quote matching, ATS-risk separation, client-side PDF parsing, Prompt Studio versioning, local History, multi-model selection, and a 5-resume evaluation kit.`;

  const aiUsageLine =
    'Used AI coding assistance to architect the evidence-first Next.js app, refine the ROLE+TASK+FORMAT+RULES prompt framework, and structure validation tests.';

  const checklist = [
    {
      step: '1',
      title: 'Gemini API integration & secret security',
      status: config?.configured ? 'Ready' : 'Needs key',
      done: Boolean(config?.configured),
      detail:
        'Uses official @google/genai SDK inside server-side /api/analyze route. Reads GEMINI_API_KEY strictly on the server — never exposed to browser or committed to git.',
    },
    {
      step: '2',
      title: 'Complete resume analysis workflow',
      status: 'Implemented',
      done: true,
      detail:
        'Resume & JD text inputs, PDF upload, Analyze action, loading/empty/validation/error/rate-limit/retry states, and full dossier output.',
    },
    {
      step: '3',
      title: 'System prompt engineering (ROLE + TASK + FORMAT + RULES)',
      status: 'Implemented',
      done: true,
      detail:
        'Structured 4-section prompt architecture editable live inside Prompt Studio, with 4 role presets and strict zero-hallucination guardrails.',
    },
    {
      step: '4',
      title: 'Strong, specific structured JSON output',
      status: 'Implemented',
      done: true,
      detail:
        'Gemini responseSchema + server Zod validation enforcing ATS-style estimate, fit rationale, verbatim quote evidence, missing keywords, ATS formatting risks, and grounded rewrites.',
    },
    {
      step: '5',
      title: 'Evaluation with 5 resumes',
      status: '5/5 tested',
      done: true,
      detail:
        'Live evaluation results across 5 representative resumes (23/23 verbatim quotes verified, 0 keyword leaks) are documented in docs/evaluation-log.md on GitHub.',
    },
    {
      step: '6',
      title: 'Prompt iteration workflow',
      status: 'Implemented',
      done: true,
      detail:
        'Edit any section in Prompt Studio, save named local versions, re-run analyses, and compare which prompt version produced each history record.',
    },
    {
      step: '7',
      title: 'Advanced bonus features',
      status: 'Implemented',
      done: true,
      detail:
        'Client-side PDF parsing (pdfjs-dist), Prompt Studio versioning, Multi-model selector with transparent fallback, local History, EN/HI output toggle, and MD/JSON/Print-PDF export.',
    },
    {
      step: '8–9',
      title: 'GitHub & Vercel deployment',
      status: 'Verify live URL',
      done: origin.includes('vercel.app'),
      detail:
        'Repository configured for AI-CAREER-COPILOT-2 with .env.example and .gitignore. Set GEMINI_API_KEY in Vercel Settings → Environment Variables and verify in incognito.',
    },
    {
      step: '10',
      title: 'Submission & Showcase Wall prep',
      status: 'Manual submit',
      done: false,
      detail:
        'Submit the verified Vercel URL + GitHub repo URL + prompt style + 1-line AI usage on your dashboard yourself. Do not forget to test in incognito first.',
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="pb-5 border-b border-[var(--rule)]">
        <p className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-[var(--accent)] mb-1.5">
          Setup, Checklist &amp; Submission
        </p>
        <h1 className="font-serif text-[32px] leading-[1.15] font-medium text-[var(--ink-primary)]">
          Project Guide &amp; Delivery Reference
        </h1>
        <p className="mt-2 text-[14px] text-[var(--ink-secondary)] max-w-2xl">
          Everything required to configure your Gemini API key securely, iterate on prompts, run
          your five-resume evaluation, and prepare your final submission.
        </p>
      </section>

      {/* Safe Credential Setup */}
      <section className="rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
          <h2 className="font-serif text-[22px] font-medium text-[var(--ink-primary)]">
            Safe Gemini API Configuration
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[13.5px]">
          <div className="rounded-md border border-[var(--rule)] bg-[var(--bg-paper)] p-4 space-y-2">
            <h3 className="font-semibold text-[var(--ink-primary)]">Local Development</h3>
            <ol className="list-decimal list-inside space-y-1.5 text-[var(--ink-secondary)]">
              <li>
                Create a free key at{' '}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--accent)] underline inline-flex items-center gap-0.5"
                >
                  Google AI Studio <ExternalLink className="w-3 h-3" />
                </a>
                .
              </li>
              <li>
                Copy <code className="font-mono text-[12px]">.env.example</code> to{' '}
                <code className="font-mono text-[12px]">.env.local</code> (already gitignored).
              </li>
              <li>
                Set <code className="font-mono text-[12px]">GEMINI_API_KEY=your_key_here</code> and
                restart <code className="font-mono text-[12px]">npm run dev</code>.
              </li>
            </ol>
          </div>

          <div className="rounded-md border border-[var(--rule)] bg-[var(--bg-paper)] p-4 space-y-2">
            <h3 className="font-semibold text-[var(--ink-primary)]">Vercel Production</h3>
            <ol className="list-decimal list-inside space-y-1.5 text-[var(--ink-secondary)]">
              <li>Open your Vercel project → Settings → Environment Variables.</li>
              <li>
                Add <code className="font-mono text-[12px]">GEMINI_API_KEY</code> for Production
                (and Preview if desired).
              </li>
              <li>
                Optional overrides: <code className="font-mono text-[12px]">GEMINI_MODEL</code>{' '}
                (default <code className="font-mono text-[12px]">{config?.defaultModel || 'gemini-3.8-flash'}</code>),{' '}
                <code className="font-mono text-[12px]">GEMINI_FAST_MODEL</code>.
              </li>
              <li>Redeploy so the serverless function picks up the new variable.</li>
            </ol>
          </div>
        </div>
      </section>

      {/* Checklist Mapper */}
      <section className="rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--rule)] bg-[var(--bg-inset)]/45">
          <h2 className="font-serif text-[22px] font-medium text-[var(--ink-primary)]">
            Project Brief Checklist Mapping
          </h2>
        </div>
        <div className="divide-y divide-[var(--rule)]">
          {checklist.map((item) => (
            <div
              key={item.step}
              className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                {item.done ? (
                  <CheckCircle2
                    className="w-4 h-4 text-[var(--good-ink)] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <Clock
                    className="w-4 h-4 text-[var(--warn-ink)] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <div>
                  <div className="text-[14px] font-semibold text-[var(--ink-primary)]">
                    <span className="font-mono text-[11.5px] text-[var(--ink-muted)] mr-1.5">
                      Step {item.step}
                    </span>
                    {item.title}
                  </div>
                  <p className="text-[12.5px] text-[var(--ink-secondary)] mt-0.5">{item.detail}</p>
                </div>
              </div>
              <span
                className={`shrink-0 self-start sm:self-center font-mono text-[10.5px] px-2 py-0.5 rounded-full border ${
                  item.done
                    ? 'bg-[var(--good-bg)] text-[var(--good-ink)] border-[var(--good-border)]'
                    : 'bg-[var(--warn-bg)] text-[var(--warn-ink)] border-[var(--warn-border)]'
                }`}
              >
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Prompt Iteration Workflow */}
      <section className="rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] p-5 space-y-3">
        <h2 className="font-serif text-[22px] font-medium text-[var(--ink-primary)]">
          How to Run the Prompt Iteration Loop
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-[13px]">
          {[
            ['1. Baseline', 'Run 5 representative resumes against job descriptions using v1.0 Evidence-First General.'],
            ['2. Diagnose', 'Inspect inaccurate scores, false missing keywords, or generic edits in docs/evaluation-log.md.'],
            ['3. Refine', 'Update RULES or TASK in Prompt Studio and save as a new named version (e.g., v1.1).'],
            ['4. Retest', 'Re-run the weakest case(s), compare in History, and record improvements in GitHub.'],
          ].map(([head, body]) => (
            <div key={head} className="rounded-md border border-[var(--rule)] bg-[var(--bg-paper)] p-3.5">
              <div className="font-semibold text-[var(--ink-primary)]">{head}</div>
              <p className="mt-1 text-[12.5px] text-[var(--ink-secondary)] leading-snug">{body}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <a
            href={`${REPO_URL}/blob/main/docs/evaluation-log.md`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-[var(--rule-strong)] bg-white text-[12.5px] font-medium hover:bg-[var(--bg-inset)]"
          >
            View 5-Resume Eval Log
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => onGoTab('prompts')}
            className="px-3 py-1.5 rounded-md border border-[var(--rule-strong)] bg-white text-[12.5px] font-medium hover:bg-[var(--bg-inset)]"
          >
            Open Prompt Studio
          </button>
        </div>
      </section>

      {/* Submission Ready Copy Box */}
      <section className="rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div>
          <h2 className="font-serif text-[22px] font-medium text-[var(--ink-primary)]">
            Submission Template (For Your Dashboard)
          </h2>
          <p className="text-[13px] text-[var(--ink-secondary)] mt-1">
            SkillProof never submits to third-party portals on your behalf. Verify your live Vercel
            URL in an incognito window with a real resume before submitting.
          </p>
        </div>

        <div className="space-y-3 text-[13px]">
          <div className="rounded-md border border-[var(--rule)] bg-[var(--bg-paper)] p-3.5">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="font-mono text-[10.5px] uppercase text-[var(--ink-muted)]">
                Main Link Box (Vercel URL)
              </span>
              <button
                type="button"
                onClick={() => void copyText('url', origin)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent)]"
              >
                {copiedId === 'url' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copiedId === 'url' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <code className="font-mono text-[12.5px] text-[var(--ink-primary)] break-all">
              {origin}
            </code>
          </div>

          <div className="rounded-md border border-[var(--rule)] bg-[var(--bg-paper)] p-3.5">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="font-mono text-[10.5px] uppercase text-[var(--ink-muted)]">
                Notes Box (GitHub Repo + Prompt Style + 1-Line Description)
              </span>
              <button
                type="button"
                onClick={() => void copyText('notes', submissionNotes)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent)]"
              >
                {copiedId === 'notes' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copiedId === 'notes' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="font-mono text-[12px] text-[var(--ink-primary)] whitespace-pre-wrap leading-relaxed">
              {submissionNotes}
            </pre>
          </div>

          <div className="rounded-md border border-[var(--rule)] bg-[var(--bg-paper)] p-3.5">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="font-mono text-[10.5px] uppercase text-[var(--ink-muted)]">
                AI Usage Box (One Line)
              </span>
              <button
                type="button"
                onClick={() => void copyText('ai', aiUsageLine)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent)]"
              >
                {copiedId === 'ai' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copiedId === 'ai' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="text-[12.5px] text-[var(--ink-primary)]">{aiUsageLine}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
