import type { DraftState, Stage, Tender } from "./data";

type Signal = { text: string; tone: "info" | "success" | "review" | "danger" | "neutral"; icon: string };
export function getTileSignals(items: Tender[], drafts: Record<string, DraftState>, today: string): Record<Stage | "All tenders", Signal> {
  const inStage = (stage: Stage) => items.filter((item) => item.stage === stage);
  const active = items.filter((item) => item.stage !== "Decided").length;
  const incomplete = inStage("Draft").filter((item) => {
    const draft = drafts[item.id];
    return !draft || !draft.title.trim() || !draft.quantity.trim() || !draft.references.length;
  }).length;
  const pendingDrafts = inStage("Draft").filter((item) => !drafts[item.id]?.approved).length;
  const open = inStage("Open for bids");
  const day = Date.parse(`${today}T00:00:00Z`);
  const deadlines = open.flatMap((item) => {
    if (!item.closingDate) return [];
    const days = (Date.parse(`${item.closingDate}T00:00:00Z`) - day) / 86400000;
    return Number.isFinite(days) ? [days] : [];
  });
  const overdue = deadlines.filter((days) => days < 0).length;
  const soon = deadlines.filter((days) => days >= 0 && days <= 7).length;
  const unknown = open.length - deadlines.length;
  let closing: Signal = { text: "No open tenders", tone: "neutral", icon: "clock" };
  if (overdue) closing = { text: `${overdue} past closing date`, tone: "danger", icon: "clock" };
  else if (soon) closing = { text: `${soon} closing within 7 days`, tone: "review", icon: "clock" };
  else if (deadlines.length) closing = { text: `Next close in ${Math.min(...deadlines)} days`, tone: "info", icon: "clock" };
  else if (open.length) closing = { text: "Closing dates unavailable", tone: "neutral", icon: "clock" };
  if (unknown && deadlines.length) closing.text += ` · ${unknown} date unavailable`;
  const evaluating = inStage("Evaluating").length;
  const decided = inStage("Decided").length;
  return {
    "All tenders": { text: `${active} active in workspace`, tone: active ? "info" : "neutral", icon: "right" },
    Draft: { text: incomplete ? `${incomplete} with details missing` : pendingDrafts ? `${pendingDrafts} awaiting approval` : "No draft approvals pending", tone: incomplete || pendingDrafts ? "review" : "neutral", icon: incomplete ? "edit" : "task" },
    "Open for bids": closing,
    Evaluating: { text: evaluating ? `${evaluating} awaiting tender review` : "No tenders awaiting review", tone: evaluating ? "review" : "neutral", icon: "task" },
    Decided: { text: `${decided} committee ${decided === 1 ? "outcome" : "outcomes"} recorded`, tone: decided ? "success" : "neutral", icon: "check" },
  };
}
