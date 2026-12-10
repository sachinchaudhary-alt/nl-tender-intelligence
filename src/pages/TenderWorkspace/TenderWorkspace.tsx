import { useState } from 'react';
import { Upload, FileText, Check, Lock, ChevronRight } from 'lucide-react';
import { Card, CardHeader } from '@/components/common/Card';
import { PILOT_TENDER, TENDER_DOCUMENTS, BIDDERS, BIDDER_SUBMISSIONS } from '@/mocks/tenderData';
import type { TenderDocumentType, BidderDocumentType } from '@/types/domain';
import clsx from 'clsx';

const tenderDocTypes: TenderDocumentType[] = [
  'NIT',
  'PQR',
  'Technical Specifications',
  'GCC',
  'SCC',
  'BOQ',
  'Other Supporting',
  'Addendum',
];

const bidderDocTypes: BidderDocumentType[] = [
  'Technical Proposal',
  'Commercial Proposal',
  'Financial Documents',
  'Eligibility Certificates',
  'Experience Certificates',
  'Financial Statements',
  'Other Supporting',
];

const processingStages = [
  'Uploaded',
  'Document Validation',
  'Text Extraction',
  'AI Analysis',
  'Requirement Identification',
  'Evidence Indexing',
  'Ready for Evaluation',
];

export function TenderWorkspace() {
  const [activeBidderId, setActiveBidderId] = useState(BIDDERS[0].id);
  const [tab, setTab] = useState<'tender' | 'bidders'>('tender');

  const activeBidder = BIDDERS.find((b) => b.id === activeBidderId)!;
  const activeBidderDocs = BIDDER_SUBMISSIONS.filter((s) => s.bidderId === activeBidderId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Tender Workspace</h1>
        <p className="text-[13px] text-slate-500 mt-0.5">
          Select a tender, upload tender documents, and manage bidder submissions.
        </p>
      </div>

      <Card>
        <CardHeader title="Selected Tender" subtitle="Pilot: one completed, already-awarded tender" />
        <div className="p-5 grid grid-cols-4 gap-4 text-[13px]">
          <Field label="Tender ID" value={PILOT_TENDER.id} />
          <Field label="Reference Number" value={PILOT_TENDER.referenceNumber} />
          <Field label="Department" value={PILOT_TENDER.department} />
          <Field label="Status" value={PILOT_TENDER.status} />
          <Field label="Title" value={PILOT_TENDER.title} span={2} />
          <Field label="Opening Date" value={PILOT_TENDER.openingDate} />
          <Field label="Closing Date" value={PILOT_TENDER.closingDate} />
          <div className="col-span-4 rounded-lg bg-slate-50 border border-slate-200 p-3">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
              Actual Historical Committee Outcome (Pilot Ground Truth)
            </div>
            <div className="text-[13px] text-slate-700">{PILOT_TENDER.actualCommitteeOutcome}</div>
          </div>
        </div>
      </Card>

      <div className="flex gap-2 border-b border-slate-200">
        {(['tender', 'bidders'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={clsx(
              'px-4 py-2.5 text-[13px] font-medium border-b-2 -mb-px transition-colors',
              tab === t ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-800',
            )}
          >
            {t === 'tender' ? 'Tender Documents' : 'Bidder Submissions'}
          </button>
        ))}
      </div>

      {tab === 'tender' ? (
        <div className="grid grid-cols-2 gap-4">
          {tenderDocTypes.map((type) => {
            const doc = TENDER_DOCUMENTS.find((d) => d.type === type);
            return <DocUploadCard key={type} title={type} doc={doc} />;
          })}
        </div>
      ) : (
        <div className="grid grid-cols-[220px_1fr] gap-5">
          <Card className="p-2 self-start">
            {BIDDERS.map((b) => (
              <button
                key={b.id}
                onClick={() => setActiveBidderId(b.id)}
                className={clsx(
                  'w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition-colors',
                  b.id === activeBidderId ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-50',
                )}
              >
                <span className="truncate">{b.name}</span>
                <ChevronRight size={14} className="shrink-0" />
              </button>
            ))}
          </Card>

          <div>
            <div className="mb-3 text-[13px] font-semibold text-slate-800">{activeBidder.name}</div>
            <div className="grid grid-cols-2 gap-4">
              {bidderDocTypes.map((type) => {
                const doc = activeBidderDocs.find((d) => d.type === type);
                return <DocUploadCard key={type} title={type} doc={doc} locked={doc?.isLocked} />;
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, span }: { label: string; value: string; span?: number }) {
  return (
    <div className={span === 2 ? 'col-span-2' : ''}>
      <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">{label}</div>
      <div className="text-[13px] font-medium text-slate-800 mt-0.5">{value}</div>
    </div>
  );
}

function DocUploadCard({
  title,
  doc,
  locked,
}: {
  title: string;
  doc?: { fileName: string; fileSizeKb: number; pageCount: number; stage: string };
  locked?: boolean;
}) {
  const stageIndex = doc ? processingStages.indexOf(doc.stage) : -1;
  const pct = doc ? ((stageIndex + 1) / processingStages.length) * 100 : 0;

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="text-[13px] font-semibold text-slate-800 flex items-center gap-2">
          {title}
          {locked && <Lock size={13} className="text-slate-400" />}
        </div>
        {doc ? (
          <span className="flex items-center gap-1 text-[11px] font-semibold text-status-green">
            <Check size={12} /> Processed
          </span>
        ) : (
          <span className="text-[11px] font-semibold text-slate-400">Not uploaded</span>
        )}
      </div>

      {doc ? (
        <div>
          <div className="flex items-center gap-2 text-[12px] text-slate-600 mb-2">
            <FileText size={14} className="text-slate-400" />
            <span className="truncate flex-1">{doc.fileName}</span>
            <span className="text-slate-400 shrink-0">
              {(doc.fileSizeKb / 1024).toFixed(1)} MB · {doc.pageCount}p
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden mb-1.5">
            <div className="h-full rounded-full bg-status-green" style={{ width: `${pct}%` }} />
          </div>
          <div className="text-[11px] text-slate-500">{doc.stage}</div>
          {locked && (
            <div className="mt-2 text-[11px] text-slate-500 bg-slate-50 rounded px-2 py-1.5 border border-slate-200">
              Commercial bid locked until the permitted evaluation stage and authorized access conditions are met.
            </div>
          )}
        </div>
      ) : (
        <button className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-slate-200 py-6 text-slate-400 hover:border-primary hover:text-primary transition-colors">
          <Upload size={18} />
          <span className="text-[12px] font-medium">Drag & drop or browse files</span>
        </button>
      )}
    </Card>
  );
}
