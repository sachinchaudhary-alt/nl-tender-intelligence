import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  ClipboardCheck,
  Users,
  Network,
  FileStack,
  BrainCircuit,
  History,
  Settings,
  ShieldCheck,
  ScrollText,
  Lock,
  ChevronDown,
} from 'lucide-react';
import { useState } from 'react';
import clsx from 'clsx';

interface NavItem {
  label: string;
  to?: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: string;
  locked?: boolean;
  children?: NavItem[];
}

const mainNav: NavItem[] = [
  { label: 'Overview', to: '/', icon: LayoutDashboard },
  { label: 'Tender Workspace', to: '/workspace', icon: FolderKanban },
  {
    label: 'Tender Evaluation',
    icon: ClipboardCheck,
    children: [
      { label: 'Compliance Matrix', to: '/evaluation/compliance-matrix', icon: ClipboardCheck },
      { label: 'Supplier 360°', to: '/evaluation/supplier-360', icon: Network },
      { label: 'Evidence Mapping', to: '/evaluation/evidence-mapping', icon: FileStack },
    ],
  },
  { label: 'Evaluation Copilot', to: '/copilot', icon: BrainCircuit },
  { label: 'Documents & Evidence', to: '/documents', icon: FileStack },
  { label: 'Supplier Intelligence', to: '/suppliers', icon: Users },
  { label: 'Evaluation History', to: '/history', icon: History },
];

const adminNav: NavItem[] = [
  { label: 'Settings', to: '/settings', icon: Settings },
  { label: 'User & Access Management', to: '/access', icon: ShieldCheck },
  { label: 'Audit Logs', to: '/audit-logs', icon: ScrollText },
];

function NavRow({ item, depth = 0 }: { item: NavItem; depth?: number }) {
  const [open, setOpen] = useState(true);

  if (item.children) {
    return (
      <div>
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
        >
          <item.icon size={17} className="shrink-0 text-slate-400" />
          <span className="flex-1 text-left">{item.label}</span>
          <ChevronDown size={14} className={clsx('transition-transform text-slate-500', open && 'rotate-180')} />
        </button>
        {open && (
          <div className="mt-0.5 space-y-0.5 pl-3">
            {item.children.map((c) => (
              <NavRow key={c.label} item={c} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <NavLink
      to={item.to!}
      className={({ isActive }) =>
        clsx(
          'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors',
          depth > 0 && 'py-2',
          isActive
            ? 'bg-primary/15 text-white shadow-[inset_0_0_0_1px_rgba(37,99,235,0.35)]'
            : 'text-slate-300 hover:bg-white/5 hover:text-white',
        )
      }
    >
      <item.icon size={depth > 0 ? 15 : 17} className="shrink-0 text-slate-400" />
      <span className="flex-1 text-left">{item.label}</span>
      {item.badge && (
        <span className="rounded-full bg-gold/20 px-1.5 py-0.5 text-[10px] font-semibold text-gold">{item.badge}</span>
      )}
      {item.locked && <Lock size={12} className="text-slate-500" />}
    </NavLink>
  );
}

export function Sidebar() {
  return (
    <aside className="flex h-screen w-[268px] shrink-0 flex-col bg-navy-deep text-white">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-navy text-sm font-bold">
          N
        </div>
        <div>
          <div className="text-sm font-semibold leading-tight">NPCL AI Tender</div>
          <div className="text-[11px] text-slate-400 leading-tight">Evaluation Platform</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {mainNav.map((item) => (
          <NavRow key={item.label} item={item} />
        ))}

        <div className="pt-5 pb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Administration
        </div>
        {adminNav.map((item) => (
          <NavRow key={item.label} item={item} />
        ))}

        <div className="mt-4 rounded-lg border border-white/10 bg-white/5 px-3 py-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Roadmap</div>
          <div className="text-[12px] text-slate-400 leading-snug">
            Tender Creation Support, NPCL Website Integration and SAP-SRM Integration are full-scale rollout
            capabilities — shown as roadmap, not active in this pilot.
          </div>
        </div>
      </nav>

      <div className="border-t border-white/10 px-4 py-4 flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold/20 text-xs font-semibold text-gold">
          SM
        </div>
        <div className="min-w-0">
          <div className="text-[13px] font-medium truncate">S. Mehta</div>
          <div className="text-[11px] text-slate-400 truncate">Tender Evaluator</div>
        </div>
      </div>
    </aside>
  );
}
