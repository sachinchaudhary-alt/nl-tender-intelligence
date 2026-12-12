// Define prototype types, sample tenders and drafting fixtures.
// List the roles available in prototype state.
export type Role = "Admin" | "Tender author" | "Evaluator" | "Committee viewer";
// List the stages used by sample tender filters.
export type Stage = "Draft" | "Open for bids" | "Evaluating" | "Decided";
// Describe the tender context used by these screens.
export type Tender = {
  id: string;
  title: string;
  reference: string;
  stage: Stage;
  bids: number;
  date: string;
  closingDate?: string; // ISO calendar date; sample deadline, not an ingestion result.
};
// Seed the session with sample tender records.
export const tenders: Tender[] = [
  {
    id: "lt-cables",
    title: "LT cables, 2-year rate contract",
    reference: "tender_34a048723267",
    stage: "Evaluating",
    bids: 6,
    date: "Opened 16 Mar 2026",
  },
  {
    id: "transformers",
    title: "Distribution transformers 100 kVA",
    reference: "TI/2026/DTR/009",
    stage: "Evaluating",
    bids: 5,
    date: "Opened 02 Mar 2026",
  },
  {
    id: "xlpe",
    title: "11 kV XLPE power cables",
    reference: "TI/2026/HTCAB/017",
    stage: "Open for bids",
    bids: 0,
    date: "Due 19 Dec 2026",
    closingDate: "2026-12-19",
  },
  {
    id: "meters",
    title: "Smart meters, single phase",
    reference: "Sample draft · from 3 past tenders",
    stage: "Draft",
    bids: 0,
    date: "Waiting for review",
  },
  {
    id: "conductors",
    title: "Aluminium conductors (ACSR)",
    reference: "Sample draft · started today",
    stage: "Draft",
    bids: 0,
    date: "Not published",
  },
  {
    id: "led",
    title: "Street-light LED luminaires",
    reference: "TI/2025/LED/031",
    stage: "Decided",
    bids: 7,
    date: "Opened 12 Nov 2025",
  },
];
// Keep the documented evidence categories in a stable order.
export const categories = [
  "PQR Requirements",
  "Technical Specifications",
  "Commercial Bid",
  "Financial Fitment",
  "Legal & Statutory Eligibility",
  "Contractual Terms (GCC/SCC)",
  "Scope of Work",
  "Payment Terms",
  "Service Level Agreement (SLA)",
  "Warranty Terms",
  "Bill of Quantities (BoQ)",
];
// List the explicit requirement review results.
export type Result =
  | "Not met"
  | "Not found"
  | "Review"
  | "Partly met"
  | "Met"
  | "Not applicable";
// Keep a requirement result together with its evidence source.
export type Finding = {
  sourceStatus?: string;
  workbookRef?: string;
  mandatory?: boolean;
  id: string;
  category: string;
  clause: string;
  requirement: string;
  result: Result;
  finding: string;
  document: string;
  page: string;
  quote: string;
  certainty: string;
  excluded?: string;
};
// Provide prepared example findings with source references.
export const findings: Finding[] = [
  {
    id: "R9",
    category: categories[0],
    clause: "4.1",
    requirement:
      "Supply at least 3,000 km of 1.1 kV aluminium XLPE cable to utilities in the last 5 years.",
    result: "Review",
    finding:
      "The supply list totals 3,134.5 km, but orders are not itemised. The period and end user need confirmation.",
    document: "Experience statement",
    page: "12",
    quote: "Total cable supplied: 3,134.5 km. Consolidated supply statement.",
    certainty: "Medium",
  },
  {
    id: "R12",
    category: categories[1],
    clause: "5.2",
    requirement: "Submit a valid type-test report for the offered cable.",
    result: "Met",
    finding:
      "The sample report identifies the offered cable and the required type tests.",
    document: "Type-test report",
    page: "8",
    quote:
      "1.1 kV aluminium XLPE cable: type tests completed for the offered design.",
    certainty: "High",
  },
  {
    id: "R15",
    category: categories[9],
    clause: "8.1",
    requirement: "Provide a 36-month warranty for all supplied cable.",
    result: "Partly met",
    finding:
      "The sample warranty covers 24 months. A clarification is needed for the remaining period.",
    document: "Warranty undertaking",
    page: "3",
    quote: "We offer a warranty of 24 months from the date of supply.",
    certainty: "High",
  },
  {
    id: "R21",
    category: categories[4],
    clause: "4.6",
    requirement: "Submit a current statutory registration certificate.",
    result: "Not found",
    finding:
      "No certificate is included in the example evidence set. This does not establish bidder ineligibility.",
    document: "Unavailable",
    page: "—",
    quote: "",
    certainty: "Unavailable",
  },
  {
    id: "R18",
    category: categories[4],
    clause: "4.8",
    requirement: "Provide an MSME certificate where applicable.",
    result: "Not applicable",
    finding: "The example bidder declares it is not an MSME.",
    document: "Bidder declaration",
    page: "2",
    quote: "The bidder is not registered as an MSME.",
    certainty: "High",
    excluded:
      "Not applicable to this example bidder; excluded from the sample score.",
  },
  {
    id: "R60",
    category: categories[0],
    clause: "4.9",
    requirement: "Provide manufacturer authorisation if bidding as a dealer.",
    result: "Not applicable",
    finding: "The example bidder is the manufacturer.",
    document: "Manufacturer declaration",
    page: "1",
    quote: "We are the manufacturer of the offered cable.",
    certainty: "High",
    excluded:
      "Manufacturer authorisation is not applicable to the manufacturer.",
  },
  {
    id: "R57",
    category: categories[2],
    clause: "6.3",
    requirement: "Keep all price information out of the technical proposal.",
    result: "Review",
    finding: "Requires manual review. Commercial documents remain sealed.",
    document: "Unavailable",
    page: "—",
    quote: "",
    certainty: "Unavailable",
    excluded:
      "Manual check; not included in the illustrative compliance percentage.",
  },
];
// List the sample references used by the drafting demo.
export const draftSources = [
  "Smart meters RC 2024",
  "Three-phase meters 2025",
  "AMI pilot 2023",
];
// Track draft inputs, review steps and demo approval.
export type DraftState = {
  title: string;
  quantity: string;
  references: string[];
  step: number;
  turnover: string;
  pbg: string;
  approved: boolean;
  submitted: boolean;
};
// Provide the starting values for a new demo draft.
export const initialDraft: DraftState = {
  title: "Smart meters, single phase",
  quantity: "120,000",
  references: [...draftSources],
  step: 0,
  turnover: "",
  pbg: "",
  approved: false,
  submitted: false,
};
// Store local file metadata for the demo selection.
export type SelectedFile = {
  id: string;
  tenderId: string;
  name: string;
  size: number;
  kind: string;
  bidder: string;
};
// Store a reasoned evaluator decision in session memory.
export type Decision = {
  key: string;
  tenderId: string;
  bidder: string;
  requirement: string;
  result: string;
  reason: string;
  actor: string;
  at: string;
};
