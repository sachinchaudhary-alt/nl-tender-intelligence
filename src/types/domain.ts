// Core domain entities for the NPCL AI Tender Evaluation Platform.
// Mirrors Part 14 of the product spec: Tender -> Requirements -> Bidders ->
// Submissions -> Evidence -> Compliance Results -> Human Decisions.

export type TenderStatus =
  | 'Draft'
  | 'Documents Uploaded'
  | 'Processing'
  | 'Under Evaluation'
  | 'Evaluation Complete'
  | 'Awarded';

export interface Tender {
  id: string;
  title: string;
  referenceNumber: string;
  department: string;
  openingDate: string;
  closingDate: string;
  status: TenderStatus;
  bidderCount: number;
  evaluationProgress: number; // 0-100
  documentProcessing: number; // 0-100
  isPilot: boolean;
  actualCommitteeOutcome?: string; // ground truth for pilot comparison
}

export type TenderDocumentType =
  | 'NIT'
  | 'PQR'
  | 'Technical Specifications'
  | 'GCC'
  | 'SCC'
  | 'BOQ'
  | 'Other Supporting'
  | 'Addendum';

export type ProcessingStage =
  | 'Uploaded'
  | 'Document Validation'
  | 'Text Extraction'
  | 'AI Analysis'
  | 'Requirement Identification'
  | 'Evidence Indexing'
  | 'Ready for Evaluation';

export interface TenderDocument {
  id: string;
  tenderId: string;
  type: TenderDocumentType;
  fileName: string;
  fileSizeKb: number;
  uploadedAt: string;
  pageCount: number;
  stage: ProcessingStage;
}

export type BidderDocumentType =
  | 'Technical Proposal'
  | 'Commercial Proposal'
  | 'Financial Documents'
  | 'Eligibility Certificates'
  | 'Experience Certificates'
  | 'Financial Statements'
  | 'Other Supporting';

export interface BidderSubmission {
  id: string;
  bidderId: string;
  type: BidderDocumentType;
  fileName: string;
  fileSizeKb: number;
  uploadedAt: string;
  pageCount: number;
  stage: ProcessingStage;
  isLocked?: boolean; // commercial bid lock
}

export type PQRStatus = 'Qualified' | 'Review Needed' | 'Disqualified';

export interface Bidder {
  id: string;
  tenderId: string;
  name: string;
  pqrStatus: PQRStatus;
  overallCompliance: number; // %
  pastPerformanceFlag: string;
  categoryScores: CategoryScore[];
  performanceHistory: SupplierPerformanceRecord[];
}

export type RequirementCategory =
  | 'PQR Requirements'
  | 'Technical Specifications'
  | 'Commercial Bid'
  | 'Financial Fitment'
  | 'Legal & Statutory Eligibility'
  | 'Contractual Terms (GCC/SCC)'
  | 'Scope of Work'
  | 'Payment Terms'
  | 'Service Level Agreement (SLA)'
  | 'Warranty Terms'
  | 'Bill of Quantities (BOQ)';

export interface CategoryScore {
  category: RequirementCategory;
  verified: number;
  total: number;
  score: number | null; // null when locked (e.g. Commercial Bid pre price-opening)
  locked?: boolean;
  lockedReason?: string;
}

export interface Requirement {
  id: string;
  tenderId: string;
  title: string;
  description: string;
  sourceDocument: TenderDocumentType;
  sourcePage: number;
  clauseNumber: string;
  category: RequirementCategory;
  classification: 'Mandatory' | 'Optional' | 'Unspecified';
  numericalThreshold?: string;
  units?: string;
  certificateValidity?: string;
  evidenceExpected: string;
  reviewState: 'Extracted' | 'Verified' | 'Approved' | 'Flagged';
  editHistory: { by: string; at: string; change: string }[];
}

export type EvidenceOutcome = 'Pass' | 'Fail' | 'Review';
export type EvidenceCertainty = 'High' | 'Medium' | 'Low';

export interface ExtractedEvidence {
  id: string;
  bidderId: string;
  requirementId: string;
  category: RequirementCategory;
  requirementText: string;
  evidenceSubmitted: string;
  sourceDocument: string;
  sourcePage: string;
  aiOutcome: EvidenceOutcome;
  certainty: EvidenceCertainty;
  aiReasoning: string;
  humanReview?: HumanReview;
}

export interface HumanReview {
  action: 'Confirmed' | 'Rejected' | 'Clarification Requested' | 'Flagged Insufficient';
  reviewer: string;
  comment: string;
  at: string;
  finalOutcome?: EvidenceOutcome;
}

export interface SupplierPerformanceRecord {
  type: 'Purchase Order' | 'Delivery' | 'Liquidated Damages' | 'Quality Issue' | 'SLA Breach' | 'Dispute';
  description: string;
  date: string;
  severity?: 'Info' | 'Minor' | 'Major';
}

export interface ComplianceResult {
  bidderId: string;
  category: RequirementCategory;
  verified: number;
  total: number;
  score: number | null;
}

export interface Clarification {
  id: string;
  bidderId: string;
  requirementId: string;
  draftedQuestion: string;
  status: 'Draft' | 'Authorized' | 'Sent';
  draftedBy: 'AI Copilot' | string;
}

export interface CopilotMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  citations?: {
    requirement: string;
    evidence: string;
    document: string;
    page: string;
    outcome: EvidenceOutcome;
    certainty: EvidenceCertainty;
  }[];
  at: string;
}

export type UserRole =
  | 'Administrator'
  | 'C&MM Officer'
  | 'Tender Evaluator'
  | 'Evaluation Committee Member'
  | 'Read-only Reviewer';

export interface AuditLogEntry {
  id: string;
  at: string;
  actor: string;
  role: UserRole;
  action: string;
  target: string;
  details?: string;
}
