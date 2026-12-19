import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  Globe2,
  Landmark,
  Plane,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import AgentCard from '../components/AgentCard';

const CATEGORY_CONFIG = {
  visa_verifier: {
    type: 'visa_verifier',
    eyebrow: 'VISA APPLICATION REVIEW',
    title: 'Visa Verifiers',
    subtitle: 'Browse verifiers free, then pay per application for document review. Check replies in your customer dashboard.',
    bannerImage: '/images/visa-audit.jpg',
    fallbackImage: '/images/visa-docs.jpg',
    icon: FileText,
    accentBadge: 'bg-blue-500/20 text-blue-100 border-blue-400/30',
    pillBg: 'bg-blue-50 text-blue-700 ring-blue-200',
    quickFilters: ['All', 'Student', 'Work', 'Visitor', 'Business', 'Transit'],
    highlights: ['Application document review', 'Per-application fee', 'Reports in your dashboard'],
  },
  legal_advisor: {
    type: 'legal_advisor',
    eyebrow: 'IMMIGRATION LEGAL GUIDANCE • FREE FOR CUSTOMERS',
    title: 'Immigration Legal Advisors',
    subtitle: 'Browse legal advisors for refusals, appeals, work permits and residency. Profiles and in-app chat are free for customers.',
    bannerImage: '/images/visa-consult.jpg',
    fallbackImage: '/images/visa-embassy.jpg',
    icon: Scale,
    accentBadge: 'bg-blue-500/20 text-blue-100 border-blue-400/30',
    pillBg: 'bg-blue-50 text-blue-700 ring-blue-200',
    quickFilters: ['All', 'Appeal', 'Refusal', 'Residency', 'Work'],
    highlights: ['Immigration case guidance', 'Advisor mini-websites', 'Free customer access'],
  },
  student_loan: {
    type: 'student_loan',
    slug: '/student-loan-agents',
    eyebrow: 'OVERSEAS EDUCATION FINANCING • FREE FOR CUSTOMERS',
    title: 'Verified Student Loan Specialists',
    subtitle:
      'Compare collateral and non-collateral education loans. Browse specialists and open profiles free — no country pass needed.',
    bannerImage: '/images/banner-student-loan.jpg',
    fallbackImage: '/images/visa-consult.jpg',
    icon: Landmark,
    accentBadge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
    pillBg: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    quickFilters: ['All', 'Non-Collateral', 'GIC', 'UK CAS', 'Public Bank', 'Forex'],
    highlights: [
      'Funding and paperwork guidance',
      'Free profiles and in-app chat',
      'Collateral and non-collateral options',
    ],
  },
  passport: {
    type: 'passport',
    slug: '/passport-agents',
    eyebrow: 'PASSPORT DESK, TATKAL & PCC • FREE FOR CUSTOMERS',
    title: 'Verified Passport & Documentation Agents',
    subtitle:
      'Fresh passport, Tatkal, renewals, Apostille and PCC specialists. Browse and chat free — no country pass needed.',
    bannerImage: '/images/banner-passport.jpg',
    fallbackImage: '/images/visa-passport.jpg',
    icon: ShieldCheck,
    accentBadge: 'bg-amber-500/20 text-amber-200 border-amber-400/30',
    pillBg: 'bg-orange-50 text-[#FE9203] ring-orange-200',
    quickFilters: ['All', 'Tatkal', 'Renewal', 'PCC', 'Apostille', 'Correction'],
    highlights: [
      'Applications, renewals and Tatkal',
      'Free profiles for customers',
      'In-app chat with verified agents',
    ],
  },
  flight_ticket: {
    type: 'flight_ticket',
    slug: '/flight-ticket-agents',
    eyebrow: 'STUDENT FARES & INTERNATIONAL ROUTES • FREE FOR CUSTOMERS',
    title: 'Verified International Flight Ticket Agents',
    subtitle:
      'Student fares, baggage-heavy itineraries and booking support. Browse specialists free — no country pass needed.',
    bannerImage: '/images/banner-flight-tickets.jpg',
    fallbackImage: '/images/visa-airport.jpg',
    icon: Plane,
    accentBadge: 'bg-purple-500/20 text-purple-200 border-purple-400/30',
    pillBg: 'bg-purple-50 text-purple-700 ring-purple-200',
    quickFilters: ['All', 'Student', 'Baggage', 'PNR', 'Group', 'Rescheduling'],
    highlights: [
      'Student and international routes',
      'Free profiles for customers',
      'In-app chat with verified agents',
    ],
  },
};

