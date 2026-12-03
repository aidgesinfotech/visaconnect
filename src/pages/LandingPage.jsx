import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Download,
  FileCheck2,
  Globe2,
  GraduationCap,
  HelpCircle,
  Landmark,
  Layers,
  Lock,
  Mail,
  MessageCircle,
  Plane,
  QrCode,
  Quote,
  ScanLine,
  Search,
  ShieldCheck,
  Smartphone,
  Star,
  Upload,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import {
  REGULATORY_STANDARDS,
  VISA_CASE_STUDIES,
  VISA_CATEGORIES_DETAIL,
} from '../data/visaExtras';

const FAQS = [
  {
    q: 'How is VisaConnect different from a regular travel agency?',
    a: 'VisaConnect focuses strictly on compliant visa filing, passport pre-verification, financial & academic document audits, and regulated immigration advisory—not holiday tour bookings. Every country page lists real visa categories, document checklists, and licensed specialists.',
  },
  {
    q: 'What happens after I upload and verify my passport in the Customer Portal?',
    a: 'Once your passport passes verification (either instantly via our Demo Passport check or via Admin review), your Verified Traveler badge unlocks detailed country visa pathways and attaches automatically when you message a specialist on WhatsApp.',
  },
  {
    q: 'How do Immigration Agents get listed and connect with clients?',
    a: 'Consultants sign in to the Agent Portal, upload their regulatory license (RCIC, OISC, MARA, etc.) and business registration, pass Admin KYC verification, activate a Partner Subscription Plan, and immediately unlock passport-verified client leads with 1-click WhatsApp outreach.',
  },
  {
    q: 'Can I manage approvals and pricing from the Admin Console?',
    a: 'Yes. The Admin Console gives full operational control to inspect customer passports, approve or reject agent KYC documents, track subscription MRR, adjust country starting package fees, and audit every WhatsApp connection log.',
  },
  {
    q: 'Is there a mobile app for Android and iPhone?',
    a: 'Yes! VisaConnect works as an installable mobile web app and companion app on Android, iOS, and Desktop. Visit our How to Download page for step-by-step installation instructions.',
  },
];

