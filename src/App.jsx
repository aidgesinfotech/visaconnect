import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { DemoProvider } from './context/DemoContext';
import Navbar from './components/Navbar';
import MobileBottomBar from './components/MobileBottomBar';
import FloatingAssistantButton from './components/FloatingAssistantButton';
import Footer from './components/Footer';
import ToastBanner from './components/ToastBanner';
import PanelLoader from './components/PanelLoader';
import LandingPage from './pages/LandingPage';
import { VisaVerificationInbox } from './components/VisaVerification';

const CustomerPortal = lazy(() => import('./pages/CustomerPortal'));
const CountryDetailPage = lazy(() => import('./pages/CountryDetailPage'));
const DestinationsPage = lazy(() => import('./pages/DestinationsPage'));
const AssistantPage = lazy(() => import('./pages/AssistantPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const AgentPortal = lazy(() => import('./pages/AgentPortal'));
const AdminPortal = lazy(() => import('./pages/AdminPortal'));
const JoinAsAgentPage = lazy(() => import('./pages/JoinAsAgentPage'));
const HowToDownloadPage = lazy(() => import('./pages/HowToDownloadPage'));
const ServiceCategoryPage = lazy(() => import('./pages/ServiceCategoryPage'));
const SpecialistDetailPage = lazy(() => import('./pages/SpecialistDetailPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const { pathname } = useLocation();
  const isStandalonePortal =
    pathname === '/customer' || pathname === '/customer/visa-verifications' ||
    pathname.startsWith('/agent') ||
    pathname.startsWith('/admin');
  const isAssistantRoute = pathname.startsWith('/assistant');

  const isHomeRoute = pathname === '/';

  return (
    <div className={`flex flex-col bg-[#f3f7fc] text-slate-900 ${isAssistantRoute ? 'h-dvh w-dvw overflow-hidden' : 'min-h-screen'}`}>
      {!isStandalonePortal && <Navbar />}
      <main className={isAssistantRoute ? 'h-full min-h-0 w-full overflow-hidden' : 'flex-1'}>
        <Suspense fallback={isStandalonePortal ? <PanelLoader /> : null}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/student-loan-agents" element={<ServiceCategoryPage category="student_loan" />} />
            <Route path="/passport-agents" element={<ServiceCategoryPage category="passport" />} />
            <Route path="/flight-ticket-agents" element={<ServiceCategoryPage category="flight_ticket" />} />
            <Route path="/visa-verifiers" element={<ServiceCategoryPage category="visa_verifier" />} />
            <Route path="/legal-advisors" element={<ServiceCategoryPage category="legal_advisor" />} />
            <Route path="/specialists/:agentId" element={<SpecialistDetailPage />} />
            <Route path="/agents/:agentId" element={<SpecialistDetailPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/customer" element={<CustomerPortal />} />
            <Route path="/customer/visa-verifications" element={<VisaVerificationInbox role="customer" />} />
            <Route path="/customer/country/:countryId" element={<CountryDetailPage />} />
            <Route path="/country/:countryId" element={<CountryDetailPage />} />
            <Route path="/join-as-agent" element={<JoinAsAgentPage />} />
            <Route path="/agent" element={<AgentPortal />} />
            <Route path="/agent/visa-verifications" element={<VisaVerificationInbox role="agent" />} />
            <Route path="/admin" element={<AdminPortal />} />
            <Route path="/how-to-download" element={<HowToDownloadPage />} />
            <Route path="/privacy" element={<LegalPage type="privacy" />} />
            <Route path="/terms" element={<LegalPage type="terms" />} />
            <Route path="/refunds" element={<LegalPage type="refunds" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      {!isStandalonePortal && !isAssistantRoute && <Footer />}
      {!isStandalonePortal && <FloatingAssistantButton />}
      {!isStandalonePortal && <MobileBottomBar />}
      <ToastBanner />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <DemoProvider>
        <ScrollToTop />
        <AppShell />
      </DemoProvider>
    </BrowserRouter>
  );
}
