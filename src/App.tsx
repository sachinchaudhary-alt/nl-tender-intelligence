import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AppStateProvider } from '@/hooks/useAppState';
import { Overview } from '@/pages/Overview/Overview';
import { TenderWorkspace } from '@/pages/TenderWorkspace/TenderWorkspace';
import { ComplianceMatrix } from '@/pages/ComplianceMatrix/ComplianceMatrix';
import { Supplier360 } from '@/pages/Supplier360/Supplier360';
import { EvidenceMapping } from '@/pages/EvidenceMapping/EvidenceMapping';
import { EvaluationCopilot } from '@/pages/EvaluationCopilot/EvaluationCopilot';
import { DocumentsEvidence } from '@/pages/DocumentsEvidence/DocumentsEvidence';
import { SupplierIntelligence } from '@/pages/SupplierIntelligence/SupplierIntelligence';
import { EvaluationHistory } from '@/pages/EvaluationHistory/EvaluationHistory';
import { Settings } from '@/pages/Settings/Settings';
import { AccessManagement } from '@/pages/AccessManagement/AccessManagement';
import { AuditLogs } from '@/pages/AuditLogs/AuditLogs';

export default function App() {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Overview />} />
            <Route path="/workspace" element={<TenderWorkspace />} />
            <Route path="/evaluation/compliance-matrix" element={<ComplianceMatrix />} />
            <Route path="/evaluation/supplier-360" element={<Supplier360 />} />
            <Route path="/evaluation/evidence-mapping" element={<EvidenceMapping />} />
            <Route path="/copilot" element={<EvaluationCopilot />} />
            <Route path="/documents" element={<DocumentsEvidence />} />
            <Route path="/suppliers" element={<SupplierIntelligence />} />
            <Route path="/history" element={<EvaluationHistory />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/access" element={<AccessManagement />} />
            <Route path="/audit-logs" element={<AuditLogs />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppStateProvider>
  );
}
