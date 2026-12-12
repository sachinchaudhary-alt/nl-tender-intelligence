// Connect demo state, themes and page routes.
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import { PrototypeProvider } from "./prototype/State";
import { SignIn } from "./prototype/SignIn";
import { ThemeProvider } from "./prototype/Theme";
import { ButtonHelp } from "./prototype/ButtonHelp";
const Shell = lazy(() => import("./prototype/Workspace").then((m) => ({ default: m.Shell })));
const TenderHome = lazy(() => import("./prototype/Workspace").then((m) => ({ default: m.TenderHome })));
const DraftTender = lazy(() => import("./prototype/DraftTender").then((m) => ({ default: m.DraftTender })));
const Documents = lazy(() => import("./prototype/Documents").then((m) => ({ default: m.Documents })));
const EvidenceSource = lazy(() => import("./prototype/EvidenceSource").then((m) => ({ default: m.EvidenceSource })));
const Evaluation = lazy(() => import("./prototype/Evaluation").then((m) => ({ default: m.Evaluation })));
const ReviewEvaluation = lazy(() => import("./prototype/ReviewEvaluation").then((m) => ({ default: m.ReviewEvaluation })));
const LiveTenderDocuments = lazy(() => import("./prototype/LiveTenders").then((m) => ({ default: m.LiveTenderDocuments })));
const LiveDemoEvaluation = lazy(() => import("./prototype/LiveTenders").then((m) => ({ default: m.LiveDemoEvaluation })));
// Provide shared state and render the matching route.
export default function App() {
  return (
    <ThemeProvider><PrototypeProvider>
      <BrowserRouter>
        <ButtonHelp />
        <Suspense fallback={<p className="muted" role="status">Loading page…</p>}>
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
        </Suspense>
      </BrowserRouter>
    </PrototypeProvider></ThemeProvider>
  );
}
