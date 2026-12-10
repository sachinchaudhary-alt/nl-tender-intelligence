import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Download, ArrowUpDown } from 'lucide-react';
import { Card } from '@/components/common/Card';
import { StatTile } from '@/components/common/StatTile';
import { PQRStatusBadge, ComplianceBar } from '@/components/common/StatusBadge';
import { BIDDERS } from '@/mocks/tenderData';
import { useAppState } from '@/hooks/useAppState';
import { CheckCircle2, AlertTriangle, XCircle, Users as UsersIcon } from 'lucide-react';
import type { PQRStatus } from '@/types/domain';

type SortKey = 'name' | 'overallCompliance';

export function ComplianceMatrix() {
  const navigate = useNavigate();
  const { setSelectedBidderId } = useAppState();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<PQRStatus | 'All'>('All');
  const [sortKey, setSortKey] = useState<SortKey>('overallCompliance');
  const [sortDesc, setSortDesc] = useState(true);

  const qualified = BIDDERS.filter((b) => b.pqrStatus === 'Qualified').length;
  const review = BIDDERS.filter((b) => b.pqrStatus === 'Review Needed').length;
  const disqualified = BIDDERS.filter((b) => b.pqrStatus === 'Disqualified').length;

  const rows = useMemo(() => {
    let r = BIDDERS.filter((b) => b.name.toLowerCase().includes(search.toLowerCase()));
    if (statusFilter !== 'All') r = r.filter((b) => b.pqrStatus === statusFilter);
    r = [...r].sort((a, b) => {
      const av = sortKey === 'name' ? a.name : a.overallCompliance;
      const bv = sortKey === 'name' ? b.name : b.overallCompliance;
      const cmp = av > bv ? 1 : av < bv ? -1 : 0;
      return sortDesc ? -cmp : cmp;
    });
    return r;
  }, [search, statusFilter, sortKey, sortDesc]);

  function openSupplier(id: string) {
    setSelectedBidderId(id);
    navigate('/evaluation/supplier-360');
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Compliance Matrix</h1>
          <p className="text-[13px] text-slate-500 mt-0.5">Bidder-level qualification and compliance overview.</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-50">
          <Download size={14} /> Export Report
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatTile label="Bidders Evaluated" value={BIDDERS.length} icon={UsersIcon} tone="blue" />
        <StatTile label="Qualified" value={qualified} icon={CheckCircle2} tone="green" />
        <StatTile label="Review Needed" value={review} icon={AlertTriangle} tone="amber" />
        <StatTile label="Disqualified" value={disqualified} icon={XCircle} tone="red" />
      </div>

      <Card>
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-3.5">
          <div className="relative flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search bidders…"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-[13px] outline-none focus:border-primary focus:bg-white"
            />
          </div>
          <div className="flex gap-1.5">
            {(['All', 'Qualified', 'Review Needed', 'Disqualified'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`rounded-full px-3 py-1.5 text-[12px] font-medium border transition-colors ${
                  statusFilter === s
                    ? 'bg-primary text-white border-primary'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400 border-b border-slate-100">
              <th className="px-5 py-3 cursor-pointer" onClick={() => toggleSort(setSortKey, setSortDesc, sortKey, sortDesc, 'name')}>
                <span className="inline-flex items-center gap-1">Supplier / Bidder <ArrowUpDown size={11} /></span>
              </th>
              <th className="px-5 py-3">PQR Status</th>
              <th className="px-5 py-3 cursor-pointer" onClick={() => toggleSort(setSortKey, setSortDesc, sortKey, sortDesc, 'overallCompliance')}>
                <span className="inline-flex items-center gap-1">Overall Compliance <ArrowUpDown size={11} /></span>
              </th>
              <th className="px-5 py-3">Past Performance Flag</th>
              <th className="px-5 py-3 text-right">Supplier 360°</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id} className="border-b border-slate-50 hover:bg-slate-50/60">
                <td className="px-5 py-3.5 font-medium text-slate-800">{b.name}</td>
                <td className="px-5 py-3.5">
                  <PQRStatusBadge status={b.pqrStatus} />
                </td>
                <td className="px-5 py-3.5">
                  <ComplianceBar value={b.overallCompliance} />
                </td>
                <td className="px-5 py-3.5 text-slate-600">{b.pastPerformanceFlag}</td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    onClick={() => openSupplier(b.id)}
                    className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-1.5 text-[12px] font-semibold text-primary hover:bg-primary/10"
                  >
                    View Profile
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-slate-400 text-[13px]">
                  No bidders match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function toggleSort(
  setSortKey: (k: SortKey) => void,
  setSortDesc: (f: (v: boolean) => boolean) => void,
  currentKey: SortKey,
  _currentDesc: boolean,
  key: SortKey,
) {
  if (currentKey === key) {
    setSortDesc((v) => !v);
  } else {
    setSortKey(key);
  }
}
