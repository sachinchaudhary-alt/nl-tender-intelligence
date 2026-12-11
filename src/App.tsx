import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { PrototypeProvider } from "./prototype/State";
import { Shell, SignIn, TenderHome } from "./prototype/Workspace";
import { DraftTender } from "./prototype/DraftTender";
import { Documents } from "./prototype/Documents";
import { EvidenceSource } from "./prototype/EvidenceSource";
import { Evaluation } from "./prototype/Evaluation";
import { ReviewEvaluation } from "./prototype/ReviewEvaluation";
import { ThemeProvider } from "./prototype/Theme";
import { LiveTenderDocuments, LiveDemoEvaluation } from "./prototype/LiveTenders";
import { ButtonHelp } from "./prototype/ButtonHelp";
export default function App() {
  return (
    <ThemeProvider><PrototypeProvider>
      <BrowserRouter>
        <ButtonHelp />
        <Routes>
          <Route path="/tenders/:id/evidence/:findingId" element={<EvidenceSource />} />
          <Route path="/sign-in" element={<SignIn />} />
          <Route element={<Shell />}>
            <Route path="/tenders" element={<TenderHome />} />
            <Route path="/live-tenders/:id/documents" element={<LiveTenderDocuments />} />
            <Route path="/live-tenders/:id/demo-evaluation" element={<LiveDemoEvaluation />} />
            <Route path="/review-evaluation" element={<ReviewEvaluation />} />
            <Route path="/tenders/:id/draft" element={<DraftTender />} />
            <Route path="/tenders/:id/documents" element={<Documents />} />
            <Route path="/tenders/:id/evaluation" element={<Evaluation />} />
          </Route>
          <Route path="*" element={<Navigate to="/tenders" replace />} />
        </Routes>
      </BrowserRouter>
    </PrototypeProvider></ThemeProvider>
  );
}
