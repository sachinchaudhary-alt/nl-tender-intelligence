import { FileText, Download } from 'lucide-react';
import { Card, CardHeader } from '@/components/common/Card';
import { TENDER_DOCUMENTS, BIDDER_SUBMISSIONS, BIDDERS } from '@/mocks/tenderData';

export function DocumentsEvidence() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Documents & Evidence</h1>
        <p className="text-[13px] text-slate-500 mt-0.5">Central register of every tender and bidder document indexed for this evaluation.</p>
      </div>

      <Card>
        <CardHeader title="Tender Documents" subtitle={`${TENDER_DOCUMENTS.length} documents`} />
        <DocTable
          rows={TENDER_DOCUMENTS.map((d) => ({
            id: d.id,
            name: d.fileName,
            meta: d.type,
            pages: d.pageCount,
            sizeKb: d.fileSizeKb,
            stage: d.stage,
          }))}
        />
      </Card>

      <Card>
        <CardHeader title="Bidder Submissions" subtitle={`${BIDDER_SUBMISSIONS.length} documents across ${BIDDERS.length} bidders`} />
        <DocTable
          rows={BIDDER_SUBMISSIONS.map((d) => ({
            id: d.id,
            name: d.fileName,
            meta: `${BIDDERS.find((b) => b.id === d.bidderId)?.name} · ${d.type}`,
            pages: d.pageCount,
            sizeKb: d.fileSizeKb,
            stage: d.stage,
            locked: d.isLocked,
          }))}
        />
      </Card>
    </div>
  );
}

function DocTable({
  rows,
}: {
  rows: { id: string; name: string; meta: string; pages: number; sizeKb: number; stage: string; locked?: boolean }[];
}) {
  return (
    <table className="w-full text-[13px]">
      <thead>
        <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400 border-b border-slate-100">
          <th className="px-5 py-3">Document</th>
          <th className="px-5 py-3">Context</th>
          <th className="px-5 py-3">Pages</th>
          <th className="px-5 py-3">Size</th>
          <th className="px-5 py-3">Status</th>
          <th className="px-5 py-3 text-right">Action</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50/60">
            <td className="px-5 py-3 flex items-center gap-2 font-medium text-slate-800">
              <FileText size={14} className="text-slate-400" /> {r.name}
            </td>
            <td className="px-5 py-3 text-slate-600">{r.meta}</td>
            <td className="px-5 py-3 text-slate-500">{r.pages}</td>
            <td className="px-5 py-3 text-slate-500">{(r.sizeKb / 1024).toFixed(1)} MB</td>
            <td className="px-5 py-3">
              <span className="text-[11px] font-semibold text-status-green">{r.stage}</span>
              {r.locked && <span className="ml-2 text-[11px] font-semibold text-slate-400">Locked</span>}
            </td>
            <td className="px-5 py-3 text-right">
              <button className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-[12px] font-medium text-slate-600 hover:bg-slate-50">
                <Download size={12} /> View
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
