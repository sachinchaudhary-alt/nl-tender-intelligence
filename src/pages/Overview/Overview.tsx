import { useNavigate } from 'react-router-dom';
import {
  FileStack,
  ClipboardCheck,
  Users,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileClock,
  BadgeCheck,
  Upload,
  FolderPlus,
  MessageSquareText,
  LayoutGrid,
} from 'lucide-react';
import { StatTile } from '@/components/common/StatTile';
import { Card, CardHeader } from '@/components/common/Card';
import { PILOT_TENDER, BIDDERS, AUDIT_LOG } from '@/mocks/tenderData';

const qualified = BIDDERS.filter((b) => b.pqrStatus === 'Qualified').length;
const review = BIDDERS.filter((b) => b.pqrStatus === 'Review Needed').length;
const disqualified = BIDDERS.filter((b) => b.pqrStatus === 'Disqualified').length;

const progressStages = [
  { label: 'Tender document processing', value: 100 },
  { label: 'Requirement extraction', value: 100 },
  { label: 'Bidder document processing', value: 100 },
  { label: 'Evidence mapping', value: 94 },
  { label: 'Compliance assessment', value: 100 },
  { label: 'Human review', value: 62 },
];

export function Overview() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Overview</h1>
          <p className="text-[13px] text-slate-500 mt-0.5">Pilot evaluation status for the active tender.</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatTile label="Total Tenders" value={1} icon={FileStack} tone="navy" sublabel="Pilot scope" />
        <StatTile label="Tenders Under Evaluation" value={1} icon={ClipboardCheck} tone="blue" />
        <StatTile label="Bidders Evaluated" value={BIDDERS.length} icon={Users} tone="blue" />
        <StatTile label="Qualified Bidders" value={qualified} icon={CheckCircle2} tone="green" />
        <StatTile label="Review Needed" value={review} icon={AlertTriangle} tone="amber" />
        <StatTile label="Disqualified Bidders" value={disqualified} icon={XCircle} tone="red" />
        <StatTile label="Pending Evidence" value={2} icon={FileClock} tone="violet" sublabel="Flagged for evaluator" />
        <StatTile label="Completed Evaluations" value={`${BIDDERS.length}/${BIDDERS.length}`} icon={BadgeCheck} tone="green" />
      </div>

      <div className="grid grid-cols-3 gap-5">
        <Card className="col-span-2">
          <CardHeader title="Active Tender" subtitle={PILOT_TENDER.referenceNumber} />
          <div className="p-5 grid grid-cols-2 gap-4 text-[13px]">
            <Field label="Tender ID" value={PILOT_TENDER.id} />
            <Field label="Department" value={PILOT_TENDER.department} />
            <Field label="Title" value={PILOT_TENDER.title} full />
            <Field label="Opening Date" value={PILOT_TENDER.openingDate} />
            <Field label="Closing Date" value={PILOT_TENDER.closingDate} />
            <Field label="Status" value={PILOT_TENDER.status} />
            <Field label="Number of Bidders" value={String(PILOT_TENDER.bidderCount)} />
          </div>
        </Card>

        <Card>
          <CardHeader title="Evaluation Progress" />
          <div className="p-5 space-y-3.5">
            {progressStages.map((s) => (
              <div key={s.label}>
                <div className="flex justify-between text-[12px] mb-1">
                  <span className="text-slate-600">{s.label}</span>
                  <span className="font-semibold text-slate-800">{s.value}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${s.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-5">
        <Card className="col-span-2">
          <CardHeader title="Recent Activity" />
          <div className="divide-y divide-slate-100">
            {AUDIT_LOG.slice()
              .reverse()
              .map((a) => (
                <div key={a.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="h-2 w-2 rounded-full bg-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] text-slate-800 truncate">
                      <span className="font-medium">{a.action}</span> — {a.target}
                    </div>
                    <div className="text-[11px] text-slate-400">{a.actor}</div>
                  </div>
                  <div className="text-[11px] text-slate-400 shrink-0">{a.at}</div>
                </div>
              ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Quick Actions" />
          <div className="p-4 grid gap-2.5">
            <QuickAction icon={FolderPlus} label="Create Evaluation Workspace" onClick={() => navigate('/workspace')} />
            <QuickAction icon={Upload} label="Upload Tender Documents" onClick={() => navigate('/workspace')} />
            <QuickAction icon={Users} label="Upload Bidder Submissions" onClick={() => navigate('/workspace')} />
            <QuickAction icon={LayoutGrid} label="Open Compliance Matrix" onClick={() => navigate('/evaluation/compliance-matrix')} />
            <QuickAction icon={MessageSquareText} label="Open Evaluation Copilot" onClick={() => navigate('/copilot')} />
          </div>
        </Card>
      </div>
    </div>
  );
}

function Field({ label, value, full }: { label: string; value: string; full?: boolean }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">{label}</div>
      <div className="text-[13px] font-medium text-slate-800 mt-0.5">{value}</div>
    </div>
  );
}

function QuickAction({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof Upload;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13px] font-medium text-slate-700 hover:border-primary hover:bg-blue-50/50 hover:text-primary transition-colors"
    >
      <Icon size={16} />
      {label}
    </button>
  );
}
