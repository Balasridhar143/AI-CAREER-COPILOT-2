'use client';

import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  History as HistoryIcon,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { FitTier, HistoryRecord } from '@/lib/types';

interface HistoryViewProps {
  records: HistoryRecord[];
  onOpen: (record: HistoryRecord) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onGoAnalyze: () => void;
}

const FIT_BADGE: Record<FitTier, string> = {
  strong_fit: 'bg-[var(--good-bg)] text-[var(--good-ink)] border-[var(--good-border)]',
  good_fit: 'bg-[var(--accent-soft)] text-[var(--accent)] border-[#B7D7D2]',
  partial_fit: 'bg-[var(--warn-bg)] text-[var(--warn-ink)] border-[var(--warn-border)]',
  weak_fit: 'bg-[var(--miss-bg)] text-[var(--miss-ink)] border-[var(--miss-border)]',
  insufficient_evidence: 'bg-[var(--bg-inset)] text-[var(--ink-secondary)] border-[var(--rule)]',
};

export default function HistoryView({
  records,
  onOpen,
  onDelete,
  onClearAll,
  onGoAnalyze,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.roleTitle.toLowerCase().includes(q) ||
        r.meta.promptVersionName.toLowerCase().includes(q) ||
        r.meta.model.toLowerCase().includes(q) ||
        r.resumePreview.toLowerCase().includes(q)
    );
  }, [query, records]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[var(--rule)]">
        <div>
          <p className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-[var(--accent)] mb-1.5">
            Saved Analyses
          </p>
          <h1 className="font-serif text-[32px] leading-[1.15] font-medium text-[var(--ink-primary)]">
            Analysis History
          </h1>
          <p className="mt-1.5 text-[14px] text-[var(--ink-secondary)]">
            Reopen any previous evaluation dossier with the exact resume, job description, model,
            and prompt version that generated it.
          </p>
        </div>

        {records.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            {confirmClear ? (
              <>
                <span className="text-[12.5px] text-[var(--miss-ink)]">Delete all records?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="px-2.5 py-1.5 rounded bg-[var(--miss-ink)] text-white text-[12.5px] font-medium"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1.5 rounded border border-[var(--rule-strong)] bg-white text-[12.5px]"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--rule-strong)] bg-[var(--bg-surface)] text-[12.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--miss-ink)] hover:border-[var(--miss-border)]"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Clear history
              </button>
            )}
          </div>
        )}
      </section>

      <div className="rounded-md border border-[var(--rule)] bg-[var(--bg-inset)]/70 px-4 py-2.5 flex items-center gap-2.5 text-[12.5px] text-[var(--ink-secondary)]">
        <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
        <span>
          <strong>Privacy notice:</strong> History is saved strictly inside this browser&apos;s{' '}
          <code className="font-mono text-[11.5px]">localStorage</code> (up to 40 most recent
          analyses). Nothing is stored in a server database. Clearing site data removes all records.
        </span>
      </div>

      {records.length > 0 && (
        <div className="relative max-w-md">
          <Search
            className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by role, model, prompt version…"
            aria-label="Filter saved analyses"
            className="w-full h-9 pl-9 pr-3 rounded-md border border-[var(--rule-strong)] bg-[var(--bg-surface)] text-[13px] text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      )}

      {records.length === 0 ? (
        <section className="rounded-lg border border-dashed border-[var(--rule-strong)] bg-[var(--bg-surface)] px-6 py-14 text-center">
          <HistoryIcon className="w-7 h-7 text-[var(--ink-muted)] mx-auto mb-3" aria-hidden="true" />
          <h2 className="font-serif text-[22px] font-medium text-[var(--ink-primary)]">
            No saved analyses yet
          </h2>
          <p className="mt-1.5 text-[13.5px] text-[var(--ink-secondary)] max-w-md mx-auto">
            Run a resume-to-job evaluation from the Analyze workbench and it will appear here with
            its score estimate, timestamp, model ID, and prompt version.
          </p>
          <button
            type="button"
            onClick={onGoAnalyze}
            className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[var(--accent)] text-white text-[13.5px] font-semibold hover:bg-[var(--accent-hover)]"
          >
            Go to Analyze
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </section>
      ) : filtered.length === 0 ? (
        <p className="text-[13.5px] text-[var(--ink-muted)] py-8 text-center">
          No history records match &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <div className="rounded-lg border border-[var(--rule)] bg-[var(--bg-surface)] divide-y divide-[var(--rule)] overflow-hidden">
          {filtered.map((record) => {
            const fitStyle =
              FIT_BADGE[record.analysis.role_fit] ?? FIT_BADGE.partial_fit;
            return (
              <div
                key={record.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--bg-paper)] transition-colors"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-14 shrink-0 text-center rounded-md border border-[var(--rule)] bg-[var(--bg-paper)] py-2">
                    <div className="font-serif text-[24px] leading-none font-medium text-[var(--ink-primary)]">
                      {record.analysis.ats_score_estimate}
                    </div>
                    <div className="font-mono text-[9.5px] text-[var(--ink-muted)] mt-0.5">
                      / 100
                    </div>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[15px] font-semibold text-[var(--ink-primary)] truncate">
                        {record.roleTitle}
                      </h3>
                      <span
                        className={`font-mono text-[10px] uppercase px-2 py-0.5 rounded-full border ${fitStyle}`}
                      >
                        {record.analysis.role_fit.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[var(--ink-secondary)] line-clamp-1">
                      {record.resumePreview}…
                    </p>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[11px] text-[var(--ink-muted)]">
                      <span>{new Date(record.createdAt).toLocaleString()}</span>
                      <span>·</span>
                      <span>{record.meta.model}</span>
                      <span>·</span>
                      <span>{record.meta.promptVersionName}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpen(record)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-[var(--rule-strong)] bg-white text-[12.5px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
                  >
                    Reopen
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(record.id)}
                    aria-label={`Delete history item ${record.roleTitle}`}
                    className="p-1.5 rounded-md border border-[var(--rule)] text-[var(--ink-muted)] hover:text-[var(--miss-ink)] hover:border-[var(--miss-border)] hover:bg-[var(--miss-bg)]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
