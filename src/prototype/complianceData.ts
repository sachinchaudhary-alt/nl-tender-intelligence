import { workbookBidders } from './workbook';
export type PqrStatus = 'Qualified' | 'Review Needed' | 'Disqualified';
// Provisional workbook assessments do not establish final PQR eligibility.
export const complianceBidders = workbookBidders;
