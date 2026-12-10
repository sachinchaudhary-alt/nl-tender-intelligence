import { useMemo, useState } from 'react';
import { FileText, ExternalLink, ThumbsUp, ThumbsDown, MessageCircleQuestion, FlagTriangleRight } from 'lucide-react';
import { Card, CardHeader } from '@/components/common/Card';
import { OutcomeBadge, CertaintyTag } from '@/components/common/StatusBadge';
import { BIDDERS, EVIDENCE, getEvidenceForBidder } from '@/mocks/tenderData';
import { useAppState } from '@/hooks/useAppState';
import type { HumanReview } from '@/types/domain';
import clsx from 'clsx';

export function EvidenceMapping() {
  const { selectedBidderId, setSelectedBidderId, selectedCategory, setSelectedCategory } = useAppState();
  const bidder = BIDDERS.find((b) => b.id === selectedBidderId) ?? BIDDERS[0];
  const [reviewOverrides, setReviewOverrides] = useState<Record<string, HumanReview>>({});

  const rows = useMemo(() => {
    let r = getEvidenceForBidder(bidder.id);
    if (selectedCategory) r = r.filter((e) => e.category === selectedCategory);
    return r;
  }, [bidder.id, selectedCategory]);

  const [activeId, setActiveId] = useState<string | null>(rows[0]?.id ?? null);
  const active = EVIDENCE.find((e) => e.id === activeId) ?? rows[0];
  const activeReview = active ? reviewOverrides[active.id] : undefined;

  function recordReview(action: HumanReview['action']) {
    if (!active) return;
    setReviewOverrides((prev) => ({
      ...prev,
      [active.id]: {
        action,
        reviewer: 'S. Mehta — Tender Evaluator',
        comment: '',
        at: new Date().toLocaleString(),
        finalOutcome: action === 'Confirmed' ? active.aiOutcome : prev[active.id]?.finalOutcome,
      },
    }));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Evidence Mapping</h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Every AI outcome is traceable to its source document, page and reasoning.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={bidder.id}
            onChange={(e) => {
              setSelectedBidderId(e.target.value);
              setActiveId(null);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-700 outline-none focus:border-primary"
          >
            {BIDDERS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          {selectedCategory && (
            <button
              onClick={() => setSelectedCategory(null)}
              className="rounded-full bg-primary/10 text-primary px-3 py-1.5 text-[12px] font-semibold hover:bg-primary/15"
            >
              {selectedCategory} ✕
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-[1.1fr_1fr] gap-5">
        <Card className="overflow-hidden">
          <CardHeader title="Evidence Mapping Table" subtitle={`${rows.length} requirement(s) for ${bidder.name}`} />
          <div className="max-h-[560px] overflow-y-auto divide-y divide-slate-100">
            {rows.length === 0 && (
              <div className="px-5 py-10 text-center text-[13px] text-slate-400">
                No evidence records indexed for this bidder/category in the pilot dataset.
              </div>
            )}
            {rows.map((e) => (
              <button
                key={e.id}
                onClick={() => setActiveId(e.id)}
                className={clsx(
                  'w-full text-left px-5 py-3.5 transition-colors',
                  activeId === e.id ? 'bg-blue-50/60' : 'hover:bg-slate-50',
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[12px] font-semibold text-slate-800 line-clamp-1">{e.requirementText}</span>
                  <OutcomeBadge outcome={e.aiOutcome} />
                </div>
                <div className="mt-1 text-[12px] text-slate-500 line-clamp-1">{e.evidenceSubmitted}</div>
                <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                  <FileText size={11} /> {e.sourceDocument}, {e.sourcePage}
                  <span>·</span>
                  Certainty: <CertaintyTag certainty={e.certainty} />
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card className="sticky top-0 self-start">
          {active ? (
            <>
              <CardHeader title="Evidence Detail" subtitle={active.category} />
              <div className="p-5 space-y-4">
                <DetailBlock label="Tender Requirement" value={active.requirementText} />
                <DetailBlock label="Evidence Submitted" value={active.evidenceSubmitted} />
                <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                  <div className="flex items-center gap-2 text-[12px] font-medium text-slate-700">
                    <FileText size={14} className="text-slate-400" />
                    {active.sourceDocument}, {active.sourcePage}
                  </div>
                  <button className="flex items-center gap-1 text-[12px] font-semibold text-primary hover:underline">
                    Open document <ExternalLink size={12} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-slate-200 px-3.5 py-2.5">
                    <div className="text-[11px] font-medium text-slate-400 uppercase mb-1">AI Outcome</div>
                    <OutcomeBadge outcome={active.aiOutcome} />
                  </div>
                  <div className="rounded-lg border border-slate-200 px-3.5 py-2.5">
                    <div className="text-[11px] font-medium text-slate-400 uppercase mb-1">Certainty</div>
                    <CertaintyTag certainty={active.certainty} />
                  </div>
                </div>

                <DetailBlock label="AI Reasoning" value={active.aiReasoning} />

                <div className="border-t border-slate-100 pt-4">
                  <div className="text-[12px] font-semibold text-slate-700 mb-2">Human Review</div>
                  {activeReview ? (
                    <div className="rounded-lg border border-primary/20 bg-primary/5 px-3.5 py-3 text-[12px]">
                      <div className="font-semibold text-primary">{activeReview.action}</div>
                      <div className="text-slate-500 mt-0.5">
                        {activeReview.reviewer} · {activeReview.at}
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <ReviewBtn icon={ThumbsUp} label="Confirm" onClick={() => recordReview('Confirmed')} tone="green" />
                      <ReviewBtn icon={ThumbsDown} label="Reject" onClick={() => recordReview('Rejected')} tone="red" />
                      <ReviewBtn
                        icon={MessageCircleQuestion}
                        label="Clarify"
                        onClick={() => recordReview('Clarification Requested')}
                        tone="blue"
                      />
                      <ReviewBtn
                        icon={FlagTriangleRight}
                        label="Flag"
                        onClick={() => recordReview('Flagged Insufficient')}
                        tone="amber"
                      />
                    </div>
                  )}
                  <p className="mt-2 text-[11px] text-slate-400">
                    AI-generated outcomes remain distinct from human-approved outcomes. Every review action is written
                    to the audit log.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="p-10 text-center text-[13px] text-slate-400">Select an evidence record to inspect.</div>
          )}
        </Card>
      </div>
    </div>
  );
}

function DetailBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wide mb-1">{label}</div>
      <div className="text-[13px] text-slate-800 leading-snug">{value}</div>
    </div>
  );
}

function ReviewBtn({
  icon: Icon,
  label,
  onClick,
  tone,
}: {
  icon: typeof ThumbsUp;
  label: string;
  onClick: () => void;
  tone: 'green' | 'red' | 'blue' | 'amber';
}) {
  const toneMap: Record<string, string> = {
    green: 'hover:border-status-green hover:text-status-green',
    red: 'hover:border-status-red hover:text-status-red',
    blue: 'hover:border-primary hover:text-primary',
    amber: 'hover:border-status-amber hover:text-status-amber',
  };
  return (
    <button
      onClick={onClick}
      className={clsx(
        'flex flex-1 flex-col items-center gap-1 rounded-lg border border-slate-200 py-2 text-[11px] font-medium text-slate-600 transition-colors',
        toneMap[tone],
      )}
    >
      <Icon size={14} />
      {label}
    </button>
  );
}
