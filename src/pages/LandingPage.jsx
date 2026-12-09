import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Bot,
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
  Play,
  QrCode,
  Quote,
  ScanLine,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Upload,
  UserCheck,
  Video,
  Wallet,
  X,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import CountryFlag from '../components/CountryFlag';
import {
  REGULATORY_STANDARDS,
  VISA_CASE_STUDIES,
  VISA_CATEGORIES_DETAIL,
} from '../data/visaExtras';

const HERO_SLIDES = [
  {
    image: '/images/visa-hero.jpg',
    tag: 'GLOBAL IMMIGRATION DESK',
    title: 'Your Global Visa Journey',
    highlight: 'Starts With Clarity.',
    city: '12 Jurisdictions',
    country: 'Worldwide Coverage',
  },
  {
    image: '/images/dest-uk.jpg',
    tag: 'UNITED KINGDOM PATHWAYS',
    title: 'Work, Study & Settle',
    highlight: 'in London.',
    city: 'London',
    country: 'United Kingdom',
  },
  {
    image: '/images/dest-canada.jpg',
    tag: 'CANADA EXPRESS ENTRY & SDS',
    title: 'Explore New Opportunities',
    highlight: 'in Canada.',
    city: 'Toronto',
    country: 'Canada',
  },
  {
    image: '/images/dest-australia.jpg',
    tag: 'AUSTRALIA SKILLED MIGRATION',
    title: 'Your Next Global Chapter',
    highlight: 'in Sydney.',
    city: 'Sydney',
    country: 'Australia',
  },
];

const FAQS = [
  {
    q: 'How does VISAIGO differ from a standard travel agency?',
    a: 'VISAIGO focuses strictly on compliant visa preparation, passport MRZ pre-verification, financial & academic document audits, AI visa Q&A, and licensed immigration advisory across 195 destinations—never generic tour packages.',
  },
  {
    q: 'What happens after I upload and verify my passport in the Customer Portal?',
    a: 'Once your passport passes verification and Admin KYC approval, your Verified Traveler badge unlocks detailed country packages, Country Access Passes, and pre-filled WhatsApp outreach to your assigned specialist.',
  },
  {
    q: 'How do Agents register, subscribe, and receive client leads?',
    a: 'Consultants create an account in the Agent Portal, upload their regulatory license (RCIC, OISC, MARA, etc.) and business documents, pass Admin KYC verification, activate a Partner Subscription Plan, and connect directly with passport-verified clients on WhatsApp.',
  },
  {
    q: 'Does VISAIGO include an AI Immigration Assistant?',
    a: 'Yes! Visit the AI Assistant page (or click the AI button) for instant answers on Tourist, Student, Work, and Residency visas—with English & Hindi voice support.',
  },
  {
    q: 'Is there a mobile app and full Admin Console included?',
    a: 'Yes. Mobile visitors get an app-like floating bottom dock plus a full How to Download guide for Android, iOS, and Desktop, while Admins get a dedicated 100% full-width Operations & Reports Console.',
  },
];

