// Map imported workbook rows to bidders, findings and source links.
import workbook from './workbook-data.json';
import type { Finding, Result } from './data';
export { workbook };
// Identify the fixed LT-cables workbook example.
export const workbookTenderId = 'lt-cables';
// Preserve imported bidder scores and provisional assessments.
export const workbookBidders = workbook.ranking.map((row) => ({
  id: row.Bidder.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: row.Bidder,
  score: Number.parseFloat(row.Score), eligibility: row.Eligibility.replace(/^[^A-Za-z]+/, ''),
  pqrStatus: 'Review Needed' as const, mandatory: row['Mandatory met'], reason: row.Reason,
  sourceRow: row.sourceRow, history: 'Past-performance history not supplied in the workbook.',
  files: 0, pages: 0, issue: 'Workbook evidence references',
}));
// UI grouping only; the workbook does not supply document categories.
export function workbookCategory(id: string) {
  const n = Number(id.slice(1));
  if ([4, 5, 25].includes(n)) return 'Commercial Bid';
  if (n === 16) return 'Financial Fitment';
  if ([14, 17, 18, 19, 20, 21].includes(n)) return 'Legal & Statutory Eligibility';
  if ([7, 8, 9, 10].includes(n) || n >= 38 && n <= 45) return 'Technical Specifications';
  if (n === 35 || n === 46) return 'Contractual Terms (GCC/SCC)';
  if (n === 47) return 'Payment Terms';
  return 'PQR Requirements';
}
// Use the imported workbook row shape directly.
export type WorkbookRecord = typeof workbook.records[number];
// Return workbook rows for one named bidder.
export function bidderRecords(name: string) { return workbook.records.filter((r) => r.Bidder === name); }
// Preserve workbook results and Excel references in UI findings.
export function workbookFindings(name: string): Finding[] {
  return bidderRecords(name).map((r) => ({
    id: r.Req, category: workbookCategory(r.Req), clause: r['Tender ref.'], requirement: r.Requirement,
    result: ['Needs review', 'Check manually', 'Not evaluated yet'].includes(r['Final status']) ? 'Review' : r['Final status'] as Result,
    sourceStatus: r['Final status'], workbookRef: `Compliance matrix!A${r.sourceRow}:M${r.sourceRow}`, mandatory: r.Mandatory,
    finding: r.Finding || 'Not evaluated yet in the supplied workbook. No finding is available.',
    document: r.File || 'Unavailable', page: r.Page == null ? '—' : String(r.Page),
    quote: r.Quote || '', certainty: r.Confidence || 'Unavailable',
  }));
}
// Build a source-tab link with bidder, requirement and theme.
export function workbookSourceHref(bidderId: string, req: string, theme = 'pastel') {
  return `/tenders/${workbookTenderId}/evidence/${encodeURIComponent(req)}?bidder=${encodeURIComponent(bidderId)}&theme=${theme}`;
}
