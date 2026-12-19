import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  BadgeCheck,
  Download,
  Globe2,
  Home,
  LayoutGrid,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import CountryFlag from './CountryFlag';

export default function MobileBottomBar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { activeCustomer, countries } = useDemo();
  const [sheetOpen, setSheetOpen] = useState(false);

  // Keep /customer, /agent, /admin and /assistant distraction-free with no site bottom dock
  if (
    pathname === '/customer' ||
    pathname.startsWith('/agent') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/assistant')
  ) {
    return null;
  }

  const isVisas =
    pathname.startsWith('/destinations') ||
    pathname.startsWith('/customer/country') ||
    pathname.startsWith('/country');
  const isAI = pathname.startsWith('/assistant');
  const isCustomer = pathname === '/customer';
  const isMoreActive = pathname.startsWith('/how-to-download') || sheetOpen;

  const activeDockKey = isMoreActive
    ? 'more'
    : isVisas
    ? 'visas'
    : isAI
    ? 'ai'
    : isCustomer
    ? 'customer'
    : 'home';

  const handleGo = (to) => {
    setSheetOpen(false);
    navigate(to);
  };

  return (
    <>
      {/* NATIVE MOBILE BOTTOM-SHEET DRAWER (Portals, Quick Countries, Download App) */}
      {sheetOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-[#062b73]/45 backdrop-blur-sm md:hidden">
          <div
            className="flex-1"
            onClick={() => setSheetOpen(false)}
            aria-hidden="true"
          />
          <div className="rounded-t-[15px] border-t border-[#d6e4ff] bg-white px-[15px] pb-6 pt-3 shadow-[0_-16px_48px_rgba(8,71,186,0.2)]">
            {/* Grab Handle */}
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300" />

            <div className="flex items-center justify-between border-b border-[#e4ecfa] pb-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.png"
                  alt="VISAIGO"
                  className="h-7 w-auto object-contain"
                />
                <span className="rounded-xl bg-[#eef4ff] px-2 py-0.5 text-[10px] text-[#0847BA]">
                  App Menu
                </span>
              </div>
              <button
                onClick={() => setSheetOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f6f9ff] text-slate-600 hover:bg-slate-200 cursor-pointer"
                aria-label="Close app menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Traveler Quick Links */}
            <p className="mt-4 text-[10px] uppercase tracking-wider text-slate-400">
              Traveler Services
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                onClick={() => handleGo('/customer')}
                className="flex flex-col items-start justify-between rounded-2xl border border-[#d6e4ff] bg-[#eef4ff] p-3 text-left cursor-pointer"
              >
                <div className="flex w-full items-center justify-between">
                  <UserCheck className="h-4 w-4 text-[#0847BA]" />
                  {activeCustomer?.verificationStatus === 'verified' && (
                    <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                  )}
                </div>
                <span className="mt-2 text-xs text-[#0847BA]">Customer Portal</span>
                <span className="text-[10px] text-slate-500">Country Pass & Visas</span>
              </button>

              <button
                onClick={() => handleGo('/assistant')}
                className="flex flex-col items-start justify-between rounded-2xl border border-[#FFE1B8] bg-[#FFF6EA] p-3 text-left cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[#FE9203]" />
                <span className="mt-2 text-xs text-slate-900">AI Visa Assistant</span>
                <span className="text-[10px] text-slate-500">24/7 Visa Guidance</span>
              </button>
            </div>

            {/* Quick Country Shortcuts */}
            <p className="mt-4 text-[10px] uppercase tracking-wider text-slate-400">
              Quick Country Visas
            </p>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
              {countries.slice(0, 5).map((c) => (
                <button
                  key={c.id}
                  onClick={() => handleGo(`/customer/country/${c.id}`)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#e4ecfa] bg-[#f6f9ff] px-3 py-2 text-xs text-slate-800 cursor-pointer"
                >
                  <CountryFlag country={c} size="xs" />
                  <span>{c.name}</span>
                  <ArrowUpRight className="h-3 w-3 text-[#0847BA]" />
                </button>
              ))}
            </div>

            {/* Download App & Destinations */}
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#e4ecfa] pt-3">
              <button
                onClick={() => handleGo('/how-to-download')}
                className="btn-brand-blue flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-[#FE9203]" />
                <span>How to Download</span>
              </button>
              <button
                onClick={() => handleGo('/destinations')}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-[#f6f9ff] py-2.5 text-xs text-slate-700 cursor-pointer"
              >
                <Globe2 className="h-3.5 w-3.5 text-[#0847BA]" />
                <span>All Countries</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SLIM EXPANDABLE PILL MOBILE DOCK */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-[15px] pb-[calc(12px+env(safe-area-inset-bottom,0px))] md:hidden">
        <nav
          aria-label="Mobile app navigation"
          className="pointer-events-auto mx-auto flex max-w-md items-center justify-between gap-1 rounded-[15px] border border-[#d6e4ff]/90 bg-white/95 p-1.5 shadow-[0_12px_36px_rgba(8,71,186,0.18)] backdrop-blur-xl"
        >
          {/* 1. Home */}
          <Link
            to="/"
            onClick={() => setSheetOpen(false)}
            aria-label="Home"
            className={`flex h-10 items-center justify-center rounded-[15px] text-xs font-medium transition-all duration-300 ${
              activeDockKey === 'home'
                ? 'flex-1 gap-2 bg-[#0847BA] px-3.5 text-white shadow-sm'
                : 'w-11 shrink-0 text-[#5d6270] hover:bg-[#eef4ff] hover:text-[#0847BA]'
            }`}
          >
            <Home
              className={`h-4 w-4 shrink-0 ${
                activeDockKey === 'home' ? 'text-[#FE9203]' : ''
              }`}
            />
            {activeDockKey === 'home' && <span className="truncate">Home</span>}
          </Link>

          {/* 2. Visas / Countries */}
          <Link
            to="/destinations"
            onClick={() => setSheetOpen(false)}
            aria-label="Visas"
            className={`flex h-10 items-center justify-center rounded-[15px] text-xs font-medium transition-all duration-300 ${
              activeDockKey === 'visas'
                ? 'flex-1 gap-2 bg-[#0847BA] px-3.5 text-white shadow-sm'
                : 'w-11 shrink-0 text-[#5d6270] hover:bg-[#eef4ff] hover:text-[#0847BA]'
            }`}
          >
            <Globe2
              className={`h-4 w-4 shrink-0 ${
                activeDockKey === 'visas' ? 'text-[#FE9203]' : ''
              }`}
            />
            {activeDockKey === 'visas' && <span className="truncate">Visas</span>}
          </Link>

          {/* 3. AI Assistant */}
          <Link
            to="/assistant"
            onClick={() => setSheetOpen(false)}
            aria-label="AI Assistant"
            className={`flex h-10 items-center justify-center rounded-[15px] text-xs font-medium transition-all duration-300 ${
              activeDockKey === 'ai'
                ? 'flex-1 gap-2 bg-[#FE9203] px-3.5 text-white shadow-sm'
                : 'w-11 shrink-0 text-[#0847BA] hover:bg-[#FFF6EA] hover:text-[#FE9203]'
            }`}
          >
            <Sparkles
              className={`h-4 w-4 shrink-0 ${
                activeDockKey === 'ai' ? 'text-white' : 'text-[#FE9203]'
              }`}
            />
            {activeDockKey === 'ai' && <span className="truncate">AI Help</span>}
          </Link>

          {/* 4. Customer Portal */}
          <Link
            to="/customer"
            onClick={() => setSheetOpen(false)}
            aria-label="Portal"
            className={`relative flex h-10 items-center justify-center rounded-[15px] text-xs font-medium transition-all duration-300 ${
              activeDockKey === 'customer'
                ? 'flex-1 gap-2 bg-[#0847BA] px-3.5 text-white shadow-sm'
                : 'w-11 shrink-0 text-[#5d6270] hover:bg-[#eef4ff] hover:text-[#0847BA]'
            }`}
          >
            <div className="relative shrink-0">
              <UserCheck
                className={`h-4 w-4 ${
                  activeDockKey === 'customer' ? 'text-[#FE9203]' : ''
                }`}
              />
              {activeCustomer?.verificationStatus === 'verified' && (
                <span className="absolute -right-1 -top-0.5 h-2 w-2 rounded-[15px] bg-emerald-500 ring-1 ring-white" />
              )}
            </div>
            {activeDockKey === 'customer' && <span className="truncate">Portal</span>}
          </Link>

          {/* 5. Menu Sheet */}
          <button
            type="button"
            onClick={() => setSheetOpen((o) => !o)}
            aria-label="Menu"
            className={`flex h-10 items-center justify-center rounded-[15px] text-xs font-medium transition-all duration-300 cursor-pointer ${
              activeDockKey === 'more'
                ? 'flex-1 gap-2 bg-[#FE9203] px-3.5 text-white shadow-sm'
                : 'w-11 shrink-0 text-[#5d6270] hover:bg-[#eef4ff] hover:text-[#0847BA]'
            }`}
          >
            <LayoutGrid className="h-4 w-4 shrink-0" />
            {activeDockKey === 'more' && <span className="truncate">Menu</span>}
          </button>
        </nav>
      </div>
    </>
  );
}
