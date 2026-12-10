import { Card, CardHeader, RoadmapBadge } from '@/components/common/Card';
import { Lock } from 'lucide-react';

export function Settings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Settings</h1>
        <p className="text-[13px] text-slate-500 mt-0.5">Platform configuration and integration readiness.</p>
      </div>

      <Card>
        <CardHeader title="AI Engine Configuration" />
        <div className="p-5 grid grid-cols-2 gap-4 text-[13px]">
          <SettingRow label="Document Intelligence" value="LLM-based extraction — demo mode" />
          <SettingRow label="Retrieval (RAG)" value="Evidence retrieval over indexed tender/bidder documents — demo mode" />
          <SettingRow label="Deterministic Rule Engine" value="Active for numeric / date / threshold checks" />
          <SettingRow label="Human Decision Layer" value="Enabled — all awards require committee approval" />
        </div>
      </Card>

      <Card>
        <CardHeader title="Integration Readiness" subtitle="Future rollout connections — not active in this pilot" action={<RoadmapBadge />} />
        <div className="p-5 space-y-3">
          {[
            'NPCL Website Integration — automated tender & addendum ingestion',
            'SAP-SRM Integration — technical and commercial proposal ingestion',
            'Tender Creation Support — drafted from previous NPCL tenders',
          ].map((item) => (
            <div key={item} className="flex items-center gap-3 rounded-lg border border-slate-200 px-3.5 py-3 text-[13px] text-slate-600">
              <Lock size={14} className="text-slate-400" />
              {item}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 px-3.5 py-3">
      <div className="text-[11px] font-medium text-slate-400 uppercase">{label}</div>
      <div className="mt-1 text-slate-800">{value}</div>
    </div>
  );
}
