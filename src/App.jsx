import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { DemoProvider } from './context/DemoContext';
import Navbar from './components/Navbar';
import MobileBottomBar from './components/MobileBottomBar';
import Footer from './components/Footer';
import ToastBanner from './components/ToastBanner';
import WhatsAppModal from './components/WhatsAppModal';
import LandingPage from './pages/LandingPage';

const CustomerPortal = lazy(() => import('./pages/CustomerPortal'));
const CountryDetailPage = lazy(() => import('./pages/CountryDetailPage'));
const AgentPortal = lazy(() => import('./pages/AgentPortal'));
const AdminPortal = lazy(() => import('./pages/AdminPortal'));
const HowToDownloadPage = lazy(() => import('./pages/HowToDownloadPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#f4f7fb] text-xs text-slate-500">
      Loading workspace...
    </div>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7fb] text-slate-900">
      {!isAdminRoute && <Navbar />}
      <main className="flex-1 mobile-safe-bottom md:pb-0">
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/customer" element={<CustomerPortal />} />
            <Route path="/customer/country/:countryId" element={<CountryDetailPage />} />
            <Route path="/agent" element={<AgentPortal />} />
            <Route path="/admin" element={<AdminPortal />} />
            <Route path="/how-to-download" element={<HowToDownloadPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      {!isAdminRoute && <Footer />}
      <MobileBottomBar />
      <ToastBanner />
      <WhatsAppModal />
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
