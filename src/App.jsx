import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { DemoProvider } from './context/DemoContext';
import Navbar from './components/Navbar';
import MobileBottomBar from './components/MobileBottomBar';
import FloatingAssistantButton from './components/FloatingAssistantButton';
import Footer from './components/Footer';
import ToastBanner from './components/ToastBanner';
import WhatsAppModal from './components/WhatsAppModal';
import LandingPage from './pages/LandingPage';

const CustomerPortal = lazy(() => import('./pages/CustomerPortal'));
const CountryDetailPage = lazy(() => import('./pages/CountryDetailPage'));
const DestinationsPage = lazy(() => import('./pages/DestinationsPage'));
const AssistantPage = lazy(() => import('./pages/AssistantPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const AgentPortal = lazy(() => import('./pages/AgentPortal'));
const AdminPortal = lazy(() => import('./pages/AdminPortal'));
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
    pathname === '/customer' ||
    pathname.startsWith('/agent') ||
    pathname.startsWith('/admin');
  const isAssistantRoute = pathname.startsWith('/assistant');

  const isHomeRoute = pathname === '/';

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      {!isStandalonePortal && (
        <div className={isAssistantRoute ? 'hidden md:block' : ''}>
          <Navbar />
        </div>
      )}
      <main
        className={`flex-1 ${
          !isStandalonePortal && !isHomeRoute
            ? isAssistantRoute
              ? 'md:pt-[76px]'
              : 'pt-[76px]'
            : ''
        } ${
          isStandalonePortal || isAssistantRoute ? 'pb-0' : 'mobile-safe-bottom md:pb-0'
        }`}
      >
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/student-loan-agents" element={<ServiceCategoryPage category="student_loan" />} />
            <Route path="/passport-agents" element={<ServiceCategoryPage category="passport" />} />
            <Route path="/flight-ticket-agents" element={<ServiceCategoryPage category="flight_ticket" />} />
            <Route path="/specialists/:agentId" element={<SpecialistDetailPage />} />
            <Route path="/agents/:agentId" element={<SpecialistDetailPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/customer" element={<CustomerPortal />} />
            <Route path="/customer/country/:countryId" element={<CountryDetailPage />} />
            <Route path="/country/:countryId" element={<CountryDetailPage />} />
            <Route path="/agent" element={<AgentPortal />} />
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
      <FloatingAssistantButton />
      <MobileBottomBar />
      <ToastBanner />
      <WhatsAppModal />
    </div>
  );
}

function RouteFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#f6f9ff] text-xs text-slate-500">
      Loading VISAIGO workspace...
    </div>
  );
}

export default function App() {
  return (
    <DemoProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AppShell />
      </BrowserRouter>
    </DemoProvider>
  );
}
