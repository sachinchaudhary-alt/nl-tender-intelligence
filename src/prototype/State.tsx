import { useState, type ReactNode } from "react";
import { PrototypeContext } from "./StateContext";
import { useLiveTenders } from "./useLiveTenders";
import type { ReviewSession } from "./ReviewEvaluation";
import {
  initialDraft,
  tenders,
  type Role,
  type Tender,
  type Stage,
  type DraftState,
  type SelectedFile,
  type Decision,
} from "./data";
function usePrototypeState() {
  const [role, setRole] = useState<Role>("Admin");
  const [signedIn, setSignedIn] = useState(false);
  const liveTenders = useLiveTenders(signedIn);
  const [items, setItems] = useState<Tender[]>(tenders);
  const [tenderHomeStage, setTenderHomeStage] = useState<Stage | "All tenders">("All tenders");
  const [tenderHomeQuery, setTenderHomeQuery] = useState("");
  const [tenderView, setTenderView] = useState<"table" | "cards">("table");
  const [drafts, setDrafts] = useState<Record<string, DraftState>>({
    meters: initialDraft,
    conductors: {
      ...initialDraft,
      title: "Aluminium conductors (ACSR)",
      quantity: "",
      references: [],
    },
  });
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [reviewSessions, setReviewSessions] = useState<Record<string, ReviewSession>>({});
  const [reviewTenderId, setReviewTenderId] = useState("");
  const [decisions, setDecisions] = useState<Decision[]>([]);
  return {
    role,
    setRole,
    signedIn,
    liveTenders,
    setSignedIn,
    items,
    setItems,
    tenderHomeStage,
    setTenderHomeStage,
    tenderHomeQuery,
    setTenderHomeQuery,
    tenderView,
    setTenderView,
    drafts,
    setDrafts,
    files,
    reviewSessions,
    setReviewSessions,
    reviewTenderId,
    setReviewTenderId,
    setFiles,
    decisions,
    setDecisions,
    canEdit: role !== "Committee viewer",
  };
}
export type PrototypeState = ReturnType<typeof usePrototypeState>;
export function PrototypeProvider({ children }: { children: ReactNode }) {
  return (
    <PrototypeContext.Provider value={usePrototypeState()}>
      {children}
    </PrototypeContext.Provider>
  );
}
