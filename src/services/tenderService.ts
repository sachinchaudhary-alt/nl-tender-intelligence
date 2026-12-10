// Service abstraction layer. All methods are async to mirror the shape of a
// real backend call. Implementations here read from local mock data —
// DEMO MODE — and must be swapped for real API/LLM/RAG calls at integration
// time. No method fabricates an AI result that was not actually computed;
// mock data is clearly sourced from the product spec's sample records.
import {
  PILOT_TENDER,
  TENDER_DOCUMENTS,
  BIDDERS,
  BIDDER_SUBMISSIONS,
  REQUIREMENTS,
  EVIDENCE,
  AUDIT_LOG,
} from '@/mocks/tenderData';
import type { Tender, Bidder } from '@/types/domain';

const DEMO_LATENCY_MS = 220;

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), DEMO_LATENCY_MS));
}

export const tenderService = {
  mode: 'demo' as const,

  async getPilotTender(): Promise<Tender> {
    return delay(PILOT_TENDER);
  },

  async getTenderDocuments() {
    return delay(TENDER_DOCUMENTS);
  },

  async getBidders(): Promise<Bidder[]> {
    return delay(BIDDERS);
  },

  async getBidder(id: string) {
    return delay(BIDDERS.find((b) => b.id === id) ?? null);
  },

  async getBidderSubmissions(bidderId: string) {
    return delay(BIDDER_SUBMISSIONS.filter((s) => s.bidderId === bidderId));
  },

  async getRequirements() {
    return delay(REQUIREMENTS);
  },

  async getEvidence() {
    return delay(EVIDENCE);
  },

  async getAuditLog() {
    return delay(AUDIT_LOG);
  },
};