export default function LandingPage() {
  const { countries, agents, activeCustomer, initiateWhatsAppConnection, showToast } = useDemo();
  const navigate = useNavigate();
  const advisorTrackRef = useRef(null);

  // Free Home Page Specialist Filter & Work Video Modal
  const [freeServiceTab, setFreeServiceTab] = useState('all'); // 'all' | 'student_loan' | 'passport' | 'flight_ticket'
  const [videoPreview, setVideoPreview] = useState(null);

  // Hero slider
  const [heroSlide, setHeroSlide] = useState(0);

  // Quick finder & directory search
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

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[heroSlide];
  const regions = ['All', 'Europe', 'North America', 'Oceania', 'Middle East', 'Asia'];

  const openCountryCount = countries.filter((c) => c.hasActiveAgents).length;
  const freeHomeAgents = agents.filter(
    (a) =>
      ['student_loan', 'passport', 'flight_ticket'].includes(a.agentType) &&
      a.verificationStatus === 'verified' &&
      a.subscriptionStatus === 'active'
  );
  const visibleFreeAgents = freeHomeAgents.filter(
    (a) => freeServiceTab === 'all' || a.agentType === freeServiceTab
  );

  const filteredCountries = countries
    .filter((c) => {
      const matchesRegion = selectedRegion === 'All' || c.region === selectedRegion;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        (c.visaCategories || []).some((v) => v.toLowerCase().includes(q));
      return matchesRegion && matchesSearch;
    })
    .sort((a, b) => (b.hasActiveAgents ? 1 : 0) - (a.hasActiveAgents ? 1 : 0));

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
    showToast(`Sent 2026 VISAIGO Document Checklist to ${checklistEmail}`);
    setChecklistEmail('');
  };

  return (
    <div className="bg-white pb-16 md:pb-0">
      {/* 1. REDESIGNED FLAGSHIP ASYMMETRIC HERO WITH 195-COUNTRY & 4-SERVICE ECOSYSTEM */}
      <section className="relative overflow-hidden border-b border-[#e7e8ec] bg-white">
        <div className="lp-grid-bg" />
        <div className="lp-glow-blue -top-36 left-1/3 h-[520px] w-[720px] -translate-x-1/2" />
        <div className="lp-glow-orange right-[-100px] top-16 h-[420px] w-[420px]" />

        <div className="relative mx-auto w-full max-w-[1440px] px-[15px] pb-12 pt-[96px] sm:pb-16 sm:pt-[116px] md:px-[30px] lg:pb-20 lg:pt-[128px]">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Editorial Column */}
            <div className="reveal-up lg:col-span-7">
              <div className="inline-flex max-w-full items-center gap-2 rounded-xl border border-[#d6e4ff] bg-[#eaf1ff] px-3 py-1.5 text-[11px] text-[#0847BA] sm:px-3.5 sm:text-xs">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#FE9203]" />
                <span className="truncate">
                  {countries.length} Global Countries • {openCountryCount} Open With Active Visa Agents
                </span>
              </div>

              <h1 className="mt-5 text-[2.1rem] leading-[1.04] tracking-[-0.03em] text-[#0a0a0b] sm:text-5xl lg:text-[3.75rem]">
                Visas, Student Loans, Passports &amp; Flights —{' '}
                <span className="text-[#0847BA]">One Verified Hub.</span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#5d6270] sm:mt-5 sm:text-lg">
                Verify your passport once, unlock country-specific licensed Visa Advisors across <strong>{countries.length} countries</strong>, or connect <strong>100% FREE</strong> with Student Loan, Passport &amp; Flight Ticket specialists right below.
              </p>

              {/* Quick Interactive Country Pathway Search inside Hero */}
              <form
                onSubmit={handleQuickFinder}
                className="mt-6 grid gap-2.5 rounded-2xl border border-[#e7e8ec] bg-[#f8fafc] p-2.5 shadow-sm sm:grid-cols-12"
              >
                <div className="flex items-center gap-2.5 px-2 sm:col-span-5">
                  <Globe2 className="h-4 w-4 shrink-0 text-[#0847BA]" />
                  <select
                    value={finderCountry}
                    onChange={(e) => setFinderCountry(e.target.value)}
                    className="w-full bg-transparent text-xs text-[#0a0a0b] outline-none sm:text-sm"
                  >
                    {countries
                      .filter((c) => c.hasActiveAgents)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.activeAgentCount} Agents Open)
                        </option>
                      ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 border-t border-[#e7e8ec] px-2 pt-2 sm:col-span-4 sm:border-l sm:border-t-0 sm:pt-0">
                  <Layers className="h-4 w-4 shrink-0 text-[#FE9203]" />
                  <select
                    value={finderCategory}
                    onChange={(e) => setFinderCategory(e.target.value)}
                    className="w-full bg-transparent text-xs text-[#0a0a0b] outline-none"
                  >
                    <option value="Student">Student Visa</option>
                    <option value="Work">Work Permit</option>
                    <option value="Residency">PR / Residency</option>
                    <option value="Tourist">Tourist Visa</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    className="btn-brand-blue inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs cursor-pointer"
                  >
                    <span>Explore</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>

              {/* Action CTAs */}
              <div className="mt-5 flex flex-col items-stretch gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                <Link
                  to="/customer"
                  className="btn-brand-blue inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm"
                >
                  <span>Register &amp; Verify Passport</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
                <a
                  href="#free-specialists"
                  className="btn-brand-orange inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm"
                >
                  <span>Free Loan, Passport &amp; Flight Desks</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </a>
                <Link
                  to="/destinations"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#e7e8ec] bg-white px-4 py-3 text-sm text-[#0a0a0b] shadow-xs transition hover:bg-[#f6f7f9]"
                >
                  <Globe2 className="h-4 w-4 text-[#0847BA]" />
                  <span>All {countries.length} Countries</span>
                </Link>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#5d6270]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0847BA]" /> 5-Part KYC Verified Agents
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Free Loan / Passport / Flight Advisors
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#FE9203]" /> Video Showcase Portfolios
                </span>
              </div>
            </div>

            {/* Right Visual Live Ecosystem Frame */}
            <div className="lg:col-span-5">
              <div className="storsee-card overflow-hidden rounded-3xl p-3 sm:p-4">
                <div className="relative h-[230px] overflow-hidden rounded-2xl sm:h-[260px]">
                  <img
                    src={currentSlide.image}
                    alt={currentSlide.country}
                    className="h-full w-full object-cover transition duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#062b73]/85 via-[#062b73]/25 to-transparent" />

                  <div className="absolute left-3.5 top-3.5 flex items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1 text-[11px] text-[#0a0a0b] shadow">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>{openCountryCount} Open / {countries.length} Countries</span>
                  </div>

                  <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-blue-100">
                        {currentSlide.tag}
                      </p>
                      <p className="font-display text-xl font-medium">
                        {currentSlide.city} • {currentSlide.country}
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setHeroSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/90 text-[#0a0a0b] cursor-pointer"
                        aria-label="Previous"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FE9203] text-white cursor-pointer"
                        aria-label="Next"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* 4 Live Service Cards inside Hero */}
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <Link
                    to="/customer"
                    className="rounded-2xl border border-[#d6e4ff] bg-[#eaf1ff]/65 p-3 transition hover:border-[#0847BA]"
                  >
                    <div className="flex items-center justify-between">
                      <Globe2 className="h-4 w-4 text-[#0847BA]" />
                      <span className="rounded-full bg-[#0847BA] px-2 py-0.5 text-[9px] text-white">₹499 / 24h</span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-[#0a0a0b]">Visa Consultants</p>
                    <p className="text-[10px] text-[#5d6270]">{openCountryCount} Open Countries</p>
                  </Link>

                  <Link
                    to="/student-loan-agents"
                    className="rounded-2xl border border-emerald-200 bg-emerald-50/65 p-3 transition hover:border-emerald-500"
                  >
                    <div className="flex items-center justify-between">
                      <Landmark className="h-4 w-4 text-emerald-700" />
                      <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[9px] text-white">FREE</span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-[#0a0a0b]">Student Loan Desk</p>
                    <p className="text-[10px] text-[#5d6270]">Direct Bank &amp; NBFCs</p>
                  </Link>

                  <Link
                    to="/passport-agents"
                    className="rounded-2xl border border-[#FFE1B8] bg-[#FFF6EA]/80 p-3 transition hover:border-[#FE9203]"
                  >
                    <div className="flex items-center justify-between">
                      <ShieldCheck className="h-4 w-4 text-[#FE9203]" />
                      <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[9px] text-white">FREE</span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-[#0a0a0b]">Passport Agents</p>
                    <p className="text-[10px] text-[#5d6270]">Tatkal, Fresh &amp; PCC</p>
                  </Link>

                  <Link
                    to="/flight-ticket-agents"
                    className="rounded-2xl border border-purple-200 bg-purple-50/70 p-3 transition hover:border-purple-500"
                  >
                    <div className="flex items-center justify-between">
                      <Plane className="h-4 w-4 text-purple-700" />
                      <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[9px] text-white">FREE</span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-[#0a0a0b]">Flight Ticket Agents</p>
                    <p className="text-[10px] text-[#5d6270]">Student Fares &amp; PNR</p>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STORSEE-STYLE INFINITE MARQUEE TICKER STRIP */}
      <section className="border-b border-[#e7e8ec] bg-[#f6f7f9] py-4">
        <div className="lp-marquee mx-auto w-full max-w-[1440px]">
          <div className="lp-marquee__track items-center gap-4">
            {[...countries.filter((c) => c.hasActiveAgents).slice(0, 14), ...countries.filter((c) => c.hasActiveAgents).slice(0, 14)].map((c, idx) => (
              <Link
                key={`${c.id}-${idx}`}
                to={`/customer/country/${c.id}`}
                className="inline-flex shrink-0 items-center gap-2.5 rounded-xl border border-[#e7e8ec] bg-white px-4 py-2 text-xs text-[#0a0a0b] shadow-xs transition hover:border-[#0847BA]"
              >
                <CountryFlag country={c} size="xs" />
                <span>{c.name}</span>
                <span className="rounded-lg bg-[#eaf1ff] px-2 py-0.5 text-[10px] text-[#0847BA]">
                  {c.approvalRate}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. REGULATORY & TRUST STRIP */}
      <section className="border-b border-[#e7e8ec] bg-white py-5">
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-3 px-[15px] sm:grid-cols-2 md:px-[30px] lg:grid-cols-5">
          {REGULATORY_STANDARDS.map((item, idx) => {
            const IconComp = [ShieldCheck, Landmark, Globe2, Lock, ScanLine][idx] || ShieldCheck;
            return (
              <div
                key={item.code}
                className="flex items-center gap-3 rounded-2xl border border-[#e7e8ec] bg-[#f6f7f9] px-3.5 py-2.5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0847BA] text-white">
                  <IconComp className="h-4 w-4 text-[#FE9203]" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] text-[#0847BA]">{item.code}</span>
                    <span className="text-[10px] text-[#5d6270]">• {item.region}</span>
                  </div>
                  <p className="text-xs text-[#0a0a0b]">{item.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3B. FREE HOME PAGE SPECIALISTS: STUDENT LOAN, PASSPORT & FLIGHT TICKETS */}
      <section id="free-specialists" className="border-b border-[#e7e8ec] bg-[#f8fafc] py-14 sm:py-16">
        <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" /> 100% Free Direct Customer Access (Zero ₹499 Fee)
              </span>
              <h2 className="mt-2.5 text-2xl text-[#0a0a0b] sm:text-3xl">
                Verified Student Loan, Passport &amp; Flight Ticket Specialists
              </h2>
              <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#5d6270] sm:text-sm">
                Customers only pay ₹499 for country-locked Visa Consultants. Connect completely FREE with subscribed, 5-part KYC verified Education Loan, Passport &amp; Airfare agents — complete with business branding and work showcase videos.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: `All Free Desks (${freeHomeAgents.length})` },
                { id: 'student_loan', label: 'Student Loan Agents' },
                { id: 'passport', label: 'Passport Agents' },
                { id: 'flight_ticket', label: 'Flight Ticket Agents' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFreeServiceTab(t.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                    freeServiceTab === t.id
                      ? 'bg-[#0847BA] text-white shadow-sm'
                      : 'border border-[#e7e8ec] bg-white text-[#5d6270] hover:text-[#0a0a0b]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Links to Dedicated Category Pages */}
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <Link
              to="/student-loan-agents"
              className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-xs transition hover:border-emerald-500 hover:shadow-sm"
            >
              <span className="flex items-center gap-2 font-medium text-[#0a0a0b]">
                <Landmark className="h-4 w-4 text-emerald-700" /> Student Loan Directory
              </span>
              <span className="text-emerald-700">Explore Page →</span>
            </Link>
            <Link
              to="/passport-agents"
              className="flex items-center justify-between rounded-2xl border border-[#FFE1B8] bg-white px-4 py-3 text-xs transition hover:border-[#FE9203] hover:shadow-sm"
            >
              <span className="flex items-center gap-2 font-medium text-[#0a0a0b]">
                <ShieldCheck className="h-4 w-4 text-[#FE9203]" /> Passport Desk Directory
              </span>
              <span className="text-[#FE9203]">Explore Page →</span>
            </Link>
            <Link
              to="/flight-ticket-agents"
              className="flex items-center justify-between rounded-2xl border border-purple-200 bg-white px-4 py-3 text-xs transition hover:border-purple-500 hover:shadow-sm"
            >
              <span className="flex items-center gap-2 font-medium text-[#0a0a0b]">
                <Plane className="h-4 w-4 text-purple-700" /> Flight Ticket Directory
              </span>
              <span className="text-purple-700">Explore Page →</span>
            </Link>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {visibleFreeAgents.map((ag) => {
              const typeBadge =
                ag.agentType === 'student_loan'
                  ? { label: 'Student Loan • FREE', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' }
                  : ag.agentType === 'passport'
                  ? { label: 'Passport Desk • FREE', cls: 'bg-orange-50 text-[#FE9203] ring-orange-200' }
                  : { label: 'Flight Tickets • FREE', cls: 'bg-purple-50 text-purple-700 ring-purple-200' };
              const firstVid = (ag.workShowcaseVideos || [])[0];

              return (
                <div
                  key={ag.id}
                  className="storsee-card flex flex-col justify-between overflow-hidden rounded-2xl p-4 sm:p-5 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`rounded-xl px-2.5 py-1 text-[10px] font-medium ring-1 ${typeBadge.cls}`}>
                        {typeBadge.label}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#FE9203]">
                        <Star className="h-3.5 w-3.5 fill-[#FE9203]" /> {ag.rating}
                      </span>
                    </div>

                    <Link to={`/specialists/${ag.id}`} className="mt-3.5 flex items-center gap-3 group/ag">
                      <img
                        src={ag.brandLogo || ag.avatar}
                        alt={ag.agency}
                        className="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-[#e7e8ec]"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <h3 className="truncate font-display text-sm font-medium text-[#0a0a0b] group-hover/ag:text-[#0847BA]">
                            {ag.agency}
                          </h3>
                          <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        </div>
                        <p className="truncate text-[11px] text-[#0847BA]">{ag.name}</p>
                        <p className="truncate text-[10px] text-[#5d6270]">{ag.officeAddress}</p>
                      </div>
                    </Link>

                    {ag.brandTagline && (
                      <p className="mt-3 rounded-xl bg-[#f6f7f9] px-3 py-2 text-[11px] font-medium text-[#0a0a0b]">
                        “{ag.brandTagline}”
                      </p>
                    )}

                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#5d6270]">
                      {ag.bio}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(ag.servicesOffered || []).slice(0, 3).map((srv) => (
                        <span
                          key={srv}
                          className="rounded-lg bg-[#eaf1ff] px-2 py-0.5 text-[10px] text-[#0847BA]"
                        >
                          {srv}
                        </span>
                      ))}
                    </div>

                    {firstVid && (
                      <button
                        type="button"
                        onClick={() => setVideoPreview({ agent: ag, video: firstVid })}
                        className="mt-3.5 flex w-full items-center gap-2.5 rounded-xl border border-[#e7e8ec] bg-white p-2 text-left transition hover:border-[#0847BA] cursor-pointer"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0847BA] text-white">
                          <Play className="h-3.5 w-3.5 fill-current" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] font-medium text-[#0a0a0b]">
                            Watch Work Video ({firstVid.duration || '01:45'})
                          </p>
                          <p className="truncate text-[10px] text-[#5d6270]">{firstVid.title}</p>
                        </div>
                      </button>
                    )}
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Link
                      to={`/specialists/${ag.id}`}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#0847BA]/30 bg-white py-2.5 text-xs font-medium text-[#0847BA] transition hover:bg-[#0847BA] hover:text-white"
                    >
                      <span>Profile &amp; Posts</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        initiateWhatsAppConnection({
                          customer: activeCustomer,
                          agent: ag,
                          country: { name: ag.officeAddress || 'India / Global' },
                          packageInfo: { title: typeBadge.label, price: 0 },
                          initiator: 'customer',
                          isFreeHomeConnect: true,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] py-2.5 text-xs font-medium text-slate-950 shadow-sm transition hover:bg-[#20bd5a] cursor-pointer"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>WhatsApp</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. WHY VISAIGO (Storsee Split Editorial + Circular Checkmarks + Photo Tag) */}
      <section id="why" className="mx-auto w-full max-w-[1440px] px-[15px] py-16 md:px-[30px]">
        <div className="storsee-card overflow-hidden rounded-3xl p-6 sm:p-10">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#eaf1ff] px-3 py-1 text-[11px] uppercase tracking-wider text-[#0847BA]">
                Why VISAIGO?
              </span>
              <h2 className="mt-3 text-3xl leading-tight text-[#0a0a0b] sm:text-4xl">
                A smarter, clearer way to plan your move.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5d6270]">
                Compare verified visa options, review document checklists, and start a direct conversation with an approved specialist.
              </p>

              <ul className="mt-6 space-y-3 text-xs text-[#3a3a42]">
                {[
                  'Country-specific guidance built around study, work & residency',
                  'Transparent package comparisons with estimated timelines',
                  'Direct WhatsApp introduction with your verified specialist',
                ].map((pt) => (
                  <li key={pt} className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#eaf1ff] text-[#0847BA]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href="#how-it-works"
                  className="btn-brand-blue inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs"
                >
                  <span>Learn how it works</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
                <Link
                  to="/destinations"
                  className="rounded-xl border border-[#e7e8ec] bg-[#f6f7f9] px-5 py-3 text-xs text-[#0a0a0b] hover:bg-[#eaf1ff]"
                >
                  Browse 12 Countries
                </Link>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-7">
              {[
                {
                  icon: Globe2,
                  title: 'Country-specific guidance',
                  desc: 'Explore options by destination and visa purpose, with packages tailored to your exact immigration goal.',
                  tone: 'bg-[#0847BA] text-white',
                },
                {
                  icon: FileCheck2,
                  title: 'Clear package comparisons',
                  desc: 'See what each package includes—from transparent advisory fees and timelines to required documents.',
                  tone: 'bg-[#FE9203] text-white',
                },
                {
                  icon: MessageCircle,
                  title: 'A direct WhatsApp introduction',
                  desc: 'Open a pre-filled WhatsApp conversation with your destination’s verified specialist immediately.',
                  tone: 'bg-emerald-600 text-white',
                },
              ].map((feat) => (
                <div
                  key={feat.title}
                  className="flex items-start gap-4 rounded-2xl border border-[#e7e8ec] bg-[#f6f7f9] p-4 transition hover:border-[#0847BA]/40 hover:bg-white"
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${feat.tone}`}
                  >
                    <feat.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base text-[#0a0a0b]">{feat.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#5d6270]">{feat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE VISA CATEGORIES EXPLORER */}
      <section id="visa-categories" className="border-t border-[#e7e8ec] bg-[#f6f7f9] py-16">
        <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs uppercase tracking-widest text-[#FE9203]">
                Visa Classifications
              </span>
              <h2 className="mt-1 text-3xl text-[#0a0a0b] sm:text-4xl">
                Every Visa Category, Audited Before Filing
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#5d6270]">
                Select a visa stream to inspect mandatory embassy documents, timelines, and top destinations.
              </p>
            </div>
            <Link
              to="/customer"
              className="inline-flex items-center gap-1.5 text-xs text-[#0847BA] hover:underline"
            >
              Start Passport Verification <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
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
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs transition cursor-pointer ${
                    activeVisaCat === cat.id
                      ? 'bg-[#0847BA] text-white shadow-md'
                      : 'bg-white text-[#3a3a42] ring-1 ring-[#e7e8ec] hover:bg-[#eaf1ff]'
                  }`}
                >
                  <CatIcon
                    className={`h-3.5 w-3.5 ${
                      activeVisaCat === cat.id ? 'text-[#FE9203]' : 'text-[#0847BA]'
                    }`}
                  />
                  <span>{cat.title}</span>
                </button>
              );
            })}
          </div>

          <div className="storsee-card mt-5 grid overflow-hidden rounded-3xl lg:grid-cols-12">
            <div className="p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 px-3 py-1 text-xs text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {activeCategoryObj.avgApproval} Readiness
                </span>
                <span className="inline-flex items-center gap-1 rounded-xl bg-[#eaf1ff] px-3 py-1 text-xs text-[#0847BA]">
                  <Clock className="h-3.5 w-3.5 text-[#FE9203]" /> {activeCategoryObj.typicalTimeline}
                </span>
              </div>

              <h3 className="mt-4 text-2xl text-[#0a0a0b]">{activeCategoryObj.title}</h3>
              <p className="mt-1 text-xs text-[#FE9203]">{activeCategoryObj.subtitle}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#5d6270]">
                {activeCategoryObj.description}
              </p>

              <div className="mt-6">
                <h4 className="text-xs uppercase tracking-wider text-[#5d6270]">
                  Core Embassy Checklist
                </h4>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {activeCategoryObj.checklist.map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-2 rounded-2xl border border-[#e7e8ec] bg-[#f6f7f9] p-3 text-xs text-[#3a3a42]"
                    >
                      <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0847BA]" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="text-[11px] uppercase text-[#5d6270]">Top Routes:</span>
                {activeCategoryObj.topDestinations.map((dest) => (
                  <span
                    key={dest}
                    className="rounded-xl bg-[#FFF6EA] px-2.5 py-1 text-[11px] text-[#0847BA] ring-1 ring-[#FFE1B8]"
                  >
                    {dest}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative min-h-[260px] lg:col-span-5">
              <img
                src="/images/visa-docs.jpg"
                alt="Visa application document verification"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#062b73]/90 via-[#062b73]/25 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white p-4 text-[#0a0a0b] shadow-xl">
                <p className="text-[11px] uppercase tracking-wider text-[#FE9203]">
                  Pre-Submission Audit
                </p>
                <p className="mt-0.5 text-xs text-[#3a3a42]">
                  Every checklist is verified by an approved specialist before embassy biometrics.
                </p>
                <Link
                  to="/customer"
                  className="btn-brand-blue mt-3 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs"
                >
                  Verify Passport & Check Eligibility →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. 12-COUNTRY VISA PATHWAYS DIRECTORY */}
      <section id="destinations" className="border-y border-[#e7e8ec] bg-white py-16 lg:py-20">
        <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs uppercase tracking-widest text-[#FE9203]">
                Where to next?
              </span>
              <h2 className="mt-1 text-3xl text-[#0a0a0b] sm:text-4xl">
                Popular Visa Destinations
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#5d6270]">
                Explore the places people are planning to visit, study, work, and settle.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex w-full max-w-xs items-center gap-2 rounded-xl border border-[#e7e8ec] bg-[#f6f7f9] px-3 py-2 focus-within:border-[#0847BA]">
                <Search className="h-4 w-4 text-[#0847BA]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter country or visa type..."
                  className="w-full bg-transparent text-xs text-[#0a0a0b] outline-none"
                />
              </div>
              <Link
                to="/destinations"
                className="text-xs text-[#0847BA] hover:underline"
              >
                View all {countries.length} countries →
              </Link>
            </div>
          </div>

          {/* Region Chips */}
          <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
            {regions.map((region) => (
              <button
                key={region}
                onClick={() => setSelectedRegion(region)}
                className={`shrink-0 rounded-xl px-4 py-1.5 text-xs transition cursor-pointer ${
                  selectedRegion === region
                    ? 'bg-[#0847BA] text-white shadow-sm'
                    : 'bg-[#f6f7f9] text-[#3a3a42] ring-1 ring-[#e7e8ec] hover:bg-[#eaf1ff]'
                }`}
              >
                {region}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredCountries.slice(0, 12).map((country) => (
              <Link
                key={country.id}
                to={`/customer/country/${country.id}`}
                className="storsee-card group flex flex-col overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1 hover:border-[#0847BA]/40 hover:shadow-xl"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={country.image}
                    alt={`${country.name} immigration`}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#062b73]/80 via-transparent to-transparent" />
                  <div className="absolute left-3.5 top-3.5 rounded-xl bg-white/95 px-2.5 py-1 text-[10px] text-[#0847BA]">
                    {country.avgProcessing}
                  </div>
                  <div className="absolute right-3.5 top-3.5 rounded-xl bg-emerald-600 px-2.5 py-1 text-[10px] text-white">
                    {country.approvalRate} Approval
                  </div>
                  <div className="absolute bottom-3.5 left-4 right-4 text-white">
                    <span className="text-[10px] uppercase tracking-wider text-blue-100">
                      {country.region} • {country.city}
                    </span>
                    <h3 className="flex items-center gap-2 text-lg text-white">
                      <CountryFlag country={country} size="md" />
                      <span>{country.name}</span>
                    </h3>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-[#5d6270]">
                      {country.summary}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {country.visaCategories.map((cat) => (
                        <span
                          key={cat}
                          className="rounded-lg bg-[#f6f7f9] px-2 py-0.5 text-[11px] text-[#0847BA] ring-1 ring-[#e7e8ec]"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#f0f1f4] pt-3">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-[#8a8f9c]">
                        From
                      </span>
                      <span className="text-sm text-[#0a0a0b]">${country.startingPrice}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-xl bg-[#0847BA] px-3 py-1.5 text-[11px] text-white transition group-hover:bg-[#FE9203]">
                      Explore <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. INTERACTIVE VISA ELIGIBILITY & TIMELINE CALCULATOR */}
      <section id="estimator" className="mx-auto w-full max-w-[1440px] px-[15px] py-16 md:px-[30px]">
        <div className="bg-royal-navy relative overflow-hidden rounded-3xl text-white shadow-2xl">
          <img
            src="/images/visa-passport.jpg"
            alt="International terminal"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
          />
          <div className="relative grid lg:grid-cols-12">
            <div className="p-6 sm:p-10 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-1 text-xs text-[#FE9203]">
                <Calculator className="h-3.5 w-3.5" /> Interactive Visa Readiness Estimator
              </div>
              <h2 className="mt-4 text-2xl sm:text-3xl">
                Check Your File Readiness Before Paying Embassy Fees
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-blue-100 sm:text-sm">
                Select your target destination and document readiness to preview your score, timeline, and recommended package.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-blue-100">Destination Country</label>
                  <select
                    value={estCountryId}
                    onChange={(e) => setEstCountryId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white outline-none backdrop-blur-sm"
                  >
                    {countries.map((c) => (
                      <option key={c.id} value={c.id} className="text-slate-900">
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-blue-100">Visa Purpose</label>
                  <select
                    value={estVisaType}
                    onChange={(e) => setEstVisaType(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white outline-none backdrop-blur-sm"
                  >
                    <option value="Student" className="text-slate-900">
                      Student / Academic
                    </option>
                    <option value="Work" className="text-slate-900">
                      Skilled Work Permit
                    </option>
                    <option value="Residency" className="text-slate-900">
                      Permanent Residency / Golden
                    </option>
                    <option value="Tourist" className="text-slate-900">
                      Business / Visitor
                    </option>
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
                    className="flex cursor-pointer items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs text-white hover:bg-white/15"
                  >
                    <input
                      type="checkbox"
                      checked={chk.checked}
                      onChange={chk.toggle}
                      className="h-4 w-4 accent-[#FE9203]"
                    />
                    <chk.icon className="h-4 w-4 shrink-0 text-[#FE9203]" />
                    <span>{chk.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between border-t border-white/15 bg-[#051d4d]/85 p-6 sm:p-10 lg:col-span-5 lg:border-l lg:border-t-0">
              <div>
                <span className="text-[11px] uppercase tracking-widest text-blue-200">
                  Estimated Readiness Score
                </span>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="text-5xl text-[#FE9203]">{readinessScore}%</span>
                  <span className="rounded-xl bg-emerald-500/20 px-2.5 py-0.5 text-xs text-emerald-300">
                    {readinessScore >= 85 ? 'Strong Profile' : 'Needs Review'}
                  </span>
                </div>

                <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FE9203] to-emerald-400 transition-all duration-500"
                    style={{ width: `${readinessScore}%` }}
                  />
                </div>

                <div className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-blue-200">Target Jurisdiction</span>
                    <span className="inline-flex items-center gap-1.5 text-white">
                      <CountryFlag country={estCountry} size="xs" />
                      <span>{estCountry.name}</span>
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-200">Visa Stream</span>
                    <span className="text-[#FE9203]">{estVisaType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-200">Est. Processing Window</span>
                    <span className="text-white">{estCountry.avgProcessing}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-200">Advisory Starting Fee</span>
                    <span className="text-emerald-300">From ${estCountry.startingPrice}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                <Link
                  to={`/customer/country/${estCountry.id}`}
                  className="btn-brand-orange inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs"
                >
                  Open {estCountry.name} Checklist & Specialist →
                </Link>
                <Link
                  to="/assistant"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 py-2.5 text-xs text-white hover:bg-white/10"
                >
                  Ask AI Immigration Assistant
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. VISA TIMELINES & FEE COMPARISON TABLE */}
      <section className="mx-auto w-full max-w-[1440px] px-[15px] pb-12 sm:pb-16 md:px-[30px]">
        <div className="storsee-card rounded-2xl p-4 sm:rounded-3xl sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
            <div>
              <span className="text-xs uppercase tracking-widest text-[#FE9203]">
                Side-by-Side Matrix
              </span>
              <h2 className="mt-1 text-xl text-[#0a0a0b] sm:text-3xl">
                Visa Timelines & Advisory Fee Comparison
              </h2>
            </div>
            <Link to="/destinations" className="text-xs text-[#0847BA] hover:underline">
              See all {countries.length || 195} destinations →
            </Link>
          </div>

          {/* Native Mobile Comparison Cards */}
          <div className="mt-5 grid grid-cols-1 gap-3 md:hidden">
            {countries.slice(0, 7).map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-[#e7e8ec] bg-[#fafbfc] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <img
                      src={c.image}
                      alt={c.name}
                      className="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-[#e7e8ec]"
                    />
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 truncate text-sm text-[#0a0a0b]">
                        <CountryFlag country={c} size="xs" />
                        <span className="truncate">{c.name}</span>
                      </p>
                      <p className="truncate text-[11px] text-[#5d6270]">
                        {(c.visaCategories || []).join(' • ')}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] text-emerald-700">
                    {c.approvalRate}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#e7e8ec] pt-2.5 text-[11px]">
                  <div>
                    <p className="text-[#8a909e]">Avg Processing</p>
                    <p className="mt-0.5 text-[#0a0a0b]">{c.avgProcessing}</p>
                  </div>
                  <div>
                    <p className="text-[#8a909e]">Advisory From</p>
                    <p className="mt-0.5 text-[#0847BA]">${c.startingPrice}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] text-[#5d6270]">
                    {c.city} • {c.region}
                  </span>
                  <Link
                    to={`/customer/country/${c.id}`}
                    className="shrink-0 rounded-lg bg-[#0847BA] px-3 py-1.5 text-[11px] text-white"
                  >
                    Explore →
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#e7e8ec] bg-[#f6f7f9] text-[11px] uppercase tracking-wider text-[#5d6270]">
                  <th className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Globe2 className="h-3.5 w-3.5 text-[#0847BA]" /> Destination
                    </span>
                  </th>
                  <th className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="h-3.5 w-3.5 text-[#5d6270]" /> Primary Visa Streams
                    </span>
                  </th>
                  <th className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#5d6270]" /> Avg Processing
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
              <tbody className="divide-y divide-[#f0f1f4]">
                {countries.slice(0, 7).map((c) => (
                  <tr key={c.id} className="transition hover:bg-[#f6f7f9]">
                    <td className="px-4 py-3.5 text-[#0a0a0b]">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={c.image}
                          alt={c.name}
                          className="h-8 w-8 rounded-lg object-cover ring-1 ring-[#e7e8ec]"
                        />
                        <span className="inline-flex items-center gap-1.5">
                          <CountryFlag country={c} size="xs" />
                          <span>{c.name}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[#5d6270]">
                      {c.visaCategories.join(' • ')}
                    </td>
                    <td className="px-4 py-3.5 text-[#3a3a42]">{c.avgProcessing}</td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-xl bg-emerald-100 px-2.5 py-0.5 text-[11px] text-emerald-800">
                        {c.approvalRate}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[#0a0a0b]">${c.startingPrice}</td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        to={`/customer/country/${c.id}`}
                        className="text-[#0847BA] hover:text-[#FE9203] hover:underline"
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

      {/* 9. COMPLETE 3-PORTAL ECOSYSTEM WALKTHROUGH */}
      <section id="how-it-works" className="border-y border-[#e7e8ec] bg-[#f6f7f9] py-16 lg:py-20">
        <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="text-xs uppercase tracking-widest text-[#FE9203]">
                How It Works
              </span>
              <h2 className="mt-1 text-3xl text-[#0a0a0b]">
                From first step to first conversation.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5d6270]">
                Every role connects live across the platform: verified applicants reach subscribed specialists on WhatsApp while Admin oversees compliance.
              </p>

              <div className="relative mt-6 overflow-hidden rounded-3xl border border-[#e7e8ec] shadow-md">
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
                <div className="absolute bottom-4 left-4 rounded-2xl bg-white px-4 py-2.5 shadow-lg">
                  <span className="text-[11px] uppercase tracking-wider text-[#0847BA]">
                    {flowTab === 'customer'
                      ? 'Customer Verification & Country Hub'
                      : flowTab === 'agent'
                      ? 'Agent KYC, Subscription & Client Leads'
                      : 'Admin Governance & Reports Console'}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#e7e8ec] bg-white p-1.5">
                {[
                  { id: 'customer', label: '1. Customer Flow' },
                  { id: 'agent', label: '2. Agent Flow' },
                  { id: 'admin', label: '3. Admin Console' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setFlowTab(t.id)}
                    className={`rounded-xl px-4 py-2 text-xs transition cursor-pointer ${
                      flowTab === t.id
                        ? 'bg-[#0847BA] text-white shadow-sm'
                        : 'text-[#5d6270] hover:text-[#0847BA]'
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
                      desc: 'Create an applicant account or sign in with 1-click sample access.',
                    },
                    {
                      step: '02',
                      icon: Upload,
                      title: 'Upload & Verify Passport',
                      desc: 'Submit passport bio-page for instant verification or Admin review.',
                    },
                    {
                      step: '03',
                      icon: Globe2,
                      title: 'Explore Country Packages',
                      desc: 'Inspect visa streams, requirements, timelines, and transparent fees.',
                    },
                    {
                      step: '04',
                      icon: MessageCircle,
                      title: 'Connect via WhatsApp',
                      desc: 'Message your country specialist directly with pre-filled details.',
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="storsee-card rounded-2xl p-5"
                    >
                      <div className="flex items-center justify-between">
                        <item.icon className="h-5 w-5 text-[#0847BA]" />
                        <span className="font-mono text-xs text-[#FE9203]">
                          STEP {item.step}
                        </span>
                      </div>
                      <h3 className="mt-3 text-sm text-[#0a0a0b]">{item.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5d6270]">{item.desc}</p>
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
                      title: 'Become an Agent',
                      desc: 'Register or sign in to the partner consultancy workspace.',
                    },
                    {
                      step: '02',
                      icon: Upload,
                      title: 'Upload License & KYC Docs',
                      desc: 'Attach RCIC/MARA/OISC license, registration & ID for review.',
                    },
                    {
                      step: '03',
                      icon: CreditCard,
                      title: 'Verify & Subscribe',
                      desc: 'Pass verification and choose Starter, Growth Pro, or Enterprise.',
                    },
                    {
                      step: '04',
                      icon: MessageCircle,
                      title: 'Connect Clients on WhatsApp',
                      desc: 'Receive passport-verified leads and reach out via WhatsApp.',
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="storsee-card rounded-2xl border-[#FFE1B8] bg-[#FFF6EA]/40 p-5"
                    >
                      <div className="flex items-center justify-between">
                        <item.icon className="h-5 w-5 text-[#FE9203]" />
                        <span className="font-mono text-xs text-[#0847BA]">
                          STEP {item.step}
                        </span>
                      </div>
                      <h3 className="mt-3 text-sm text-[#0a0a0b]">{item.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5d6270]">{item.desc}</p>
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
                      desc: 'Inspect uploaded KYC documents and approve or reject in 1 click.',
                    },
                    {
                      step: '02',
                      icon: FileCheck2,
                      title: 'Verify Passports',
                      desc: 'Review customer passport bio cards and manage verification status.',
                    },
                    {
                      step: '03',
                      icon: CreditCard,
                      title: 'Subscriptions & Reports',
                      desc: 'Track MRR, funnel analytics, and export CSV executive reports.',
                    },
                    {
                      step: '04',
                      icon: Globe2,
                      title: 'Manage Countries & Logs',
                      desc: 'Edit package pricing and audit every WhatsApp connection log.',
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="storsee-card rounded-2xl bg-[#eaf1ff]/40 p-5"
                    >
                      <div className="flex items-center justify-between">
                        <item.icon className="h-5 w-5 text-[#0847BA]" />
                        <span className="font-mono text-xs text-[#0847BA]">
                          MODULE {item.step}
                        </span>
                      </div>
                      <h3 className="mt-3 text-sm text-[#0a0a0b]">{item.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5d6270]">{item.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/customer" className="btn-brand-blue rounded-xl px-5 py-2.5 text-xs">
                  Open Customer Portal →
                </Link>
                <Link to="/destinations" className="btn-brand-orange rounded-xl px-5 py-2.5 text-xs">
                  Browse 12 Countries →
                </Link>
                <Link
                  to="/assistant"
                  className="rounded-xl border border-[#e7e8ec] bg-white px-5 py-2.5 text-xs text-[#0a0a0b] hover:bg-[#eaf1ff]"
                >
                  Ask AI Assistant →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. AI IMMIGRATION ASSISTANT PREVIEW BAND */}
      <section className="mx-auto w-full max-w-[1440px] px-[15px] pt-16 md:px-[30px]">
        <div className="storsee-card overflow-hidden rounded-3xl p-6 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF6EA] px-3 py-1 text-xs text-[#FE9203]">
                <Bot className="h-3.5 w-3.5" /> Free Immigration Information
              </span>
              <h2 className="mt-3 text-2xl text-[#0a0a0b] sm:text-3xl">
                Ask Our AI Immigration Assistant — Voice & Chat in English or Hindi
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5d6270]">
                Not sure which visa stream fits your profile? Chat with the VISAIGO Assistant for instant guidance on Student, Work, Visitor, and PR pathways—with browser voice input and audio playback.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/assistant"
                  className="btn-brand-blue inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs"
                >
                  <Sparkles className="h-4 w-4 text-[#FE9203]" />
                  <span>Open AI Immigration Assistant →</span>
                </Link>
                <Link
                  to="/destinations"
                  className="rounded-xl border border-[#e7e8ec] bg-[#f6f7f9] px-4 py-3 text-xs text-[#0847BA] hover:bg-[#eaf1ff]"
                >
                  Compare 12 Countries
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#e7e8ec] bg-[#f6f7f9] p-4">
                <div className="flex items-center justify-between border-b border-[#e7e8ec] pb-2.5 text-xs">
                  <span className="text-[#0847BA]">✦ VISAIGO Assistant Preview</span>
                  <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-[10px] text-emerald-800">
                    EN / HI Voice
                  </span>
                </div>
                <div className="mt-3 space-y-2.5 text-xs">
                  <div className="ml-auto max-w-[85%] rounded-xl bg-[#0847BA] px-3.5 py-2 text-white">
                    What documents do I need for Canada Student Visa?
                  </div>
                  <div className="max-w-[90%] rounded-xl border border-[#e7e8ec] bg-white px-3.5 py-2.5 text-[#3a3a42]">
                    You’ll need an unconditional DLI Offer Letter (LOA), GIC & tuition proof, IELTS scorecard, and a clear SOP. Packages start at $219.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. VERIFIED IMMIGRATION SPECIALISTS SHOWCASE CAROUSEL */}
      <section className="overflow-hidden bg-white py-16 lg:py-24">
        <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
          {/* Centered Reference-Style Heading */}
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FE9203]">
              <Star className="h-3 w-3 fill-[#FE9203] text-[#FE9203]" /> Regulated Specialists
            </span>
            <h2 className="font-display mt-3 text-3xl font-medium tracking-tight text-[#0a0a0b] sm:text-4xl lg:text-[42px]">
              Apply for your visa with{' '}
              <span className="font-editorial italic text-[#0847BA]">advisors</span> travelers trust
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-[#5d6270] sm:text-sm">
              Vetted RCIC, OISC, MARA, and European mobility advisors — verified by KYC and ready across 12 destinations.
            </p>
          </div>
        </div>

        {/* Horizontal Vertical Portrait Card Strip */}
        <div className="mx-auto mt-10 w-full max-w-[1440px] px-[15px] md:px-[30px]">
          <div
            ref={advisorTrackRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5"
          >
            {[
              {
                id: 'card-sarah',
                tier: 'RCIC • CANADA',
                name: 'Sarah Thompson',
                stat: '430+ approvals • Canada & USA',
                image: '/images/agent-1.jpg',
                countryId: 'canada',
              },
              {
                id: 'card-arjun',
                tier: 'OISC • UK & UAE',
                name: 'Arjun Mehta',
                stat: '680+ approvals • UK, Ireland & UAE',
                image: '/images/agent-2.jpg',
                countryId: 'united-kingdom',
              },
              {
                id: 'card-chloe',
                tier: 'MARA • OCEANIA',
                name: 'Chloe Bennett',
                stat: '315+ approvals • Australia & NZ',
                image: '/images/agent-3.jpg',
                countryId: 'australia',
              },
              {
                id: 'card-elena',
                tier: 'EU • SCHENGEN',
                name: 'Elena Rostova',
                stat: '410+ approvals • Germany & France',
                image: '/images/agent-5.jpg',
                countryId: 'germany',
              },
              {
                id: 'card-lukas',
                tier: 'RDG • GERMANY',
                name: 'Lukas Weber',
                stat: '290+ approvals • Swiss & Japan',
                image: '/images/agent-4.jpg',
                countryId: 'switzerland',
              },
              {
                id: 'card-desk',
                tier: '24H PASS',
                name: '1-on-1 Advisory Desk',
                stat: 'Unlock selected country • ₹499',
                image: '/images/visa-consult.jpg',
                countryId: 'united-states',
              },
            ].map((item) => (
              <Link
                key={item.id}
                to={`/customer/country/${item.countryId}`}
                className="group relative h-[350px] w-[240px] shrink-0 snap-start overflow-hidden rounded-[15px] border border-[#e7e8ec] bg-slate-900 shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:h-[395px] sm:w-[272px]"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />

                {/* Top-Left Clean White Tier Pill */}
                <span className="absolute left-3.5 top-3.5 rounded-[15px] bg-white px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-[#0847BA] shadow-sm">
                  {item.tier}
                </span>

                {/* Bottom-Left Advisor Name & Stats */}
                <div className="absolute inset-x-4 bottom-4 text-white">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display text-lg font-medium text-white">{item.name}</h3>
                    <BadgeCheck className="h-4 w-4 shrink-0 text-[#FE9203]" />
                  </div>
                  <p className="mt-0.5 text-xs text-slate-200">{item.stat}</p>
                </div>
              </Link>
            ))}
          </div>

          {/* Bottom Reference-Style Centered Carousel Controls */}
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                advisorTrackRef.current?.scrollBy({ left: -300, behavior: 'smooth' })
              }
              aria-label="Scroll advisors left"
              className="flex h-10 w-10 items-center justify-center rounded-[15px] border border-[#e7e8ec] bg-white text-[#0a0a0b] shadow-xs transition hover:border-[#0847BA] hover:text-[#0847BA] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <Link
              to="/customer"
              className="btn-brand-orange inline-flex items-center gap-2 rounded-[15px] px-6 py-3 text-xs font-medium shadow-md"
            >
              <span>Unlock country advisors</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() =>
                advisorTrackRef.current?.scrollBy({ left: 300, behavior: 'smooth' })
              }
              aria-label="Scroll advisors right"
              className="flex h-10 w-10 items-center justify-center rounded-[15px] border border-[#e7e8ec] bg-white text-[#0a0a0b] shadow-xs transition hover:border-[#0847BA] hover:text-[#0847BA] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 12. REAL CASE STUDIES & VERIFIED TESTIMONIALS */}
      <section id="case-studies" className="relative overflow-hidden border-y border-[#e7e8ec] bg-[#f6f8fc] py-16 lg:py-24">
        <div className="lp-grid-bg opacity-60" />
        <div className="relative mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
          {/* Header + Rating Summary Card */}
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-[15px] bg-[#eaf1ff] px-3 py-1 text-xs font-medium text-[#0847BA]">
                <Star className="h-3.5 w-3.5 fill-[#FE9203] text-[#FE9203]" /> Verified Approval Stories
              </span>
              <h2 className="font-display mt-3 text-3xl font-medium text-[#0a0a0b] sm:text-4xl lg:text-[42px]">
                Trusted by <span className="text-[#0847BA]">3,420+ approved travelers</span> worldwide.
              </h2>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#5d6270]">
                Real visa approval timelines and verified reviews from students, skilled professionals, and global travelers who unlocked verified country advisors on VISAIGO.
              </p>
            </div>

            <div className="bg-royal-navy rounded-[15px] p-5 text-white shadow-xl lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-display text-4xl font-medium text-white">4.9</span>
                    <div>
                      <div className="flex items-center gap-0.5 text-[#FE9203]">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className="h-4 w-4 fill-[#FE9203] text-[#FE9203]" />
                        ))}
                      </div>
                      <p className="mt-0.5 text-[11px] text-blue-100">
                        Verified Traveler Rating (3,420+)
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex -space-x-2.5">
                  {[
                    '/images/client-1.jpg',
                    '/images/client-2.jpg',
                    '/images/client-3.jpg',
                    '/images/client-4.jpg',
                  ].map((src) => (
                    <img
                      key={src}
                      src={src}
                      alt="Verified traveler"
                      className="h-10 w-10 rounded-[15px] border-2 border-[#0847BA] object-cover shadow-sm"
                    />
                  ))}
                </div>
              </div>

              <div className="mt-4 space-y-1.5 text-[11px]">
                {[
                  { label: '5 ★', pct: 92 },
                  { label: '4 ★', pct: 7 },
                  { label: '3 ★', pct: 1 },
                ].map((row) => (
                  <div key={row.label} className="flex items-center gap-2">
                    <span className="w-7 text-blue-100">{row.label}</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-[15px] bg-white/15">
                      <div
                        className="h-full rounded-[15px] bg-[#FE9203]"
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right font-mono text-blue-100">{row.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Spotlight Featured Approval Card */}
          {(() => {
            const featured = VISA_CASE_STUDIES[spotlightIndex % VISA_CASE_STUDIES.length];
            return (
              <div className="bg-royal-navy mt-8 overflow-hidden rounded-[15px] p-4 text-white shadow-xl sm:p-8">
                <div className="grid items-center gap-5 sm:gap-7 lg:grid-cols-12">
                  {/* Large Clean Traveler Portrait Tile */}
                  <div className="flex min-w-0 items-center gap-3.5 sm:gap-4 lg:col-span-4">
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[15px] border-2 border-white/25 shadow-lg sm:h-40 sm:w-40">
                      <img
                        src={featured.avatar}
                        alt={featured.applicant}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute bottom-1.5 left-1.5 inline-flex max-w-[85%] items-center gap-1.5 truncate rounded-[15px] bg-black/65 px-2 py-0.5 text-[9px] font-medium text-white backdrop-blur-md sm:bottom-2 sm:left-2 sm:text-[10px]">
                        <CountryFlag iso2={featured.iso2} alt={featured.destination} size="xs" />
                        <span className="truncate">{featured.destination}</span>
                      </span>
                    </div>
                    <div className="min-w-0 space-y-1 sm:space-y-1.5">
                      <span className="inline-flex items-center gap-1 rounded-[15px] bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-medium text-emerald-200 ring-1 ring-emerald-400/30">
                        <BadgeCheck className="h-3 w-3 shrink-0" /> Verified Outcome
                      </span>
                      <h3 className="truncate font-display text-base font-medium text-white sm:text-xl">
                        {featured.applicant}
                      </h3>
                      <p className="truncate text-xs text-blue-100">{featured.origin}</p>
                      <p className="truncate text-[11px] font-medium text-[#FE9203]">
                        {featured.visaType}
                      </p>
                      <p className="truncate text-[11px] text-blue-100/80">
                        Advisor: {featured.agentName}
                      </p>
                    </div>
                  </div>

                  {/* Quote & Navigation Controls */}
                  <div className="flex min-w-0 flex-col justify-between gap-4 border-t border-white/15 pt-4 sm:gap-5 sm:pt-5 lg:col-span-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                    <div>
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-[15px] bg-[#FE9203] px-3 py-1 text-[11px] font-medium text-white">
                          {featured.timeline} • {featured.badge}
                        </span>
                        <div className="flex items-center gap-1 text-[#FE9203]">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star key={s} className="h-3.5 w-3.5 fill-[#FE9203] text-[#FE9203]" />
                          ))}
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5 sm:gap-3">
                        <Quote className="mt-1 h-5 w-5 shrink-0 text-[#FE9203] sm:h-7 sm:w-7" />
                        <p className="font-display text-base leading-relaxed text-white sm:text-xl">
                          “{featured.quote}”
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      {/* Clickable Story Selector Dots */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {VISA_CASE_STUDIES.map((cs, idx) => (
                          <button
                            key={cs.id}
                            type="button"
                            onClick={() => setSpotlightIndex(idx)}
                            className={`inline-flex items-center gap-1.5 rounded-[15px] px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                              idx === spotlightIndex % VISA_CASE_STUDIES.length
                                ? 'bg-white text-[#0847BA]'
                                : 'bg-white/10 text-blue-100 hover:bg-white/20'
                            }`}
                          >
                            <CountryFlag iso2={cs.iso2} alt={cs.destination} size="xs" />
                            <span>{cs.applicant.split(' ')[0]}</span>
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSpotlightIndex(
                              (prev) => (prev - 1 + VISA_CASE_STUDIES.length) % VISA_CASE_STUDIES.length
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-[15px] border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                          aria-label="Previous testimonial"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSpotlightIndex((prev) => (prev + 1) % VISA_CASE_STUDIES.length)
                          }
                          className="btn-brand-orange flex h-9 w-9 items-center justify-center rounded-[15px] cursor-pointer"
                          aria-label="Next testimonial"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Filter Pills */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'All', label: 'All Reviews' },
                { id: 'Student', label: 'Student Visas' },
                { id: 'Work', label: 'Work Permits' },
                { id: 'Residency', label: 'PR & Golden Visas' },
                { id: 'Tourist', label: 'Tourist & Schengen' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setTestimonialFilter(tab.id)}
                  className={`rounded-[15px] px-4 py-2 text-xs font-medium transition cursor-pointer ${
                    testimonialFilter === tab.id
                      ? 'bg-[#0847BA] text-white shadow-sm'
                      : 'bg-white text-[#5d6270] ring-1 ring-[#e7e8ec] hover:bg-[#eaf1ff] hover:text-[#0847BA]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <Award className="h-4 w-4" /> 100% Verified Traveler Submissions
            </div>
          </div>

          {/* 6-Card Storsee Testimonials Bento Grid */}
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {VISA_CASE_STUDIES.filter(
              (c) => testimonialFilter === 'All' || c.category === testimonialFilter
            ).map((cs) => (
              <div
                key={cs.id}
                className="storsee-card flex flex-col justify-between rounded-[15px] p-4 transition hover:-translate-y-1 hover:border-[#0847BA]/40 hover:shadow-lg sm:p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={cs.avatar}
                        alt={cs.applicant}
                        className="h-12 w-12 shrink-0 rounded-[15px] object-cover ring-2 ring-[#eaf1ff]"
                      />
                      <div>
                        <div className="flex items-center gap-1">
                          <h3 className="font-display text-sm font-medium text-[#0a0a0b]">
                            {cs.applicant}
                          </h3>
                          <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                        </div>
                        <p className="text-[11px] text-[#5d6270]">
                          {cs.origin} • {cs.date}
                        </p>
                      </div>
                    </div>

                    <span className="rounded-[15px] bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-700 ring-1 ring-emerald-200">
                      {cs.timeline}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 rounded-[15px] bg-[#f9fafc] px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#0847BA]">
                      <CountryFlag iso2={cs.iso2} alt={cs.destination} size="xs" />
                      <span>{cs.destination} • {cs.visaType}</span>
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="h-3 w-3 fill-[#FE9203] text-[#FE9203]" />
                      ))}
                    </div>
                  </div>

                  <p className="mt-3.5 text-xs leading-relaxed text-[#3a3a42]">“{cs.quote}”</p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#e7e8ec] pt-4">
                  <span className="rounded-[15px] bg-[#FFF6EA] px-2.5 py-1 text-[10px] font-medium text-[#FE9203] ring-1 ring-[#FFE1B8]">
                    {cs.badge}
                  </span>
                  <Link
                    to={`/customer/country/${cs.countryId || 'canada'}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0847BA] hover:underline"
                  >
                    <span>Explore {cs.destination}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 13. DOWNLOAD MOBILE APP SECTION */}
      <section className="border-b border-[#e7e8ec] bg-gradient-to-br from-[#eaf1ff]/70 via-white to-[#FFF6EA]/70 py-16">
        <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#0847BA] px-3 py-1 text-xs text-white">
                <Smartphone className="h-3.5 w-3.5 text-[#FE9203]" /> Mobile Companion App
              </span>
              <h2 className="mt-4 text-3xl tracking-tight text-[#0a0a0b] sm:text-4xl">
                Download the VISAIGO App on iOS, Android & Desktop
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#5d6270]">
                Carry your verified passport status, offline embassy checklists, AI Assistant, and 1-tap WhatsApp agent chat wherever you travel.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <Link
                  to="/how-to-download"
                  className="btn-brand-blue flex items-center gap-3 rounded-2xl px-4 py-3"
                >
                  <Smartphone className="h-6 w-6 text-[#FE9203]" />
                  <div>
                    <span className="block text-[10px] text-blue-100">Download for</span>
                    <span className="text-xs">Android / APK</span>
                  </div>
                </Link>

                <Link
                  to="/how-to-download"
                  className="btn-brand-orange flex items-center gap-3 rounded-2xl px-4 py-3"
                >
                  <Download className="h-6 w-6 text-white" />
                  <div>
                    <span className="block text-[10px] text-amber-50">Install on</span>
                    <span className="text-xs">iPhone / iOS</span>
                  </div>
                </Link>

                <Link
                  to="/how-to-download"
                  className="storsee-card flex items-center gap-3 rounded-2xl px-4 py-3 text-[#0a0a0b] transition hover:border-[#0847BA]"
                >
                  <QrCode className="h-6 w-6 text-[#0847BA]" />
                  <div>
                    <span className="block text-[10px] text-[#5d6270]">Step-by-Step</span>
                    <span className="text-xs text-[#0847BA]">How to Download →</span>
                  </div>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="storsee-card rounded-3xl p-6">
                <div className="flex items-center gap-4">
                  <img
                    src="/images/visa-consult.jpg"
                    alt="VISAIGO specialist mobile support"
                    className="h-24 w-24 rounded-2xl object-cover"
                  />
                  <div>
                    <span className="rounded-xl bg-emerald-100 px-2.5 py-0.5 text-[10px] text-emerald-800">
                      VISAIGO App v2.4 Ready
                    </span>
                    <h3 className="mt-1.5 text-base text-[#0a0a0b]">
                      Instant Mobile Dashboard
                    </h3>
                    <p className="mt-1 text-xs text-[#5d6270]">
                      Floating mobile dock with AI Help, Visas, Customer, and Portal Drawer.
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#f0f1f4] pt-4">
                  <span className="text-xs text-[#5d6270]">
                    Works offline at VFS & Embassies
                  </span>
                  <Link
                    to="/how-to-download"
                    className="text-xs text-[#0847BA] hover:text-[#FE9203] hover:underline"
                  >
                    Read Install Guide →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 14. FAQ + FREE EMBASSY CHECKLIST CAPTURE */}
      <section id="faq" className="mx-auto w-full max-w-[1440px] px-[15px] py-16 md:px-[30px]">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-xs uppercase tracking-widest text-[#FE9203]">
              Applicant & Partner Questions
            </span>
            <h2 className="mt-1 text-3xl text-[#0a0a0b]">Frequently Asked Questions</h2>

            <div className="mt-6 space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="storsee-card overflow-hidden rounded-2xl">
                    <button
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm text-[#0a0a0b] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <HelpCircle className="h-4 w-4 shrink-0 text-[#0847BA]" />
                        <span>{item.q}</span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#5d6270] transition ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#e7e8ec] bg-[#f6f7f9] px-5 py-4 text-xs leading-relaxed text-[#5d6270]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-royal-navy relative overflow-hidden rounded-3xl p-7 text-white shadow-xl sm:p-8">
              <img
                src="/images/visa-airport.jpg"
                alt="Global flight checklist"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
              />
              <div className="relative">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FE9203] text-white">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-2xl">
                  Get the 2026 Country Visa Document Checklist
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-blue-100">
                  Receive updated financial thresholds, embassy fee tables, and SOP structures for Canada, UK, Australia, Germany, and USA.
                </p>

                <form onSubmit={handleChecklistRequest} className="mt-5 space-y-3">
                  <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 backdrop-blur-sm">
                    <Mail className="h-4 w-4 text-blue-100" />
                    <input
                      type="email"
                      required
                      value={checklistEmail}
                      onChange={(e) => setChecklistEmail(e.target.value)}
                      placeholder="Enter your email address..."
                      className="w-full bg-transparent text-xs text-white placeholder-blue-100 outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-brand-orange w-full rounded-xl py-3 text-xs cursor-pointer"
                  >
                    Send Free Visa Checklist →
                  </button>
                </form>

                <p className="mt-3 text-[11px] text-blue-100">
                  Instant digital PDF summary • Zero spam.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Work Showcase Video Preview Modal */}
      {videoPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e7e8ec] px-5 py-3.5">
              <div>
                <p className="text-sm font-medium text-[#0a0a0b]">{videoPreview.video.title}</p>
                <p className="text-[11px] text-[#5d6270]">
                  {videoPreview.agent.agency} • {videoPreview.agent.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVideoPreview(null)}
                className="rounded-lg p-1.5 text-[#5d6270] hover:bg-[#f6f7f9] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="bg-slate-950">
              {/\.(mp4|webm|mov)$/i.test(videoPreview.video.videoUrl || '') ? (
                <video
                  src={videoPreview.video.videoUrl}
                  controls
                  autoPlay
                  className="max-h-[380px] w-full object-contain"
                />
              ) : (
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={videoPreview.video.videoUrl || '/images/visa-consult.jpg'}
                    alt={videoPreview.video.title}
                    className="h-full w-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/35 p-4 text-center text-white">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FE9203] text-white shadow-lg">
                      <Video className="h-6 w-6" />
                    </span>
                    <p className="mt-3 text-sm font-medium">{videoPreview.video.title}</p>
                    <p className="mt-1 max-w-md text-xs text-slate-200">{videoPreview.video.caption}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 px-5 py-3.5">
              <p className="text-xs text-[#5d6270]">{videoPreview.video.caption}</p>
              <button
                type="button"
                onClick={() => {
                  const ag = videoPreview.agent;
                  setVideoPreview(null);
                  initiateWhatsAppConnection({
                    customer: activeCustomer,
                    agent: ag,
                    country: { name: ag.officeAddress || 'Global' },
                    packageInfo: { title: `${ag.agentType.replace('_', ' ')} Free Inquiry`, price: 0 },
                    initiator: 'customer',
                    isFreeHomeConnect: true,
                  });
                }}
                className="shrink-0 rounded-xl bg-[#25D366] px-4 py-2 text-xs font-medium text-slate-950 cursor-pointer"
              >
                Chat on WhatsApp →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
