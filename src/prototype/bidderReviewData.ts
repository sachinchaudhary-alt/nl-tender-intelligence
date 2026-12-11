import type { Finding } from './data';
import { workbookBidders, workbookFindings } from './workbook';

// Static workbook index. Sealed commercial records never enter attention summaries.
export const bidderFindings = new Map(workbookBidders.map((b) => [b.id, workbookFindings(b.name)]));
export function attentionCounts(findings: Finding[]) {
  const visible = findings.filter((f) => f.category !== 'Commercial Bid' && !f.excluded);
  const mandatory = visible.filter((f) => f.mandatory === true);
  return {
    notMet: mandatory.filter((f) => f.result === 'Not met').length,
    review: mandatory.filter((f) => ['Review', 'Partly met', 'Not found'].includes(f.result)).length,
    missing: visible.filter((f) => f.result === 'Not found').length,
    met: visible.filter((f) => f.result === 'Met').length,
    available: visible.length > 0,
  };
}
export const bidderReviewRows = workbookBidders.map((b) => ({ ...b, counts: attentionCounts(bidderFindings.get(b.id) ?? []) }));
