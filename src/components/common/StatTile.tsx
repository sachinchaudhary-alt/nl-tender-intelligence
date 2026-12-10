import type { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

interface StatTileProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: 'blue' | 'green' | 'amber' | 'red' | 'violet' | 'navy';
  sublabel?: string;
}

const toneStyles: Record<string, string> = {
  blue: 'bg-blue-50 text-primary',
  green: 'bg-green-50 text-status-green',
  amber: 'bg-amber-50 text-status-amber',
  red: 'bg-red-50 text-status-red',
  violet: 'bg-violet-50 text-status-violet',
  navy: 'bg-slate-100 text-navy',
};

export function StatTile({ label, value, icon: Icon, tone = 'blue', sublabel }: StatTileProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 flex items-start justify-between hover:shadow-sm transition-shadow">
      <div>
        <div className="text-[12px] font-medium text-slate-500">{label}</div>
        <div className="mt-1.5 text-2xl font-bold text-slate-900">{value}</div>
        {sublabel && <div className="mt-1 text-[11px] text-slate-400">{sublabel}</div>}
      </div>
      <div className={clsx('flex h-10 w-10 items-center justify-center rounded-lg', toneStyles[tone])}>
        <Icon size={18} />
      </div>
    </div>
  );
}
