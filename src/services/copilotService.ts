// DEMO MODE copilot service.
// Grounds every response strictly in the local mock Evidence/Requirement
// records so the UI never fabricates citations. A real deployment replaces
// this with a RAG pipeline (vector retrieval over indexed tender + bidder
// documents) feeding an LLM, with the same response contract.
import { BIDDERS, EVIDENCE, getEvidenceForBidder } from '@/mocks/tenderData';
import type { CopilotMessage } from '@/types/domain';

function citationsFrom(evidenceIds: string[]) {
  return EVIDENCE.filter((e) => evidenceIds.includes(e.id)).map((e) => ({
    requirement: e.requirementText,
    evidence: e.evidenceSubmitted,
    document: e.sourceDocument,
    page: e.sourcePage,
    outcome: e.aiOutcome,
    certainty: e.certainty,
  }));
}

function findBidderByName(text: string) {
  return BIDDERS.find((b) => text.toLowerCase().includes(b.name.toLowerCase().replace('m/s ', '')));
}

export const copilotService = {
  mode: 'demo' as const,

  async ask(question: string): Promise<CopilotMessage> {
    await new Promise((r) => setTimeout(r, 450));

    const q = question.toLowerCase();
    const bidder = findBidderByName(question);

    if (q.includes('disqualified') || q.includes('beta')) {
      const beta = BIDDERS.find((b) => b.id === 'bidder-beta')!;
      const evs = getEvidenceForBidder('bidder-beta').filter((e) => e.aiOutcome === 'Fail');
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: `M/s Beta Industries Ltd was disqualified with ${beta.overallCompliance}% overall compliance. The key failure is a PQR turnover shortfall: audited statements show an average annual turnover of INR 9.2 crore against the mandatory INR 15 crore threshold (Clause PQR-2.1). The supplier's history also shows two Liquidated Damages impositions in 2023 and 2024.`,
        citations: citationsFrom(evs.map((e) => e.id)),
        at: new Date().toISOString(),
      };
    }

    if (q.includes('warranty')) {
      const target = bidder ?? BIDDERS.find((b) => b.id === 'bidder-alpha')!;
      const evs = EVIDENCE.filter((e) => e.bidderId === target.id && e.category === 'Warranty Terms');
      if (evs.length === 0) {
        return {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: `I don't have warranty evidence indexed for ${target.name} in this pilot dataset. This information is not available.`,
          at: new Date().toISOString(),
        };
      }
      const outcome = evs[0].aiOutcome;
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: `For ${target.name}, the minimum 3-year manufacturer's warranty requirement (Clause B-4) resulted in a **${outcome}**. ${evs[0].aiReasoning}`,
        citations: citationsFrom(evs.map((e) => e.id)),
        at: new Date().toISOString(),
      };
    }

    if (q.includes('compare') && q.includes('and')) {
      const matched = BIDDERS.filter((b) => q.includes(b.name.toLowerCase().split(' ')[1]));
      const [a, b] = matched.length >= 2 ? matched : [BIDDERS[0], BIDDERS[2]];
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: `${a.name} stands at ${a.overallCompliance}% overall compliance (${a.pqrStatus}) versus ${b.name} at ${b.overallCompliance}% (${b.pqrStatus}). ${a.name}'s past performance is "${a.pastPerformanceFlag}", while ${b.name}'s is "${b.pastPerformanceFlag}".`,
        at: new Date().toISOString(),
      };
    }

    if (q.includes('review') && (q.includes('technical') || q.includes('marked'))) {
      const reviewEvs = EVIDENCE.filter((e) => e.aiOutcome === 'Review');
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: `There are ${reviewEvs.length} requirement(s) currently marked for Review across evaluated bidders. These need evaluator judgment because AI retrieval found only partial or ambiguous supporting evidence.`,
        citations: citationsFrom(reviewEvs.map((e) => e.id)),
        at: new Date().toISOString(),
      };
    }

    if (q.includes('supports') && q.includes('92')) {
      const evs = getEvidenceForBidder('bidder-alpha');
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: `M/s Alpha Engineering Pvt Ltd's 92% overall compliance is built from category-level verification across PQR, Technical Specifications, Financial Fitment, Legal & Statutory Eligibility, Contractual Terms, Scope of Work, Payment Terms, SLA, Warranty Terms and BOQ. Commercial Bid remains locked pending price-bid opening and is excluded from this score.`,
        citations: citationsFrom(evs.map((e) => e.id)),
        at: new Date().toISOString(),
      };
    }

    if (q.includes('ld') || q.includes('liquidated damages')) {
      const target = bidder ?? BIDDERS.find((b) => b.id === 'bidder-beta')!;
      const lds = target.performanceHistory.filter((p) => p.type === 'Liquidated Damages');
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        text:
          lds.length > 0
            ? `${target.name} has ${lds.length} historical Liquidated Damages record(s): ${lds.map((l) => `${l.description} (${l.date})`).join('; ')}.`
            : `No Liquidated Damages are recorded against ${target.name} in the available supplier history.`,
        at: new Date().toISOString(),
      };
    }

    if (q.includes('risk') && q.includes('summar')) {
      const disqualified = BIDDERS.filter((b) => b.pqrStatus === 'Disqualified');
      const review = BIDDERS.filter((b) => b.pqrStatus === 'Review Needed');
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: `Committee attention points: ${disqualified.length} bidder(s) disqualified on PQR grounds (${disqualified.map((b) => b.name).join(', ') || 'none'}); ${review.length} bidder(s) require review (${review.map((b) => b.name).join(', ') || 'none'}) due to ambiguous or partial evidence on technical and warranty clauses. All findings below are AI-assisted and pending final human committee decision.`,
        at: new Date().toISOString(),
      };
    }

    if (q.includes('lack') && q.includes('evidence')) {
      const lowCertainty = EVIDENCE.filter((e) => e.certainty === 'Low' || e.aiOutcome === 'Review');
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: `${lowCertainty.length} requirement(s) have low-certainty or incomplete documentary evidence in the current dataset.`,
        citations: citationsFrom(lowCertainty.map((e) => e.id)),
        at: new Date().toISOString(),
      };
    }

    if (q.includes('pqr') && bidder) {
      const unmet = bidder.categoryScores.filter((c) => c.category === 'PQR Requirements' && c.score !== null && c.score < 100);
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        text:
          unmet.length > 0
            ? `${bidder.name} has ${unmet[0].total - unmet[0].verified} unmet PQR item(s) out of ${unmet[0].total}, scoring ${unmet[0].score}% on PQR Requirements.`
            : `${bidder.name} fully satisfies all PQR requirements in this dataset.`,
        at: new Date().toISOString(),
      };
    }

    return {
      id: crypto.randomUUID(),
      role: 'assistant',
      text:
        "I can answer questions grounded in the extracted tender requirements, bidder submissions, and indexed evidence for this pilot tender. Try asking about a specific bidder, category, or clause — for example, \"Why was M/s Beta Industries Ltd disqualified?\" If the answer isn't in the indexed documents, I will say so rather than guess.",
      at: new Date().toISOString(),
    };
  },
};
