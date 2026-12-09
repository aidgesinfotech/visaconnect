import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Download,
  Landmark,
  Menu,
  Plane,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import CountryFlag from './CountryFlag';

export default function Navbar() {
  const { activeCustomer, countries, siteSettings } = useDemo();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [countriesMenuOpen, setCountriesMenuOpen] = useState(false);
  const [servicesMenuOpen, setServicesMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (prefix) =>
    prefix === '/' ? location.pathname === '/' : location.pathname.startsWith(prefix);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-[15px] pt-3 md:px-[30px]">
      {/* Floating Transparent Blurred Glass Pill Navbar (Pinned Sticky on Scroll) */}
      <div
        className={`mx-auto flex h-[64px] w-full max-w-[1440px] items-center justify-between gap-4 rounded-[15px] border px-3.5 transition-all duration-300 backdrop-blur-2xl sm:px-5 ${
          scrolled
            ? 'border-white/80 bg-white/75 shadow-[0_14px_38px_rgba(10,10,11,0.10)] ring-1 ring-[#0a0a0b]/5'
            : 'border-white/65 bg-white/55 shadow-[0_8px_28px_rgba(10,10,11,0.05)] ring-1 ring-[#0a0a0b]/5'
        }`}
      >
        {/* Brand Logo directly on translucent glass */}
        <Link
          to="/"
          className="flex shrink-0 items-center rounded-[15px] px-1.5 py-1 transition hover:scale-[1.02]"
        >
          <img
            src={siteSettings?.logoUrl || '/logo.png'}
            alt={siteSettings?.brandName || 'VISAIGO'}
            className="h-7 w-auto object-contain sm:h-8"
          />
        </Link>

        {/* Center Navigation Links */}
        <nav className="hidden items-center gap-1 xl:flex">
          <div
            className="relative"
            onMouseEnter={() => setCountriesMenuOpen(true)}
            onMouseLeave={() => setCountriesMenuOpen(false)}
          >
            <Link
              to="/destinations"
              className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-[13px] transition ${
                isActive('/destinations')
                  ? 'bg-[#0847BA]/10 text-[#0847BA]'
                  : 'text-[#3a3a42] hover:bg-[#0847BA]/8 hover:text-[#0847BA]'
              }`}
            >
              <span>Destinations</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition ${countriesMenuOpen ? 'rotate-180' : ''}`}
              />
            </Link>

            {countriesMenuOpen && (
              <div className="absolute left-0 top-full pt-3">
                <div className="w-[460px] rounded-2xl border border-[#e7e8ec] bg-white/95 p-4 shadow-[0_24px_48px_-12px_rgba(10,10,11,0.16)] backdrop-blur-xl">
                  <div className="mb-3 flex items-center justify-between border-b border-[#f0f1f4] pb-2.5">
                    <span className="text-[11px] uppercase tracking-wider text-[#5d6270]">
                      Popular Jurisdictions
                    </span>
                    <Link
                      to="/destinations"
                      onClick={() => setCountriesMenuOpen(false)}
                      className="text-xs text-[#0847BA] hover:underline"
                    >
                      View All {countries.length || 195} →
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {countries.slice(0, 6).map((c) => (
                      <Link
                        key={c.id}
                        to={`/customer/country/${c.id}`}
                        onClick={() => setCountriesMenuOpen(false)}
                        className="flex items-center justify-between rounded-xl border border-[#e7e8ec] bg-[#f6f7f9] px-3 py-2.5 transition hover:border-[#0847BA] hover:bg-[#eaf1ff]/50"
                      >
                        <div className="flex items-center gap-2.5">
                          <CountryFlag country={c} size="md" />
                          <div>
                            <p className="text-xs text-[#0a0a0b]">{c.name}</p>
                            <p className="text-[10px] text-[#5d6270]">{c.avgProcessing}</p>
                          </div>
                        </div>
                        <span className="text-[10px] text-emerald-700">{c.approvalRate}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div
            className="relative"
            onMouseEnter={() => setServicesMenuOpen(true)}
            onMouseLeave={() => setServicesMenuOpen(false)}
          >
            <button
              type="button"
              className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-[13px] transition cursor-pointer ${
                isActive('/student-loan-agents') || isActive('/passport-agents') || isActive('/flight-ticket-agents') || isActive('/specialists')
                  ? 'bg-[#0847BA]/10 text-[#0847BA]'
                  : 'text-[#3a3a42] hover:bg-[#0847BA]/8 hover:text-[#0847BA]'
              }`}
            >
              <span>Specialist Desks</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition ${servicesMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {servicesMenuOpen && (
              <div className="absolute left-0 top-full pt-3">
                <div className="w-[330px] space-y-2 rounded-2xl border border-[#e7e8ec] bg-white/95 p-3 shadow-[0_24px_48px_-12px_rgba(10,10,11,0.16)] backdrop-blur-xl">
                  <Link
                    to="/student-loan-agents"
                    onClick={() => setServicesMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl border border-[#e7e8ec] bg-[#f8fafc] p-3 transition hover:border-emerald-400 hover:bg-emerald-50/60"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                      <Landmark className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-medium text-[#0a0a0b]">Student Loan Agents</p>
                      <p className="text-[10px] text-[#5d6270]">100% Free Education Loan Specialists</p>
                    </div>
                  </Link>
                  <Link
                    to="/passport-agents"
                    onClick={() => setServicesMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl border border-[#e7e8ec] bg-[#f8fafc] p-3 transition hover:border-[#FE9203] hover:bg-orange-50/60"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-[#FE9203]">
                      <ShieldCheck className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-medium text-[#0a0a0b]">Passport Agents</p>
                      <p className="text-[10px] text-[#5d6270]">Tatkal, Fresh, Renewal &amp; PCC Desk</p>
                    </div>
                  </Link>
                  <Link
                    to="/flight-ticket-agents"
                    onClick={() => setServicesMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl border border-[#e7e8ec] bg-[#f8fafc] p-3 transition hover:border-purple-400 hover:bg-purple-50/60"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                      <Plane className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-medium text-[#0a0a0b]">Flight Ticket Agents</p>
                      <p className="text-[10px] text-[#5d6270]">Student Fares &amp; Embassy Itineraries</p>
                    </div>
                  </Link>
                </div>
              </div>
            )}
          </div>

          <a
            href="/#how-it-works"
            className="rounded-xl px-3.5 py-2 text-[13px] text-[#3a3a42] transition hover:bg-[#0847BA]/8 hover:text-[#0847BA]"
          >
            How it works
          </a>
          <a
            href="/#visa-categories"
            className="rounded-xl px-3.5 py-2 text-[13px] text-[#3a3a42] transition hover:bg-[#0847BA]/8 hover:text-[#0847BA]"
          >
            Visa Types
          </a>
          <Link
            to="/assistant"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] transition ${
              isActive('/assistant')
                ? 'bg-[#FE9203] text-white shadow-sm'
                : 'text-[#3a3a42] hover:bg-[#0847BA]/8 hover:text-[#0847BA]'
            }`}
          >
            <Sparkles
              className={`h-3.5 w-3.5 ${
                isActive('/assistant') ? 'text-white' : 'text-[#FE9203]'
              }`}
            />
            <span>AI Assistant</span>
          </Link>
          <Link
            to="/how-to-download"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] transition ${
              isActive('/how-to-download')
                ? 'bg-[#0847BA]/10 text-[#0847BA]'
                : 'text-[#3a3a42] hover:bg-[#0847BA]/8 hover:text-[#0847BA]'
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Get App</span>
          </Link>
        </nav>

        {/* Right: Single Customer Portal CTA */}
        <div className="hidden items-center md:flex">
          <Link
            to="/customer"
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium transition ${
              isActive('/customer')
                ? 'bg-[#0847BA] text-white shadow-sm'
                : 'btn-brand-orange'
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>{activeCustomer ? activeCustomer.name.split(' ')[0] : 'Customer Portal'}</span>
            {activeCustomer && (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            )}
          </Link>
        </div>

        {/* Mobile Right Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            to="/customer"
            className="rounded-xl bg-[#0847BA] px-3 py-1.5 text-[11px] text-white shadow-sm"
          >
            Sign in
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-xl border border-[#e7e8ec] bg-white/75 p-2 text-[#0a0a0b] backdrop-blur-md"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Floating Transparent Blurred Glass Mobile Drawer */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-[1440px] rounded-[15px] border border-white/80 bg-white/85 p-4 text-[#0a0a0b] shadow-2xl ring-1 ring-[#0a0a0b]/5 backdrop-blur-2xl md:hidden">
          <div className="flex flex-col gap-2">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm text-[#3a3a42] hover:bg-[#eaf1ff]/70 hover:text-[#0847BA]"
            >
              Home Overview
            </Link>
            <Link
              to="/destinations"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm text-[#3a3a42] hover:bg-[#eaf1ff]/70 hover:text-[#0847BA]"
            >
              All {countries.length || 195} Countries
            </Link>
            <Link
              to="/student-loan-agents"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm text-[#3a3a42] hover:bg-emerald-50 hover:text-emerald-700"
            >
              Student Loan Agents (Free)
            </Link>
            <Link
              to="/passport-agents"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm text-[#3a3a42] hover:bg-orange-50 hover:text-[#FE9203]"
            >
              Passport Agents (Free)
            </Link>
            <Link
              to="/flight-ticket-agents"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm text-[#3a3a42] hover:bg-purple-50 hover:text-purple-700"
            >
              Flight Ticket Agents (Free)
            </Link>
            <Link
              to="/assistant"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl bg-[#FFF6EA]/90 px-3.5 py-2.5 text-sm text-[#0a0a0b]"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#FE9203]" /> AI Immigration Assistant
              </span>
              <span className="text-[11px] text-[#FE9203]">Voice & Chat</span>
            </Link>
            <Link
              to="/how-to-download"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm text-[#3a3a42] hover:bg-[#eaf1ff]/70 hover:text-[#0847BA]"
            >
              How to Download App
            </Link>
            <Link
              to="/customer"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl bg-[#0847BA] px-3.5 py-2.5 text-sm text-white"
            >
              <span className="flex items-center gap-2">
                <UserCheck className="h-4 w-4" /> Customer Portal
              </span>
              <span className="text-xs text-blue-100">Country Pass & Visas</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
