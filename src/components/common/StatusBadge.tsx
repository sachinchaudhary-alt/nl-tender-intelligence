import clsx from 'clsx';
import type { PQRStatus, EvidenceOutcome, EvidenceCertainty } from '@/types/domain';

const statusStyles: Record<PQRStatus, string> = {
  Qualified: 'bg-green-50 text-status-green border-green-200',
  'Review Needed': 'bg-amber-50 text-status-amber border-amber-200',
  Disqualified: 'bg-red-50 text-status-red border-red-200',
};

export function PQRStatusBadge({ status }: { status: PQRStatus }) {
  return (
    <span className={clsx('inline-flex items-center rounded-full border px-2.5 py-1 text-[12px] font-semibold', statusStyles[status])}>
      {status}
    </span>
  );
}

const outcomeStyles: Record<EvidenceOutcome, string> = {
  Pass: 'bg-green-50 text-status-green border-green-200',
  Fail: 'bg-red-50 text-status-red border-red-200',
  Review: 'bg-amber-50 text-status-amber border-amber-200',
};

export function OutcomeBadge({ outcome }: { outcome: EvidenceOutcome }) {
  return (
    <span className={clsx('inline-flex items-center rounded-full border px-2.5 py-1 text-[12px] font-semibold', outcomeStyles[outcome])}>
      {outcome}
    </span>
  );
}

const certaintyStyles: Record<EvidenceCertainty, string> = {
  High: 'text-status-green',
  Medium: 'text-status-amber',
  Low: 'text-status-red',
};

export function CertaintyTag({ certainty }: { certainty: EvidenceCertainty }) {
  return <span className={clsx('text-[12px] font-semibold', certaintyStyles[certainty])}>{certainty}</span>;
}

export function ComplianceBar({ value }: { value: number }) {
  const color = value >= 85 ? 'bg-status-green' : value >= 65 ? 'bg-status-amber' : 'bg-status-red';
  return (
    <div className="flex items-center gap-2 min-w-[120px]">
      <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
        <div className={clsx('h-full rounded-full', color)} style={{ width: `${value}%` }} />
      </div>
      <span className="text-[12px] font-semibold text-slate-700 w-9 text-right">{value}%</span>
    </div>
  );
}
