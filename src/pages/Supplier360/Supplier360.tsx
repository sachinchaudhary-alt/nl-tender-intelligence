import { useNavigate } from 'react-router-dom';
import { Lock, ChevronRight, FileClock, ShieldAlert, Package, TriangleAlert } from 'lucide-react';
import { Card, CardHeader } from '@/components/common/Card';
import { PQRStatusBadge } from '@/components/common/StatusBadge';
import { BIDDERS } from '@/mocks/tenderData';
import { useAppState } from '@/hooks/useAppState';
import clsx from 'clsx';

const historyIcon = {
  'Purchase Order': Package,
  Delivery: Package,
  'Liquidated Damages': ShieldAlert,
  'Quality Issue': TriangleAlert,
  'SLA Breach': TriangleAlert,
  Dispute: TriangleAlert,
} as const;

export function Supplier360() {
  const navigate = useNavigate();
  const { selectedBidderId, setSelectedBidderId, setSelectedCategory } = useAppState();
  const bidder = BIDDERS.find((b) => b.id === selectedBidderId) ?? BIDDERS[0];

  function openEvidence(category: string) {
    setSelectedCategory(category);
    navigate('/evaluation/evidence-mapping');
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Supplier 360°</h1>
          <p className="text-[13px] text-slate-500 mt-0.5">Consolidated supplier profile and category-level evaluation.</p>
        </div>
        <select
          value={bidder.id}
          onChange={(e) => setSelectedBidderId(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-700 outline-none focus:border-primary"
        >
          {BIDDERS.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <Card>
        <div className="p-5 flex items-center justify-between">
          <div>
            <div className="text-lg font-bold text-slate-900">{bidder.name}</div>
            <div className="mt-1.5 flex items-center gap-3 text-[13px] text-slate-500">
              <PQRStatusBadge status={bidder.pqrStatus} />
              <span>·</span>
              <span>{bidder.pastPerformanceFlag}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-medium text-slate-400 uppercase">Overall Compliance</div>
            <div className="text-3xl font-bold text-primary">{bidder.overallCompliance}%</div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-[1fr_320px] gap-5">
        <Card>
          <CardHeader title="Category-Level Evaluation" subtitle="Click a category to view its evidence mapping" />
          <div className="p-5 space-y-3">
            {bidder.categoryScores.map((c) => (
              <button
                key={c.category}
                onClick={() => !c.locked && openEvidence(c.category)}
                disabled={c.locked}
                className={clsx(
                  'w-full flex items-center gap-4 rounded-lg border border-slate-100 px-4 py-3 text-left transition-colors',
                  c.locked ? 'cursor-not-allowed bg-slate-50' : 'hover:border-primary/40 hover:bg-blue-50/40',
                )}
              >
                <div className="w-56 shrink-0 text-[13px] font-medium text-slate-800">{c.category}</div>
                {c.locked ? (
                  <div className="flex flex-1 items-center gap-2 text-[12px] font-medium text-slate-400">
                    <Lock size={13} /> {c.lockedReason}
                  </div>
                ) : (
                  <>
                    <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={clsx(
                          'h-full rounded-full',
                          (c.score ?? 0) >= 85 ? 'bg-status-green' : (c.score ?? 0) >= 65 ? 'bg-status-amber' : 'bg-status-red',
                        )}
                        style={{ width: `${c.score}%` }}
                      />
                    </div>
                    <div className="w-24 shrink-0 text-right text-[12px] text-slate-500">
                      {c.verified}/{c.total} verified
                    </div>
                    <div className="w-12 shrink-0 text-right text-[13px] font-bold text-slate-800">{c.score}%</div>
                    <ChevronRight size={15} className="shrink-0 text-slate-400" />
                  </>
                )}
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Historical Performance" />
          <div className="p-4 space-y-3">
            {bidder.performanceHistory.length === 0 ? (
              <div className="flex items-center gap-2 text-[12px] text-slate-400 px-1 py-2">
                <FileClock size={14} /> No historical records available.
              </div>
            ) : (
              bidder.performanceHistory.map((p, i) => {
                const Icon = historyIcon[p.type];
                return (
                  <div key={i} className="flex gap-3 rounded-lg border border-slate-100 px-3 py-2.5">
                    <Icon
                      size={15}
                      className={clsx(
                        'mt-0.5 shrink-0',
                        p.severity === 'Major'
                          ? 'text-status-red'
                          : p.severity === 'Minor'
                            ? 'text-status-amber'
                            : 'text-slate-400',
                      )}
                    />
                    <div>
                      <div className="text-[12px] font-medium text-slate-700 leading-snug">{p.description}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {p.type} · {p.date}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
