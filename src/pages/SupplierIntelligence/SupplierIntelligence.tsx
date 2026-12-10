import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { Card, CardHeader, RoadmapBadge } from '@/components/common/Card';
import { PQRStatusBadge, ComplianceBar } from '@/components/common/StatusBadge';
import { BIDDERS } from '@/mocks/tenderData';
import { useAppState } from '@/hooks/useAppState';

export function SupplierIntelligence() {
  const navigate = useNavigate();
  const { setSelectedBidderId } = useAppState();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Supplier Intelligence</h1>
        <p className="text-[13px] text-slate-500 mt-0.5">
          Consolidated supplier records available to this evaluation. Predictive risk scoring is a future-phase capability.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {BIDDERS.map((b) => (
          <Card key={b.id} className="p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="font-semibold text-[13px] text-slate-900 pr-2">{b.name}</div>
              <PQRStatusBadge status={b.pqrStatus} />
            </div>
            <ComplianceBar value={b.overallCompliance} />
            <div className="mt-2 text-[12px] text-slate-500">{b.pastPerformanceFlag}</div>
            <div className="mt-1.5 text-[11px] text-slate-400">{b.performanceHistory.length} historical record(s)</div>
            <button
              onClick={() => {
                setSelectedBidderId(b.id);
                navigate('/evaluation/supplier-360');
              }}
              className="mt-3 w-full rounded-lg border border-primary/30 bg-primary/5 px-3 py-1.5 text-[12px] font-semibold text-primary hover:bg-primary/10"
            >
              Open Supplier 360°
            </button>
          </Card>
        ))}
      </div>

      <Card className="opacity-80">
        <CardHeader
          title="Predictive Supplier Risk Scoring"
          subtitle="Future phase — not an active pilot feature"
          action={<RoadmapBadge phase="Future Phase" />}
        />
        <div className="p-5 flex items-center gap-3 text-[13px] text-slate-500">
          <Lock size={16} />
          ML-based delay and failure prediction, and additional value-addition analytics, will be introduced after the
          pilot concludes and is evaluated against committee outcomes.
        </div>
      </Card>
    </div>
  );
}
