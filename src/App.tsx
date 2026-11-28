import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { LangProvider } from './context/LangContext';
import { FirebaseProvider } from './context/FirebaseContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './pages/LandingPage';
import { FarmerWorkspace } from './components/FarmerWorkspace';
import { AdminConsolePage } from './pages/AdminConsolePage';
import {
  AuditPage,
  DataGovernancePage,
  SecurityPage,
  ArchitecturePage,
  PresentationPage,
  PitchDeckPage,
} from './pages/DocsPages';

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#1B241E] flex flex-col items-center justify-center p-6 text-center space-y-4">
      <h1 className="font-display text-3xl font-bold">Page Not Found</h1>
      <p className="text-sm text-[#57635A]">
        Return to the KRISHISATHI AI homepage or open the ready-to-use Farmer Demo.
      </p>
      <div className="flex gap-3">
        <Link to="/" className="px-4 py-2 bg-[#15613B] text-white rounded-lg text-sm font-medium">
          Home (/)
        </Link>
        <Link to="/demo-user" className="px-4 py-2 border border-stone-300 bg-white rounded-lg text-sm font-medium">
          Farmer Demo (/demo-user)
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <LangProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/app" element={<FarmerWorkspace mode="live" />} />
              <Route path="/demo-user" element={<FarmerWorkspace mode="demo" />} />
              <Route path="/demo-admin" element={<AdminConsolePage mode="demo" />} />
              <Route path="/admin" element={<AdminConsolePage mode="live" />} />
              <Route path="/audit" element={<AuditPage />} />
              <Route path="/data" element={<DataGovernancePage />} />
              <Route path="/security" element={<SecurityPage />} />
              <Route path="/architecture" element={<ArchitecturePage />} />
              <Route path="/presentation" element={<PresentationPage />} />
              <Route path="/pitchdeck" element={<PitchDeckPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </LangProvider>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
