import { Card, CardHeader } from '@/components/common/Card';
import type { UserRole } from '@/types/domain';
import { Check, X } from 'lucide-react';

const roles: UserRole[] = ['Administrator', 'C&MM Officer', 'Tender Evaluator', 'Evaluation Committee Member', 'Read-only Reviewer'];

const permissions = [
  'Tender Access',
  'Document Upload',
  'Commercial Bid Visibility',
  'Evaluation Changes',
  'Human Approval',
  'Report Export',
  'Audit History',
];

const matrix: Record<UserRole, boolean[]> = {
  Administrator: [true, true, true, true, true, true, true],
  'C&MM Officer': [true, true, false, false, false, true, false],
  'Tender Evaluator': [true, true, false, true, false, true, false],
  'Evaluation Committee Member': [true, false, true, true, true, true, true],
  'Read-only Reviewer': [true, false, false, false, false, false, false],
};

const users = [
  { name: 'R. Nair', role: 'C&MM Officer' as UserRole },
  { name: 'S. Mehta', role: 'Tender Evaluator' as UserRole },
  { name: 'P. Iyer', role: 'Evaluation Committee Member' as UserRole },
  { name: 'A. Khan', role: 'Administrator' as UserRole },
];

export function AccessManagement() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">User & Access Management</h1>
        <p className="text-[13px] text-slate-500 mt-0.5">
          Role-based permissions shown here are frontend presentation only — enforcement is a backend responsibility.
        </p>
      </div>

      <Card>
        <CardHeader title="Role Permission Matrix" />
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400 border-b border-slate-100">
              <th className="px-5 py-3">Role</th>
              {permissions.map((p) => (
                <th key={p} className="px-3 py-3 text-center">{p}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r} className="border-b border-slate-50">
                <td className="px-5 py-3 font-medium text-slate-800">{r}</td>
                {matrix[r].map((allowed, i) => (
                  <td key={i} className="px-3 py-3 text-center">
                    {allowed ? (
                      <Check size={14} className="inline text-status-green" />
                    ) : (
                      <X size={14} className="inline text-slate-300" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card>
        <CardHeader title="Current Users" />
        <div className="divide-y divide-slate-100">
          {users.map((u) => (
            <div key={u.name} className="flex items-center justify-between px-5 py-3 text-[13px]">
              <span className="font-medium text-slate-800">{u.name}</span>
              <span className="text-slate-500">{u.role}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