export default function LandingPage() {
  const { countries, agents, initiateWhatsAppConnection, showToast } = useDemo();
  const navigate = useNavigate();

  // Hero & directory search
  const [finderCountry, setFinderCountry] = useState('canada');
  const [finderCategory, setFinderCategory] = useState('Student');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All');

  // Visa category tab
  const [activeVisaCat, setActiveVisaCat] = useState('Student');

  // Interactive Eligibility Estimator
  const [estCountryId, setEstCountryId] = useState('canada');
  const [estVisaType, setEstVisaType] = useState('Student');
  const [hasValidPassport, setHasValidPassport] = useState(true);
  const [hasFundsProof, setHasFundsProof] = useState(true);
  const [hasOfferOrSponsor, setHasOfferOrSponsor] = useState(true);

  // Walkthrough role tab
  const [flowTab, setFlowTab] = useState('customer');

  // Testimonials spotlight & filter
  const [testimonialFilter, setTestimonialFilter] = useState('All');
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  // FAQ & checklist email
  const [openFaq, setOpenFaq] = useState(0);
  const [checklistEmail, setChecklistEmail] = useState('');

  const regions = ['All', 'Europe', 'North America', 'Oceania', 'Middle East', 'Asia'];

  const filteredCountries = countries.filter((c) => {
    const matchesRegion = selectedRegion === 'All' || c.region === selectedRegion;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      c.visaCategories.some((v) => v.toLowerCase().includes(q));
    return matchesRegion && matchesSearch;
  });

  const activeCategoryObj =
    VISA_CATEGORIES_DETAIL.find((v) => v.id === activeVisaCat) ||
    VISA_CATEGORIES_DETAIL[0];

  const estCountry = countries.find((c) => c.id === estCountryId) || countries[0];
  const readinessScore =
    62 +
    (hasValidPassport ? 14 : 0) +
    (hasFundsProof ? 12 : 0) +
    (hasOfferOrSponsor ? 9 : 0);

  const handleQuickFinder = (e) => {
    e.preventDefault();
    navigate(`/customer/country/${finderCountry}`);
  };

  const handleChecklistRequest = (e) => {
    e.preventDefault();
    if (!checklistEmail.trim()) return;
    showToast(`Sent 2026 Embassy Document Checklist to ${checklistEmail}`);
    setChecklistEmail('');
  };

  return (
    <div className="bg-[#f4f7fb] pb-16 md:pb-0">
      {/* 1. EXECUTIVE VISA & IMMIGRATION HERO */}
      <section className="bg-royal-navy relative overflow-hidden text-white">
        <img
          src="/images/visa-hero.jpg"
          alt="International departure lounge and traveler with mobile"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071126] via-[#0B1E42]/90 to-[#112A5A]/55" />

        <div className="relative mx-auto w-full max-w-[1440px] px-[15px] pb-16 pt-12 md:px-[30px] lg:pb-20 lg:pt-16">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="reveal-up lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Licensed Visa Filing & Passport Readiness
              </div>

              <h1 className="mt-5 text-3xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
                Navigate Global Visas With{' '}
                <span className="font-editorial italic text-amber-400">
                  Verified Specialists.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Pre-verify your passport, audit embassy document checklists across 12 immigration jurisdictions, and connect directly on WhatsApp with RCIC, OISC, and MARA-licensed visa advisors.
              </p>

              {/* Interactive Pathway Finder */}
              <form
                onSubmit={handleQuickFinder}
                className="mt-7 grid gap-2 rounded-2xl border border-white/15 bg-white/10 p-2.5 backdrop-blur-md sm:grid-cols-12"
              >
                <div className="sm:col-span-5">
                  <label className="block px-2 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                    Target Country
                  </label>
                  <select
                    value={finderCountry}
                    onChange={(e) => setFinderCountry(e.target.value)}
                    className="mt-0.5 w-full rounded-xl bg-slate-900/90 px-3 py-2 text-xs font-semibold text-white outline-none ring-1 ring-white/10"
                  >
                    {countries.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <label className="block px-2 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                    Visa Category
                  </label>
                  <select
                    value={finderCategory}
                    onChange={(e) => setFinderCategory(e.target.value)}
                    className="mt-0.5 w-full rounded-xl bg-slate-900/90 px-3 py-2 text-xs font-semibold text-white outline-none ring-1 ring-white/10"
                  >
                    <option value="Student">Student Visa</option>
                    <option value="Work">Skilled Work Permit</option>
                    <option value="Residency">PR / Golden Visa</option>
                    <option value="Tourist">Business / Visitor</option>
                  </select>
                </div>

                <div className="flex items-end sm:col-span-3">
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg transition hover:brightness-105 cursor-pointer"
                  >
                    <span>Check Visa</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>

              {/* Direct 3-Portal Action Bar */}
              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                <button
                  onClick={() => navigate('/customer')}
                  className="group flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-left backdrop-blur-md transition hover:border-amber-400/60 hover:bg-white/15 cursor-pointer"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                      <UserCheck className="h-3.5 w-3.5" /> Applicant Portal
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-300">
                      Passport → Country → WhatsApp
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-amber-300" />
                </button>

                <button
                  onClick={() => navigate('/agent')}
                  className="group flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-left backdrop-blur-md transition hover:border-emerald-400/60 hover:bg-white/15 cursor-pointer"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                      <Briefcase className="h-3.5 w-3.5" /> Agent Portal
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-300">
                      KYC Docs → Plan → Leads
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-emerald-300" />
                </button>

                <button
                  onClick={() => navigate('/admin')}
                  className="group flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-left backdrop-blur-md transition hover:border-indigo-400/60 hover:bg-white/15 cursor-pointer"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300">
                      <ShieldCheck className="h-3.5 w-3.5" /> Admin Console
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-300">
                      Verify, Plans & Logs
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-300" />
                </button>
              </div>
            </div>

            {/* Right Interactive Visa Readiness Card (Non-tourist editorial card) */}
            <div className="hidden lg:col-span-5 lg:block">
              <div className="space-y-4">
                <div className="animate-float-slow overflow-hidden rounded-3xl border border-white/15 bg-slate-900/90 p-5 shadow-2xl backdrop-blur-xl">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                        Active Dossier Snapshot
                      </span>
                      <h3 className="text-base font-extrabold text-white">
                        Passport & Embassy Pre-Audit
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                      <BadgeCheck className="h-3.5 w-3.5" /> 94.6% Accuracy
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-2xl bg-white/5 p-3">
                      <span className="text-[10px] uppercase text-slate-400">
                        Biometric MRZ
                      </span>
                      <p className="mt-1 font-bold text-emerald-300">✓ Pre-Screened</p>
                    </div>
                    <div className="rounded-2xl bg-white/5 p-3">
                      <span className="text-[10px] uppercase text-slate-400">
                        Financial Audit
                      </span>
                      <p className="mt-1 font-bold text-white">✓ 6-Mo Verified</p>
                    </div>
                    <div className="rounded-2xl bg-white/5 p-3">
                      <span className="text-[10px] uppercase text-slate-400">
                        Assigned Advisor
                      </span>
                      <p className="mt-1 font-bold text-amber-300">RCIC • OISC • MARA</p>
                    </div>
                    <div className="rounded-2xl bg-white/5 p-3">
                      <span className="text-[10px] uppercase text-slate-400">
                        Channel
                      </span>
                      <p className="mt-1 font-bold text-emerald-400">Direct WhatsApp</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                    <img
                      src="/images/agent-1.jpg"
                      alt="Sarah Thompson"
                      className="h-11 w-11 rounded-full object-cover ring-2 ring-emerald-400"
                    />
                    <div className="flex-1">
                      <p className="text-xs font-bold text-white">
                        Sarah Thompson • RCIC-R709412
                      </p>
                      <p className="text-[11px] text-slate-300">
                        Canada & US Visa Specialist • Avg reply 6 mins
                      </p>
                    </div>
                    <button
                      onClick={() => navigate('/customer/country/canada')}
                      className="rounded-xl bg-[#25D366] px-3 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-[#20bd5a] cursor-pointer"
                    >
                      Consult
                    </button>
                  </div>
                </div>

                {/* Live KPI mini strip */}
                <div className="grid grid-cols-3 gap-3 rounded-2xl border border-white/15 bg-white/95 p-4 text-slate-900 shadow-xl">
                  <div>
                    <p className="text-xl font-extrabold text-slate-900">48,200+</p>
                    <p className="text-[11px] text-slate-500">Visa Files Audited</p>
                  </div>
                  <div className="border-x border-slate-200 px-3">
                    <p className="text-xl font-extrabold text-emerald-700">94.6%</p>
                    <p className="text-[11px] text-slate-500">Approval Readiness</p>
                  </div>
                  <div>
                    <p className="text-xl font-extrabold text-amber-600">4.9 / 5</p>
                    <p className="text-[11px] text-slate-500">Verified Reviews</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. REGULATORY & TRUST STRIP */}
      <section className="border-b border-slate-200 bg-white py-5">
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-3 px-[15px] sm:grid-cols-2 md:px-[30px] lg:grid-cols-5">
          {REGULATORY_STANDARDS.map((item, idx) => {
            const IconComp = [ShieldCheck, Landmark, Globe2, Lock, ScanLine][idx] || ShieldCheck;
            return (
              <div
                key={item.code}
                className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-gradient-to-br from-slate-50 to-blue-50/50 px-3.5 py-2.5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B1D3D] to-indigo-700 text-amber-400 shadow-sm">
                  <IconComp className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] font-extrabold text-amber-700">
                      {item.code}
                    </span>
                    <span className="text-[10px] text-slate-400">• {item.region}</span>
                  </div>
                  <p className="text-xs font-bold text-slate-900">{item.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. INTERACTIVE VISA CATEGORIES EXPLORER */}
      <section id="visa-categories" className="mx-auto w-full max-w-[1440px] px-[15px] py-16 md:px-[30px]">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Visa Classifications
            </span>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Every Visa Category, Audited Before Filing
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Select a visa classification to review mandatory embassy documentation, financial readiness benchmarks, and qualifying countries.
            </p>
          </div>
          <Link
            to="/customer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 hover:text-amber-600"
          >
            Start Passport Verification <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Category Tabs */}
        <div className="mt-7 flex gap-2 overflow-x-auto pb-2">
          {VISA_CATEGORIES_DETAIL.map((cat) => {
            const CatIcon =
              cat.id === 'Student'
                ? GraduationCap
                : cat.id === 'Work'
                ? Briefcase
                : cat.id === 'Residency'
                ? Award
                : Plane;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveVisaCat(cat.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                  activeVisaCat === cat.id
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                <CatIcon
                  className={`h-3.5 w-3.5 ${
                    activeVisaCat === cat.id ? 'text-amber-400' : 'text-slate-500'
                  }`}
                />
                <span>{cat.title}</span>
              </button>
            );
          })}
        </div>

        {/* Active Category Card */}
        <div className="mt-5 grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-12">
          <div className="p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" /> {activeCategoryObj.avgApproval} Historical Readiness
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                <Clock className="h-3.5 w-3.5 text-amber-600" /> {activeCategoryObj.typicalTimeline}
              </span>
            </div>

            <h3 className="mt-4 text-2xl font-extrabold text-slate-900">
              {activeCategoryObj.title}
            </h3>
            <p className="mt-1 text-xs font-semibold text-amber-700">
              {activeCategoryObj.subtitle}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {activeCategoryObj.description}
            </p>

            <div className="mt-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Core Embassy Checklist
              </h4>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {activeCategoryObj.checklist.map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-2 rounded-2xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-700"
                  >
                    <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase text-slate-400">
                Top Routes:
              </span>
              {activeCategoryObj.topDestinations.map((dest) => (
                <span
                  key={dest}
                  className="rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-950 ring-1 ring-amber-200"
                >
                  {dest}
                </span>
              ))}
            </div>
          </div>

          <div className="relative min-h-[260px] lg:col-span-5">
            <img
              src="/images/visa-docs.jpg"
              alt="Signing visa application documents"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Pre-Submission Specialist Review
              </p>
              <p className="mt-1 text-sm font-semibold">
                Every document checklist is verified by a country-licensed advisor before embassy biometrics.
              </p>
              <Link
                to="/customer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400"
              >
                Verify Passport & Check Eligibility →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 12-COUNTRY VISA & IMMIGRATION DIRECTORY */}
      <section id="destinations" className="border-y border-slate-200 bg-white py-16 lg:py-20">
        <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
                12 Supported Jurisdictions
              </span>
              <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Explore Country Visa Pathways
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Compare visa categories, processing timelines, document rules, and fixed consultation fees for each destination.
              </p>
            </div>

            <div className="flex w-full max-w-xs items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter country or visa type..."
                className="w-full bg-transparent text-xs text-slate-900 outline-none"
              />
            </div>
          </div>

          {/* Region Chips */}
          <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
            {regions.map((region) => (
              <button
                key={region}
                onClick={() => setSelectedRegion(region)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                  selectedRegion === region
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {region}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredCountries.map((country) => (
              <Link
                key={country.id}
                to={`/customer/country/${country.id}`}
                className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-xl"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={country.image}
                    alt={`${country.name} immigration`}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
                  <div className="absolute left-3.5 top-3.5 rounded-full bg-slate-950/75 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300 backdrop-blur-sm">
                    {country.avgProcessing}
                  </div>
                  <div className="absolute right-3.5 top-3.5 rounded-full bg-emerald-500/90 px-2.5 py-1 text-[10px] font-bold text-white">
                    {country.approvalRate} Approval
                  </div>
                  <div className="absolute bottom-3.5 left-4 right-4 text-white">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                      {country.region} • {country.city} Consulate
                    </span>
                    <h3 className="text-lg font-extrabold">
                      {country.flag} {country.name}
                    </h3>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {country.summary}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {country.visaCategories.map((cat) => (
                        <span
                          key={cat}
                          className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                        Advisory From
                      </span>
                      <span className="text-sm font-extrabold text-slate-900">
                        ${country.startingPrice}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white transition group-hover:bg-amber-500 group-hover:text-slate-950">
                      Visa Details <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE VISA ELIGIBILITY & TIMELINE CALCULATOR */}
      <section id="estimator" className="mx-auto w-full max-w-[1440px] px-[15px] py-16 md:px-[30px]">
        <div className="bg-royal-navy relative overflow-hidden rounded-3xl border border-blue-900/40 text-white shadow-2xl">
          <img
            src="/images/visa-passport.jpg"
            alt="International terminal aircraft"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
          />
          <div className="relative grid lg:grid-cols-12">
            <div className="p-6 sm:p-10 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
                <Calculator className="h-3.5 w-3.5" /> Interactive Visa Readiness Estimator
              </div>
              <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">
                Check Your File Readiness Before Paying Embassy Fees
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                Toggle your current document status to preview your readiness score, typical processing window, and recommended specialist package.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Destination Country
                  </label>
                  <select
                    value={estCountryId}
                    onChange={(e) => setEstCountryId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-white outline-none"
                  >
                    {countries.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Visa Purpose
                  </label>
                  <select
                    value={estVisaType}
                    onChange={(e) => setEstVisaType(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-white outline-none"
                  >
                    <option value="Student">Student / Academic</option>
                    <option value="Work">Skilled Work Permit</option>
                    <option value="Residency">Permanent Residency / Golden</option>
                    <option value="Tourist">Business / Visitor</option>
                  </select>
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                {[
                  {
                    icon: FileCheck2,
                    label: 'Passport valid 6+ months beyond planned travel',
                    checked: hasValidPassport,
                    toggle: () => setHasValidPassport(!hasValidPassport),
                  },
                  {
                    icon: Wallet,
                    label: 'Bank statements / sponsor funds / blocked account ready',
                    checked: hasFundsProof,
                    toggle: () => setHasFundsProof(!hasFundsProof),
                  },
                  {
                    icon: Building2,
                    label: 'University offer (LOA/CAS) or Employer contract available',
                    checked: hasOfferOrSponsor,
                    toggle: () => setHasOfferOrSponsor(!hasOfferOrSponsor),
                  },
                ].map((chk) => (
                  <label
                    key={chk.label}
                    className="flex cursor-pointer items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-slate-200 hover:bg-white/10"
                  >
                    <input
                      type="checkbox"
                      checked={chk.checked}
                      onChange={chk.toggle}
                      className="h-4 w-4 accent-amber-500"
                    />
                    <chk.icon className="h-4 w-4 shrink-0 text-amber-400" />
                    <span>{chk.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Output Card */}
            <div className="flex flex-col justify-between border-t border-white/10 bg-slate-900 p-6 sm:p-10 lg:col-span-5 lg:border-l lg:border-t-0">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  Estimated Readiness Score
                </span>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="text-5xl font-extrabold text-emerald-400">
                    {readinessScore}%
                  </span>
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                    {readinessScore >= 85 ? 'Strong Profile' : 'Needs Review'}
                  </span>
                </div>

                <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-500"
                    style={{ width: `${readinessScore}%` }}
                  />
                </div>

                <div className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Target Jurisdiction</span>
                    <span className="font-bold text-white">
                      {estCountry.flag} {estCountry.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Visa Stream</span>
                    <span className="font-bold text-amber-300">{estVisaType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Est. Processing Window</span>
                    <span className="font-bold text-white">{estCountry.avgProcessing}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Specialist Audit Fee</span>
                    <span className="font-bold text-emerald-400">
                      From ${estCountry.startingPrice}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                <Link
                  to={`/customer/country/${estCountry.id}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-xs font-extrabold text-slate-950 transition hover:bg-amber-400"
                >
                  Open {estCountry.name} Checklist & Specialist →
                </Link>
                <Link
                  to="/customer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-2.5 text-xs font-bold text-white hover:bg-white/10"
                >
                  Verify Passport Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. COUNTRY PROCESSING & FEE COMPARISON TABLE */}
      <section className="mx-auto w-full max-w-[1440px] px-[15px] pb-16 md:px-[30px]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
                Side-by-Side Matrix
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Visa Timelines & Advisory Fee Comparison
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              Updated 2026 consulate & embassy guidance benchmarks
            </span>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Globe2 className="h-3.5 w-3.5 text-amber-600" /> Destination
                    </span>
                  </th>
                  <th className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="h-3.5 w-3.5 text-slate-500" /> Primary Visa Streams
                    </span>
                  </th>
                  <th className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-500" /> Avg Processing
                    </span>
                  </th>
                  <th className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Approval Readiness
                    </span>
                  </th>
                  <th className="px-4 py-3.5">Advisory From</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {countries.slice(0, 7).map((c) => (
                  <tr key={c.id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3.5 font-extrabold text-slate-900">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={c.image}
                          alt={c.name}
                          className="h-8 w-8 rounded-lg object-cover ring-1 ring-slate-200"
                        />
                        <span>
                          {c.flag} {c.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {c.visaCategories.join(' • ')}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-700">
                      {c.avgProcessing}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        {c.approvalRate}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-extrabold text-slate-900">
                      ${c.startingPrice}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        to={`/customer/country/${c.id}`}
                        className="font-bold text-amber-600 hover:text-amber-700 hover:underline"
                      >
                        Explore →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 7. COMPLETE 3-PORTAL ECOSYSTEM WALKTHROUGH */}
      <section id="how-it-works" className="border-y border-slate-200 bg-white py-16 lg:py-20">
        <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
                Three Connected Portals
              </span>
              <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
                Built for Applicants, Advisors & Operations
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Every workflow syncs across the platform: verified applicants reach subscribed specialists on WhatsApp while Admin oversees compliance.
              </p>

              <div className="relative mt-6 overflow-hidden rounded-3xl border border-slate-200 shadow-md">
                <img
                  src={
                    flowTab === 'customer'
                      ? '/images/visa-passport.jpg'
                      : flowTab === 'agent'
                      ? '/images/visa-embassy.jpg'
                      : '/images/visa-audit.jpg'
                  }
                  alt="Portal workflow visual"
                  className="h-56 w-full object-cover transition duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent p-4 text-white">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                    {flowTab === 'customer'
                      ? 'Applicant Verification & Country Hub'
                      : flowTab === 'agent'
                      ? 'Consultant KYC, Plan & Client Inbox'
                      : 'Admin Governance & Compliance Logs'}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="inline-flex flex-wrap gap-1.5 rounded-2xl bg-slate-100 p-1.5">
                {[
                  { id: 'customer', label: '1. Customer Flow' },
                  { id: 'agent', label: '2. Agent Flow' },
                  { id: 'admin', label: '3. Admin Console' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setFlowTab(t.id)}
                    className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                      flowTab === t.id
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {flowTab === 'customer' && (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {[
                    {
                      step: '01',
                      icon: UserCheck,
                      title: 'Sign In or Register',
                      desc: 'Create an applicant account or use 1-click sample login to enter your personal workspace.',
                    },
                    {
                      step: '02',
                      icon: Upload,
                      title: 'Upload & Verify Passport',
                      desc: 'Attach passport scan and bio details for MRZ pre-screening and Verified Traveler status.',
                    },
                    {
                      step: '03',
                      icon: Globe2,
                      title: 'Inspect Country Requirements',
                      desc: 'Review visa streams, financial rules, processing timelines, and transparent package fees.',
                    },
                    {
                      step: '04',
                      icon: MessageCircle,
                      title: 'Connect via WhatsApp',
                      desc: 'Launch WhatsApp with your verified passport badge and selected visa package pre-filled.',
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                    >
                      <div className="flex items-center justify-between">
                        <item.icon className="h-5 w-5 text-slate-900" />
                        <span className="font-mono text-xs font-bold text-slate-400">
                          STEP {item.step}
                        </span>
                      </div>
                      <h3 className="mt-3 text-sm font-extrabold text-slate-900">{item.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              {flowTab === 'agent' && (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {[
                    {
                      step: '01',
                      icon: Briefcase,
                      title: 'Partner Login & Onboarding',
                      desc: 'Sign in as an existing immigration firm or onboard a new consultancy profile.',
                    },
                    {
                      step: '02',
                      icon: Upload,
                      title: 'Upload License & KYC Docs',
                      desc: 'Submit RCIC / MARA / OISC certificate, company registration, and ID.',
                    },
                    {
                      step: '03',
                      icon: CreditCard,
                      title: 'Verify & Activate Subscription',
                      desc: 'Pass Admin verification and choose Starter, Growth Pro, or Enterprise plan.',
                    },
                    {
                      step: '04',
                      icon: MessageCircle,
                      title: 'Receive Clients on WhatsApp',
                      desc: 'Manage passport-verified applicant requests and connect directly over WhatsApp.',
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5"
                    >
                      <div className="flex items-center justify-between">
                        <item.icon className="h-5 w-5 text-amber-700" />
                        <span className="font-mono text-xs font-bold text-amber-700">
                          STEP {item.step}
                        </span>
                      </div>
                      <h3 className="mt-3 text-sm font-extrabold text-slate-900">{item.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              {flowTab === 'admin' && (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {[
                    {
                      step: '01',
                      icon: ShieldCheck,
                      title: 'Approve Agent Licenses',
                      desc: 'Inspect uploaded RCIC/MARA PDFs and approve or reject agents in one click.',
                    },
                    {
                      step: '02',
                      icon: FileCheck2,
                      title: 'Audit Customer Passports',
                      desc: 'Inspect passport bio-cards and manually verify or flag traveler submissions.',
                    },
                    {
                      step: '03',
                      icon: CreditCard,
                      title: 'Track Subscription MRR',
                      desc: 'Monitor active partner tiers, monthly recurring revenue, and plan renewals.',
                    },
                    {
                      step: '04',
                      icon: Globe2,
                      title: 'Manage Countries & Logs',
                      desc: 'Edit country advisory pricing and audit every Customer ↔ Agent WhatsApp log.',
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5"
                    >
                      <div className="flex items-center justify-between">
                        <item.icon className="h-5 w-5 text-indigo-700" />
                        <span className="font-mono text-xs font-bold text-indigo-700">
                          MODULE {item.step}
                        </span>
                      </div>
                      <h3 className="mt-3 text-sm font-extrabold text-slate-900">{item.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/customer"
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  Open Customer Portal →
                </Link>
                <Link
                  to="/agent"
                  className="rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  Open Agent Portal →
                </Link>
                <Link
                  to="/admin"
                  className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  Open Admin Console →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. VERIFIED IMMIGRATION SPECIALISTS DIRECTORY */}
      <section className="mx-auto w-full max-w-[1440px] px-[15px] py-16 md:px-[30px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Regulated Advisors
            </span>
            <h2 className="mt-1 text-3xl font-extrabold text-slate-900">
              Connect With Country-Licensed Specialists
            </h2>
          </div>
          <Link to="/agent" className="text-xs font-bold text-amber-600 hover:underline">
            Apply as a Verified Consultant →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {agents.map((ag) => {
            const firstCountry =
              countries.find((c) => c.id === ag.countries[0]) || countries[0];
            return (
              <div
                key={ag.id}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center gap-3.5">
                    <img
                      src={ag.avatar}
                      alt={ag.name}
                      className="h-14 w-14 rounded-2xl object-cover ring-2 ring-slate-100"
                    />
                    <div>
                      <div className="flex items-center gap-1">
                        <h3 className="text-sm font-extrabold text-slate-900">{ag.name}</h3>
                        {ag.verificationStatus === 'verified' && (
                          <BadgeCheck className="h-4 w-4 text-emerald-600" />
                        )}
                      </div>
                      <p className="text-[11px] font-medium text-slate-500">{ag.agency}</p>
                      <span className="mt-0.5 inline-block font-mono text-[10px] font-bold text-indigo-700">
                        {ag.licenseNumber}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600">{ag.bio}</p>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="flex items-center gap-1 font-bold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {ag.rating} ({ag.clientsHelped}+ files)
                    </span>
                    <span>{ag.experienceYears} yrs exp</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                  <button
                    onClick={() =>
                      initiateWhatsAppConnection({
                        customer: {
                          id: 'cust-alex',
                          name: 'Alex Morgan',
                          email: 'alex.morgan@visaconnect.demo',
                          phone: '+1 202 555 0142',
                          verificationStatus: 'verified',
                        },
                        agent: ag,
                        country: firstCountry,
                        packageInfo: firstCountry.packages[0],
                        initiator: 'customer',
                      })
                    }
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] py-2 text-[11px] font-extrabold text-slate-950 hover:bg-[#20bd5a] cursor-pointer"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                  </button>
                  <Link
                    to={`/customer/country/${firstCountry.id}`}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Profile
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. REAL CASE STUDIES & VERIFIED TESTIMONIALS */}
      <section id="case-studies" className="border-y border-slate-200 bg-white py-16 lg:py-20">
        <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
          {/* Header + Rating Summary Card */}
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
                Verified Visa Outcomes & Reviews
              </span>
              <h2 className="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">
                Trusted by Applicants & Immigration Firms Worldwide
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Real approval timelines and verified reviews from students, skilled professionals, and regulated advisory partners using VisaConnect.
              </p>
            </div>

            <div className="rounded-2xl border border-blue-900/30 bg-royal-navy p-5 text-white shadow-xl lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-3xl font-extrabold text-white">4.9</span>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    Based on <strong>3,420+</strong> verified consultations
                  </p>
                </div>

                <div className="flex -space-x-2">
                  {[
                    '/images/client-1.jpg',
                    '/images/client-2.jpg',
                    '/images/client-3.jpg',
                    '/images/client-4.jpg',
                  ].map((src) => (
                    <img
                      key={src}
                      src={src}
                      alt="Verified applicant"
                      className="h-9 w-9 rounded-full border-2 border-slate-950 object-cover"
                    />
                  ))}
                </div>
              </div>

              <div className="mt-4 space-y-1.5 text-[11px]">
                {[
                  { label: '5 ★', pct: 91 },
                  { label: '4 ★', pct: 7 },
                  { label: '3 ★', pct: 2 },
                ].map((row) => (
                  <div key={row.label} className="flex items-center gap-2">
                    <span className="w-7 font-semibold text-slate-300">{row.label}</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-amber-400"
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right font-mono text-slate-400">{row.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Featured Spotlight Carousel */}
          {(() => {
            const featured = VISA_CASE_STUDIES[spotlightIndex % VISA_CASE_STUDIES.length];
            return (
              <div className="mt-8 overflow-hidden rounded-3xl border border-blue-900/30 bg-gradient-to-br from-[#071126] via-[#0F244D] to-[#1A356B] p-6 text-white shadow-xl sm:p-8">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                  <div className="max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                        <BadgeCheck className="h-3.5 w-3.5" /> Featured Visa Outcome
                      </span>
                      <span className="rounded-full bg-amber-500/20 px-3 py-1 text-[11px] font-bold text-amber-300">
                        {featured.flag} {featured.destination} • {featured.timeline}
                      </span>
                    </div>

                    <div className="mt-4 flex items-start gap-3">
                      <Quote className="mt-1 h-7 w-7 shrink-0 text-amber-400/70" />
                      <p className="font-editorial text-lg leading-relaxed text-slate-100 sm:text-xl">
                        “{featured.quote}”
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-4">
                      <img
                        src={featured.avatar}
                        alt={featured.applicant}
                        className="h-12 w-12 rounded-2xl border border-white/20 object-cover"
                      />
                      <div>
                        <p className="text-sm font-extrabold text-white">{featured.applicant}</p>
                        <p className="text-xs text-slate-300">
                          {featured.origin} • {featured.visaType} • Advisor: {featured.agentName}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Carousel Navigation */}
                  <div className="flex items-center gap-2 self-end lg:self-center">
                    <button
                      type="button"
                      onClick={() =>
                        setSpotlightIndex(
                          (prev) => (prev - 1 + VISA_CASE_STUDIES.length) % VISA_CASE_STUDIES.length
                        )
                      }
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
                      aria-label="Previous testimonial"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="px-2 font-mono text-xs text-slate-300">
                      0{(spotlightIndex % VISA_CASE_STUDIES.length) + 1} / 0{VISA_CASE_STUDIES.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSpotlightIndex((prev) => (prev + 1) % VISA_CASE_STUDIES.length)
                      }
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-slate-950 transition hover:bg-amber-400 cursor-pointer"
                      aria-label="Next testimonial"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Filter Tabs */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'All', label: 'All Reviews' },
                { id: 'Student', label: 'Student Visas' },
                { id: 'Work', label: 'Work Permits' },
                { id: 'Residency', label: 'PR & Golden Visas' },
                { id: 'Agent', label: 'Partner Agencies' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setTestimonialFilter(tab.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                    testimonialFilter === tab.id
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <Award className="h-4 w-4" /> 100% Verified Passport & Partner Profiles
            </div>
          </div>

          {/* Filtered Testimonials Grid */}
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {VISA_CASE_STUDIES.filter(
              (c) => testimonialFilter === 'All' || c.category === testimonialFilter
            ).map((cs) => (
              <div
                key={cs.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition hover:-translate-y-0.5 hover:border-amber-300 hover:bg-white hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      {cs.timeline}
                    </span>
                  </div>

                  <p className="mt-3 text-xs font-extrabold uppercase tracking-wider text-amber-700">
                    {cs.flag} {cs.destination} • {cs.visaType}
                  </p>

                  <p className="mt-2.5 text-xs leading-relaxed text-slate-700">“{cs.quote}”</p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={cs.avatar}
                      alt={cs.applicant}
                      className="h-10 w-10 rounded-xl object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-1">
                        <p className="text-xs font-bold text-slate-900">{cs.applicant}</p>
                        <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {cs.origin} • {cs.date}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-950">
                    {cs.badge}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. SECURITY, DOCUMENT AUDIT & COMPLIANCE SECTION */}
      <section className="mx-auto w-full max-w-[1440px] px-[15px] py-16 md:px-[30px]">
        <div className="bg-royal-navy overflow-hidden rounded-3xl text-white shadow-2xl">
          <div className="grid items-center lg:grid-cols-12">
            <div className="p-8 sm:p-12 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                <Lock className="h-3.5 w-3.5" /> Zero-Guesswork Document Compliance
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Every Passport & Financial File Pre-Audited Before Submission.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Most visa refusals happen due to preventable paperwork errors—missing 28-day bank continuity, weak SOP justification, or unverified sponsorship letters. VisaConnect catches those gaps before your embassy appointment.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  'Biometric passport MRZ & expiry pre-check',
                  'Country-specific SOP & cover letter standards',
                  'Only Admin-verified, licensed agents listed',
                  'Direct encrypted WhatsApp case handoff',
                ].map((pt) => (
                  <div key={pt} className="flex items-center gap-2 text-xs text-slate-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative h-72 lg:col-span-5 lg:h-full">
              <img
                src="/images/visa-audit.jpg"
                alt="Financial and tax document audit for visa compliance"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent lg:bg-gradient-to-r" />
            </div>
          </div>
        </div>
      </section>

      {/* 11. DOWNLOAD THE MOBILE APP SECTION (HOME) */}
      <section className="border-y border-blue-100 bg-gradient-to-br from-amber-50/80 via-white to-sky-50/90 py-16">
        <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-amber-400">
                <Smartphone className="h-3.5 w-3.5" /> Mobile Companion App
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Download the VisaConnect App on iOS, Android & Desktop
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
                Carry your verified passport status, offline embassy checklists, and 1-tap WhatsApp agent chat wherever you travel. Designed with a native bottom navigation bar on mobile.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <Link
                  to="/how-to-download"
                  className="flex items-center gap-3 rounded-2xl bg-slate-950 px-4 py-3 text-white shadow-md transition hover:bg-slate-800"
                >
                  <Smartphone className="h-6 w-6 text-amber-400" />
                  <div>
                    <span className="block text-[10px] text-slate-400">Download for</span>
                    <span className="text-xs font-extrabold">Android / APK</span>
                  </div>
                </Link>

                <Link
                  to="/how-to-download"
                  className="flex items-center gap-3 rounded-2xl bg-slate-950 px-4 py-3 text-white shadow-md transition hover:bg-slate-800"
                >
                  <Download className="h-6 w-6 text-emerald-400" />
                  <div>
                    <span className="block text-[10px] text-slate-400">Install on</span>
                    <span className="text-xs font-extrabold">iPhone / iOS</span>
                  </div>
                </Link>

                <Link
                  to="/how-to-download"
                  className="flex items-center gap-3 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm transition hover:bg-slate-100"
                >
                  <QrCode className="h-6 w-6 text-indigo-600" />
                  <div>
                    <span className="block text-[10px] text-slate-500">Step-by-Step</span>
                    <span className="text-xs font-extrabold">How to Download →</span>
                  </div>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl">
                <div className="flex items-center gap-4">
                  <img
                    src="/images/visa-consult.jpg"
                    alt="Visa specialist mobile support"
                    className="h-24 w-24 rounded-2xl object-cover"
                  />
                  <div>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      App v2.4 Ready
                    </span>
                    <h3 className="mt-1.5 text-base font-extrabold text-slate-900">
                      Instant Mobile Dashboard
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      Switch seamlessly between Applicant, Agent, and Admin views right from the mobile bottom bar.
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-xs font-semibold text-slate-500">
                    Works offline at VFS & Embassies
                  </span>
                  <Link
                    to="/how-to-download"
                    className="text-xs font-extrabold text-amber-600 hover:underline"
                  >
                    Read Install Guide →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12. FAQ + FREE EMBASSY CHECKLIST CAPTURE */}
      <section id="faq" className="mx-auto w-full max-w-[1440px] px-[15px] py-16 md:px-[30px]">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Applicant & Partner Questions
            </span>
            <h2 className="mt-1 text-3xl font-extrabold text-slate-900">
              Frequently Asked Questions
            </h2>

            <div className="mt-6 space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm font-bold text-slate-900 cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <HelpCircle className="h-4 w-4 shrink-0 text-amber-600" />
                        <span>{item.q}</span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 text-xs leading-relaxed text-slate-600">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Free Visa Checklist Lead Card */}
          <div className="lg:col-span-5">
            <div className="bg-royal-navy relative overflow-hidden rounded-3xl p-7 text-white shadow-xl sm:p-8">
              <img
                src="/images/visa-airport.jpg"
                alt="Global flight travel checklist"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
              />
              <div className="relative">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500 text-slate-950">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-2xl font-extrabold">
                  Get the 2026 Country Visa Document Checklist
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  Receive updated financial thresholds, embassy fee tables, and SOP structures for Canada, UK, Australia, Germany, and USA.
                </p>

                <form onSubmit={handleChecklistRequest} className="mt-5 space-y-3">
                  <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 backdrop-blur-sm">
                    <Mail className="h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={checklistEmail}
                      onChange={(e) => setChecklistEmail(e.target.value)}
                      placeholder="Enter your email address..."
                      className="w-full bg-transparent text-xs text-white placeholder-slate-400 outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-amber-500 py-3 text-xs font-extrabold text-slate-950 transition hover:bg-amber-400 cursor-pointer"
                  >
                    Send Free Visa Checklist →
                  </button>
                </form>

                <p className="mt-3 text-[11px] text-slate-300">
                  Instant digital PDF summary • Zero spam.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
