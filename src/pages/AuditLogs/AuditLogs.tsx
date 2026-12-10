import { Card, CardHeader } from '@/components/common/Card';
import { AUDIT_LOG } from '@/mocks/tenderData';

export function AuditLogs() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Audit Logs</h1>
        <p className="text-[13px] text-slate-500 mt-0.5">Immutable record of uploads, extraction, AI results, and human decisions.</p>
      </div>

      <Card>
        <CardHeader title="Activity Log" subtitle={`${AUDIT_LOG.length} entries`} />
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400 border-b border-slate-100">
              <th className="px-5 py-3">Timestamp</th>
              <th className="px-5 py-3">Actor</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Action</th>
              <th className="px-5 py-3">Target</th>
            </tr>
          </thead>
          <tbody>
            {AUDIT_LOG.slice()
              .reverse()
              .map((a) => (
                <tr key={a.id} className="border-b border-slate-50">
                  <td className="px-5 py-3 text-slate-500">{a.at}</td>
                  <td className="px-5 py-3 font-medium text-slate-800">{a.actor}</td>
                  <td className="px-5 py-3 text-slate-500">{a.role}</td>
                  <td className="px-5 py-3 text-slate-700">{a.action}</td>
                  <td className="px-5 py-3 text-slate-500">{a.target}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
