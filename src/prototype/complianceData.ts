// Expose workbook bidders for the sample compliance view.
import { workbookBidders } from './workbook';
// List supplied PQR labels separately from compliance scores.
export type PqrStatus = 'Qualified' | 'Review Needed' | 'Disqualified';
// Provisional workbook assessments do not establish final PQR eligibility.
export const complianceBidders = workbookBidders;
