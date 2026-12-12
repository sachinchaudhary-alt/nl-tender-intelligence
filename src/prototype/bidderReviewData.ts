// Prepare review counts and gaps from fixed workbook findings.
import type { Finding } from './data';
import { workbookBidders, workbookFindings } from './workbook';

// Static workbook index. Sealed commercial records never enter attention summaries.
export const bidderFindings = new Map(workbookBidders.map((b) => [b.id, workbookFindings(b.name)]));
// Count visible gaps while excluding sealed commercial records.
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
// Summarize technical results without deciding eligibility.
export function technicalSummary(findings: Finding[]) {
  const records = findings.filter((f) => f.category === 'Technical Specifications' && !f.excluded);
  const gaps = records.filter((f) => !['Met', 'Not applicable'].includes(f.result));
  return { total: records.length, met: records.filter((f) => f.result === 'Met').length,
    notMet: records.filter((f) => f.result === 'Not met').length,
    review: gaps.filter((f) => f.result !== 'Not met').length,
    firstGap: gaps.find((f) => f.result === 'Not met') ?? gaps[0], first: records[0] };
}
// Combine workbook bidders with their visible review summaries.
export const bidderReviewRows = workbookBidders.map((b) => {
  const findings = bidderFindings.get(b.id) ?? [];
  return { ...b, counts: attentionCounts(findings), turnover: findings.find((f) => f.id === 'R16'), technical: technicalSummary(findings) };
});
