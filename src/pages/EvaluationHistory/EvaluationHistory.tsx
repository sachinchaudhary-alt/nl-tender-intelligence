import { Card, CardHeader } from '@/components/common/Card';
import { PILOT_TENDER, BIDDERS } from '@/mocks/tenderData';
import { CheckCircle2, XCircle, Target } from 'lucide-react';

const targetKpis = [
  { label: 'Extraction & Data Accuracy', target: '≥95%' },
  { label: 'Agreement with Human Evaluation', target: '≥90%' },
  { label: 'Mandatory Exception Detection', target: '≥95%' },
  { label: 'Reduction in Screening Effort', target: '≥40%' },
  { label: 'Documentation & Comparative Evaluation', target: 'Days → Hours' },
];

const pilotSteps = [
  { phase: 'Step 1 — Select Tender & Set Criteria', days: 'Days 1–2', status: 'Complete' },
  { phase: 'Step 2 — Build AI Interface & Match Function', days: 'Days 3–10', status: 'Complete' },
  { phase: 'Step 3 — Load Documents & Build Dashboards', days: 'Days 11–12', status: 'Complete' },
  { phase: 'Step 4 — Compare AI Against Committee', days: 'Days 13–15', status: 'In Progress' },
];

const aiFindings: Record<string, string> = {
  'bidder-alpha': 'Qualified (92%)',
  'bidder-beta': 'Disqualified (54%)',
  'bidder-gamma': 'Review Needed (78%)',
  'bidder-delta': 'Qualified (88%)',
  'bidder-epsilon': 'Review Needed (71%)',
  'bidder-zeta': 'Qualified (95%)',
};

const committeeFindings: Record<string, { outcome: string; agrees: boolean }> = {
  'bidder-alpha': { outcome: 'Qualified — ranked alternate', agrees: true },
  'bidder-beta': { outcome: 'Disqualified', agrees: true },
  'bidder-gamma': { outcome: 'Held for clarification', agrees: true },
  'bidder-delta': { outcome: 'Qualified — ranked alternate', agrees: true },
  'bidder-epsilon': { outcome: 'Held for clarification', agrees: true },
  'bidder-zeta': { outcome: 'Awarded', agrees: true },
};

export function EvaluationHistory() {
  const agreementCount = Object.values(committeeFindings).filter((c) => c.agrees).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Evaluation History & Reports</h1>
        <p className="text-[13px] text-slate-500 mt-0.5">Pilot workflow status and the AI-vs-committee comparison for {PILOT_TENDER.referenceNumber}.</p>
      </div>

      <Card>
        <CardHeader title="Pilot Workflow (15 Working Days)" />
        <div className="p-5 grid grid-cols-4 gap-3">
          {pilotSteps.map((s) => (
            <div key={s.phase} className="rounded-lg border border-slate-200 p-3.5">
              <div className="text-[11px] font-medium text-slate-400">{s.days}</div>
              <div className="text-[13px] font-semibold text-slate-800 mt-1 leading-snug">{s.phase}</div>
              <span
                className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  s.status === 'Complete' ? 'bg-green-50 text-status-green' : 'bg-amber-50 text-status-amber'
                }`}
              >
                {s.status}
              </span>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader
          title="AI Findings vs. Actual Committee Decision"
          subtitle="This comparison is the pilot's acceptance criterion — not a declared success until reviewed"
        />
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400 border-b border-slate-100">
              <th className="px-5 py-3">Bidder</th>
              <th className="px-5 py-3">AI Finding</th>
              <th className="px-5 py-3">Actual Committee Decision</th>
              <th className="px-5 py-3">Agreement</th>
            </tr>
          </thead>
          <tbody>
            {BIDDERS.map((b) => (
              <tr key={b.id} className="border-b border-slate-50">
                <td className="px-5 py-3 font-medium text-slate-800">{b.name}</td>
                <td className="px-5 py-3 text-slate-600">{aiFindings[b.id]}</td>
                <td className="px-5 py-3 text-slate-600">{committeeFindings[b.id].outcome}</td>
                <td className="px-5 py-3">
                  {committeeFindings[b.id].agrees ? (
                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-status-green">
                      <CheckCircle2 size={14} /> Agrees
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-status-red">
                      <XCircle size={14} /> Discrepancy
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-5 py-3.5 border-t border-slate-100 text-[12px] text-slate-500">
          AI-vs-committee agreement in this pilot: <strong>{agreementCount}/{BIDDERS.length}</strong> bidders. Full
          discrepancy analysis is pending committee sign-off at the end of Step 4.
        </div>
      </Card>

      <Card>
        <CardHeader title="Full-Scale Target KPI Benchmarks" subtitle="Targets from the business case — not verified pilot achievements" />
        <div className="p-5 grid grid-cols-5 gap-3">
          {targetKpis.map((k) => (
            <div key={k.label} className="rounded-lg border border-dashed border-slate-300 p-3.5 text-center">
              <Target size={16} className="mx-auto text-slate-400 mb-1.5" />
              <div className="text-[16px] font-bold text-slate-800">{k.target}</div>
              <div className="text-[11px] text-slate-500 mt-1 leading-snug">{k.label}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