export default function ServiceCategoryPage({ category = 'student_loan' }) {
  const navigate = useNavigate();
  const { agents, countries } = useDemo();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState('All');

  const cfg = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.student_loan;
  const IconComp = cfg.icon;

  function openAgent(ag) {
    navigate(`/specialists/${ag.id}`);
  }

  const categoryAgents = useMemo(
    () =>
      agents.filter(
        (a) =>
          a.agentType === cfg.type &&

          (a.agentType === 'visa_verifier' || a.subscriptionStatus === 'active')
      ),
    [agents, cfg.type]
  );

  const filteredAgents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categoryAgents.filter((ag) => {
      const textBlob = [
        ag.agency,
        ag.name,
        ag.brandTagline,
        ag.bio,
        ag.officeAddress,
        ...(ag.servicesOffered || []),
        ...(ag.posts || []).map((p) => `${p.title} ${p.description}`),
      ]
        .join(' ')
        .toLowerCase();

      const matchQuery = !q || textBlob.includes(q);
      const matchTag =
        activeTag === 'All' || textBlob.includes(activeTag.toLowerCase());
      return matchQuery && matchTag;
    });
  }, [categoryAgents, searchQuery, activeTag]);

  const totalClientsHelped = useMemo(
    () => categoryAgents.reduce((acc, a) => acc + Number(a.clientsHelped || 0), 0),
    [categoryAgents]
  );

  const avgRating = useMemo(() => {
    if (!categoryAgents.length) return '—';
    const sum = categoryAgents.reduce((acc, a) => acc + Number(a.rating || 0), 0);
    return (sum / categoryAgents.length).toFixed(2);
  }, [categoryAgents]);

  return (
    <div className="min-h-screen bg-[#f6f8fc] pb-24">
      {/* FULL-WIDTH PROFESSIONAL CATEGORY HERO BANNER */}
      <section className="bg-royal-navy relative overflow-hidden text-white">
        <img
          src={cfg.bannerImage}
          alt={cfg.title}
          onError={(e) => {
            if (e.currentTarget.src !== window.location.origin + cfg.fallbackImage) {
              e.currentTarget.src = cfg.fallbackImage;
            }
          }}
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#041438]/95 via-[#072663]/85 to-[#0847BA]/60" />

        <div className="relative mx-auto w-full max-w-[1440px] px-[15px] pt-24 pb-12 sm:pt-28 sm:pb-16 md:px-[30px] lg:pb-20">
          {/* Quick Category Switcher Pills */}
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {[
              { path: '/student-loan-agents', label: 'Student Loan Agents', key: 'student_loan', icon: Landmark },
              { path: '/passport-agents', label: 'Passport Agents', key: 'passport', icon: ShieldCheck },
              { path: '/flight-ticket-agents', label: 'Flight Ticket Agents', key: 'flight_ticket', icon: Plane },
              { path: '/visa-verifiers', label: 'Visa Verifiers', key: 'visa_verifier', icon: FileText },
              { path: '/legal-advisors', label: 'Legal Advisors', key: 'legal_advisor', icon: Scale },
            ].map((item) => {
              const TabIcon = item.icon;
              const isCurrent = item.key === cfg.type;
              return (
                <Link
                  key={item.key}
                  to={item.path}
                  onClick={() => {
                    setSearchQuery('');
                    setActiveTag('All');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium backdrop-blur-md transition ${
                    isCurrent
                      ? 'bg-[#FE9203] text-white shadow-md'
                      : 'border border-white/20 bg-white/10 text-blue-100 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  <TabIcon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-1.5 text-[11px] font-medium tracking-wider backdrop-blur-md ${cfg.accentBadge}`}
              >
                <IconComp className="h-3.5 w-3.5" />
                {cfg.eyebrow}
              </span>

              <h1 className="font-display mt-4 text-3xl leading-[1.08] tracking-tight text-white sm:text-5xl">
                {cfg.title}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base">
                {cfg.subtitle}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                {cfg.highlights.map((h) => (
                  <span
                    key={h}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-white backdrop-blur-md"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#FE9203]" />
                    <span>{h}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Live Directory Metrics Panel */}
            <div className="grid grid-cols-3 gap-2.5 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-xl lg:col-span-4">
              <div className="rounded-xl bg-white/10 p-3 text-center">
                <p className="font-display text-xl font-medium text-white sm:text-2xl">
                  {categoryAgents.length}
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-wider text-blue-100">
                  Verified Desks
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-3 text-center">
                <p className="font-display text-xl font-medium text-[#FE9203] sm:text-2xl">
                  {totalClientsHelped.toLocaleString('en-IN')}+
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-wider text-blue-100">
                  Cases Handled
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-3 text-center">
                <p className="font-display text-xl font-medium text-emerald-300 sm:text-2xl">
                  {avgRating}
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-wider text-blue-100">
                  Avg Rating
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH & SPECIALTY FILTER BAR */}
      <section className="mx-auto w-full max-w-[1440px] px-[15px] pt-7 md:px-[30px]">
        <div className="storsee-card flex flex-col justify-between gap-4 rounded-2xl p-4 sm:p-5 lg:flex-row lg:items-center">
          <div className="flex flex-1 items-center gap-2.5 rounded-xl border border-[#e7e8ec] bg-[#f8fafc] px-3.5 py-2.5">
            <Search className="h-4 w-4 shrink-0 text-[#5d6270]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${cfg.title.toLowerCase()} by agency, city, or service...`}
              className="w-full bg-transparent text-xs text-[#0a0a0b] outline-none sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {cfg.quickFilters.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag)}
                className={`rounded-xl px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                  activeTag === tag
                    ? 'bg-[#0847BA] text-white shadow-sm'
                    : 'border border-[#e7e8ec] bg-white text-[#5d6270] hover:text-[#0a0a0b]'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* VERIFIED AGENT CARD DIRECTORY */}
      <section className="mx-auto w-full max-w-[1440px] px-[15px] pt-7 md:px-[30px]">
        {filteredAgents.length === 0 ? (
          <div className="storsee-card rounded-2xl p-12 text-center">
            <Briefcase className="mx-auto h-10 w-10 text-[#0847BA]/60" />
            <h2 className="font-display mt-3 text-xl font-medium text-[#0a0a0b]">
              No matching verified specialists found
            </h2>
            <p className="mt-1 text-xs text-[#5d6270]">
              Try clearing your search or filter, or check back as new specialists join.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveTag('All');
              }}
              className="btn-brand-blue mt-4 rounded-xl px-4 py-2 text-xs font-medium cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredAgents.map((ag) => (
              <AgentCard
                key={ag.id}
                agent={ag}
                countries={countries}
                fallbackBanner={cfg.bannerImage}
                onOpen={openAgent}
              />
            ))}
          </div>
        )}
      </section>

      {/* AGENT PARTNER CTA BANNER */}
      <section className="mx-auto mt-12 w-full max-w-[1440px] px-[15px] md:px-[30px]">
        <div className="storsee-card flex flex-col items-start justify-between gap-5 rounded-2xl bg-gradient-to-r from-[#eff6ff] via-white to-[#fff7ed] p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#0847BA]/10 px-3 py-1 text-[11px] font-medium text-[#0847BA]">
              <Building2 className="h-3.5 w-3.5" /> Partner With VISAIGO
            </span>
            <h2 className="font-display mt-2.5 text-xl font-medium text-[#0a0a0b] sm:text-2xl">
              Are you a licensed {cfg.title.replace('Verified ', '').replace(/s$/, '')}?
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5d6270] sm:text-sm">
              Already have a partner account? Sign in to manage your profile and customer inquiries.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/agent"
              className="btn-brand-orange inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-medium"
            >
              <Sparkles className="h-4 w-4" />
              <span>Agent sign in</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/destinations"
              className="inline-flex items-center gap-2 rounded-xl border border-[#e7e8ec] bg-white px-4 py-3 text-xs font-medium text-[#0a0a0b] hover:border-[#0847BA]"
            >
              <Globe2 className="h-4 w-4 text-[#0847BA]" />
              <span>Browse 195 Countries</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
