import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  ChevronDown,
  Download,
  Globe2,
  Menu,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  UserCheck,
  X,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';

export default function Navbar() {
  const { activeCustomer, activeAgent, isAdminLoggedIn, countries, resetDemo } = useDemo();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [countriesMenuOpen, setCountriesMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (prefix) =>
    prefix === '/' ? location.pathname === '/' : location.pathname.startsWith(prefix);

  const handleReset = () => {
    resetDemo();
    navigate('/');
    setMobileOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-slate-200/90 bg-white/95 shadow-[0_8px_30px_rgb(15,23,42,0.06)] backdrop-blur-xl'
          : 'border-b border-slate-200/70 bg-white/90 backdrop-blur-md'
      }`}
    >
      {/* Top Slim Status & Utility Strip */}
      <div className="bg-[#071126] px-[15px] py-1.5 text-[11px] text-slate-300 md:px-[30px]">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              2026 Visa Advisory Active
            </span>
            <span className="hidden text-slate-600 sm:inline">|</span>
            <span className="hidden text-slate-400 sm:inline">
              Passport Pre-Check • 12 Country Frameworks • WhatsApp Specialist Desk
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/how-to-download"
              className="inline-flex items-center gap-1 font-semibold text-amber-300 transition hover:text-amber-200"
            >
              <Smartphone className="h-3 w-3" />
              <span>Download App</span>
            </Link>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-slate-400 transition hover:text-white cursor-pointer"
              title="Reset preview data"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-[15px] py-3 md:px-[30px]">
        {/* Brand Logo */}
        <Link to="/" className="group flex shrink-0 items-center gap-2.5">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B1D3D] via-[#133163] to-indigo-700 text-amber-400 shadow-md ring-1 ring-blue-900/20 transition group-hover:scale-105">
            <Globe2 className="h-5 w-5" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-extrabold tracking-tight text-[#071126]">
                Visa<span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">Connect</span>
              </span>
              <span className="hidden rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-600 sm:inline-block">
                Global
              </span>
            </div>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Immigration & Advisory
            </span>
          </div>
        </Link>

        {/* Center Navigation Links + Countries Dropdown */}
        <nav className="hidden items-center gap-1 xl:flex">
          <a
            href="/#visa-categories"
            className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Visa Types
          </a>

          {/* Interactive Countries Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setCountriesMenuOpen(true)}
            onMouseLeave={() => setCountriesMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCountriesMenuOpen((o) => !o)}
              className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <span>Countries</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition ${countriesMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {countriesMenuOpen && (
              <div className="absolute left-0 top-full pt-2">
                <div className="w-[460px] rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl ring-1 ring-slate-900/5">
                  <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Top Visa Jurisdictions
                    </span>
                    <a
                      href="/#destinations"
                      onClick={() => setCountriesMenuOpen(false)}
                      className="text-[11px] font-bold text-amber-600 hover:underline"
                    >
                      View All 12 →
                    </a>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {countries.slice(0, 6).map((c) => (
                      <Link
                        key={c.id}
                        to={`/customer/country/${c.id}`}
                        onClick={() => setCountriesMenuOpen(false)}
                        className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 transition hover:border-amber-300 hover:bg-amber-50/50"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-lg">{c.flag}</span>
                          <div>
                            <p className="text-xs font-bold text-slate-900">{c.name}</p>
                            <p className="text-[10px] text-slate-500">{c.avgProcessing}</p>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-700">
                          {c.approvalRate}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <a
            href="/#estimator"
            className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Eligibility
          </a>
          <a
            href="/#case-studies"
            className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Approvals
          </a>
          <Link
            to="/how-to-download"
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold transition ${
              isActive('/how-to-download')
                ? 'bg-amber-50 font-bold text-amber-700'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            <span>How to Download</span>
          </Link>
        </nav>

        {/* Right: Unified Segmented Portal Switcher + Primary CTA */}
        <div className="hidden items-center gap-3 md:flex">
          <div className="flex items-center rounded-2xl bg-slate-100 p-1 ring-1 ring-slate-200/80">
            <Link
              to="/customer"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                isActive('/customer')
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Customer</span>
              {activeCustomer?.verificationStatus === 'verified' && (
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              )}
            </Link>

            <Link
              to="/agent"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                isActive('/agent')
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span>Agent</span>
              {activeAgent?.subscriptionStatus === 'active' && (
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              )}
            </Link>

            <Link
              to="/admin"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                isActive('/admin')
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin</span>
              {isAdminLoggedIn && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
            </Link>
          </div>

          <Link
            to="/customer"
            className="hidden items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-md transition hover:brightness-105 lg:inline-flex"
          >
            <span>Start Visa Check</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Mobile Quick Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            to="/how-to-download"
            className="inline-flex items-center gap-1 rounded-xl bg-amber-100 px-2.5 py-1.5 text-[11px] font-bold text-amber-950"
          >
            <Download className="h-3.5 w-3.5 text-amber-700" /> App
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-700 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-[15px] py-4 md:hidden">
          <div className="flex flex-col gap-2">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Visa Overview
            </Link>
            <Link
              to="/how-to-download"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm font-bold text-amber-950"
            >
              <span className="flex items-center gap-2">
                <Download className="h-4 w-4 text-amber-600" /> How to Download App
              </span>
              <span className="text-[11px] font-semibold text-amber-700">iOS & Android</span>
            </Link>
            <Link
              to="/customer"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-white"
            >
              <span className="flex items-center gap-2">
                <UserCheck className="h-4 w-4" /> Customer Portal
              </span>
              <span className="text-xs text-slate-300">Passport & Visas</span>
            </Link>
            <Link
              to="/agent"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl bg-amber-500 px-3.5 py-2.5 text-sm font-semibold text-slate-950"
            >
              <span className="flex items-center gap-2">
                <Briefcase className="h-4 w-4" /> Agent Portal
              </span>
              <span className="text-xs text-slate-800">Docs, Plan & Leads</span>
            </Link>
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" /> Admin Console
              </span>
              <span className="text-xs text-indigo-100">Approvals & Logs</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
