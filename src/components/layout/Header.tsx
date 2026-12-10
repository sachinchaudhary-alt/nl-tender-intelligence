import { Search, Bell, ChevronRight } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import { PILOT_TENDER } from '@/mocks/tenderData';

const crumbLabels: Record<string, string> = {
  '': 'Overview',
  workspace: 'Tender Workspace',
  evaluation: 'Tender Evaluation',
  'compliance-matrix': 'Compliance Matrix',
  'supplier-360': 'Supplier 360°',
  'evidence-mapping': 'Evidence Mapping',
  copilot: 'Evaluation Copilot',
  documents: 'Documents & Evidence',
  suppliers: 'Supplier Intelligence',
  history: 'Evaluation History',
  settings: 'Settings',
  access: 'User & Access Management',
  'audit-logs': 'Audit Logs',
};

export function Header() {
  const location = useLocation();
  const parts = location.pathname.split('/').filter(Boolean);
  const crumbs = parts.length === 0 ? ['Overview'] : parts.map((p) => crumbLabels[p] ?? p);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6">
      <div className="flex items-center gap-2 text-[13px] text-slate-500">
        <Link to="/" className="hover:text-primary font-medium text-slate-700">
          NPCL
        </Link>
        {crumbs.map((c, i) => (
          <span key={i} className="flex items-center gap-2">
            <ChevronRight size={14} className="text-slate-300" />
            <span className={i === crumbs.length - 1 ? 'font-medium text-slate-900' : ''}>{c}</span>
          </span>
        ))}
        <span className="ml-3 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-primary border border-blue-100">
          {PILOT_TENDER.referenceNumber}
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative hidden md:block">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            placeholder="Search tenders, bidders, clauses…"
            className="w-64 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-[13px] outline-none focus:border-primary focus:bg-white transition-colors"
          />
        </div>
        <button className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 transition-colors">
          <Bell size={18} />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-status-red" />
        </button>
        <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-1.5 py-1">
          <span className="h-2 w-2 rounded-full bg-status-amber" />
          <span className="text-[12px] font-medium text-slate-600 pr-1">Under Evaluation</span>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-[12px] font-semibold text-white">
          SM
        </div>
      </div>
    </header>
  );
}
