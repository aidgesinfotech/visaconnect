import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  Globe2,
  Landmark,
  MapPin,
  MessageCircle,
  Plane,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Video,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import CountryFlag from '../components/CountryFlag';

const CATEGORY_CONFIG = {
  student_loan: {
    type: 'student_loan',
    slug: '/student-loan-agents',
    eyebrow: 'OVERSEAS EDUCATION FINANCING • 100% FREE CUSTOMER ACCESS',
    title: 'Verified Student Loan Specialists',
    subtitle:
      'Compare collateral & non-collateral education loans up to ₹1.5 Cr from top public banks, private banks, and global NBFCs. Review sanction posts, real ROI guides, and connect free with KYC-verified loan advisors.',
    bannerImage: '/images/banner-student-loan.jpg',
    fallbackImage: '/images/visa-consult.jpg',
    icon: Landmark,
    accentBadge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
    pillBg: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    quickFilters: ['All', 'Non-Collateral', 'GIC', 'UK CAS', 'Public Bank', 'Forex'],
    highlights: [
      '48–72 Hr Embassy-Compliant Sanction Letters',
      'Zero Platform Commission • Direct WhatsApp',
      'Collateral, Non-Collateral & Co-Applicant Structuring',
    ],
  },
  passport: {
    type: 'passport',
    slug: '/passport-agents',
    eyebrow: 'PASSPORT DESK, TATKAL & PCC • 100% FREE CUSTOMER ACCESS',
    title: 'Verified Passport & Documentation Agents',
    subtitle:
      'Fast-track fresh passport applications, same-week Tatkal PSK slots, lost/damaged re-issues, MEA Apostille, name/DOB corrections, and Police Clearance Certificates (PCC) with pre-audited annexures.',
    bannerImage: '/images/banner-passport.jpg',
    fallbackImage: '/images/visa-passport.jpg',
    icon: ShieldCheck,
    accentBadge: 'bg-amber-500/20 text-amber-200 border-amber-400/30',
    pillBg: 'bg-orange-50 text-[#FE9203] ring-orange-200',
    quickFilters: ['All', 'Tatkal', 'Renewal', 'PCC', 'Apostille', 'Correction'],
    highlights: [
      'Pre-Screened Annexures to Prevent PSK Objections',
      'Tatkal, Normal, Renewal, Minor & Lost Passport Desk',
      'MEA Apostille & Embassy Police Clearance Support',
    ],
  },
  flight_ticket: {
    type: 'flight_ticket',
    slug: '/flight-ticket-agents',
    eyebrow: 'STUDENT FARES & EMBASSY ITINERARIES • 100% FREE CUSTOMER ACCESS',
    title: 'Verified International Flight Ticket Agents',
    subtitle:
      'Book IATA consolidated student fares with 46kg+ extra baggage allowances, flexible date changes, group departure blocks, and 100% verifiable GDS flight itineraries accepted by embassies & VFS centers.',
    bannerImage: '/images/banner-flight-tickets.jpg',
    fallbackImage: '/images/visa-airport.jpg',
    icon: Plane,
    accentBadge: 'bg-purple-500/20 text-purple-200 border-purple-400/30',
    pillBg: 'bg-purple-50 text-purple-700 ring-purple-200',
    quickFilters: ['All', 'Student', 'Baggage', 'PNR', 'Group', 'Rescheduling'],
    highlights: [
      'Extra-Baggage Student Consolidated Airline Fares',
      'Live Airline-Verifiable Hold PNR for Visa Filing',
      'Transparent Fare Breakdown & 24/7 Rescheduling Desk',
    ],
  },
};

export default function ServiceCategoryPage({ category = 'student_loan' }) {
  const navigate = useNavigate();
  const { agents, countries, activeCustomer, initiateWhatsAppConnection } = useDemo();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState('All');

  const cfg = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.student_loan;
  const IconComp = cfg.icon;

  const categoryAgents = useMemo(
    () =>
      agents.filter(
        (a) =>
          a.agentType === cfg.type &&
          a.verificationStatus === 'verified' &&
          a.subscriptionStatus === 'active'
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

  const totalPosts = useMemo(
    () =>
      categoryAgents.reduce(
        (acc, a) => acc + (a.posts || []).length + (a.workShowcaseVideos || []).length,
        0
      ),
    [categoryAgents]
  );

  const countryMap = useMemo(() => {
    const map = {};
    for (const c of countries) map[c.id] = c;
    return map;
  }, [countries]);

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

        <div className="relative mx-auto w-full max-w-[1440px] px-[15px] py-12 sm:py-16 md:px-[30px] lg:py-20">
          {/* Quick Category Switcher Pills */}
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {[
              { path: '/student-loan-agents', label: 'Student Loan Agents', key: 'student_loan', icon: Landmark },
              { path: '/passport-agents', label: 'Passport Agents', key: 'passport', icon: ShieldCheck },
              { path: '/flight-ticket-agents', label: 'Flight Ticket Agents', key: 'flight_ticket', icon: Plane },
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
                  {totalPosts}
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-wider text-blue-100">
                  Posts &amp; Videos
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
              placeholder={`Search verified ${cfg.title.toLowerCase()} by agency, city, service, or post topic...`}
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
              Try clearing your search or filter, or check back as newly KYC-approved partners join.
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
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredAgents.map((ag) => {
              const postCount = (ag.posts || []).length;
              const videoCount = (ag.workShowcaseVideos || []).length;
              const latestPost = (ag.posts || [])[0];
              const latestVideo = (ag.workShowcaseVideos || [])[0];
              const cardBanner =
                latestPost?.mediaType === 'image' && latestPost?.mediaUrl
                  ? latestPost.mediaUrl
                  : latestVideo?.videoUrl && !/\.(mp4|webm|mov)$/i.test(latestVideo.videoUrl)
                  ? latestVideo.videoUrl
                  : cfg.bannerImage;

              return (
                <article
                  key={ag.id}
                  className="storsee-card group flex flex-col justify-between overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1 hover:border-[#0847BA]/45 hover:shadow-xl"
                >
                  {/* Clickable Top Visual + Card Header -> Specialist Detail Page */}
                  <div>
                    <div
                      onClick={() => navigate(`/specialists/${ag.id}`)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          navigate(`/specialists/${ag.id}`);
                        }
                      }}
                      className="cursor-pointer"
                    >
                      <div className="relative h-44 overflow-hidden bg-slate-900">
                        <img
                          src={cardBanner}
                          alt={ag.agency}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#041438]/90 via-[#041438]/35 to-transparent" />

                        <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                          <span className={`rounded-xl px-2.5 py-1 text-[10px] font-medium ring-1 ${cfg.pillBg}`}>
                            5-Part KYC Verified • FREE
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-xl bg-black/60 px-2.5 py-1 text-[11px] font-medium text-[#FE9203] backdrop-blur-md">
                            <Star className="h-3 w-3 fill-[#FE9203]" /> {ag.rating}
                          </span>
                        </div>

                        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end gap-3 text-white">
                          <img
                            src={ag.brandLogo || ag.avatar}
                            alt={ag.agency}
                            className="h-12 w-12 shrink-0 rounded-xl border-2 border-white/80 bg-white object-cover shadow-md"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1">
                              <h2 className="truncate font-display text-base font-medium text-white">
                                {ag.agency}
                              </h2>
                              <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                            </div>
                            <p className="truncate text-xs text-blue-100">
                              {ag.name} • {ag.experienceYears} yrs exp
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 pb-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5d6270]">
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FE9203]" />
                            <span className="truncate">{ag.officeAddress || 'Pan-India & Global Desk'}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 font-medium text-[#0847BA]">
                            <Users className="h-3.5 w-3.5" /> {ag.clientsHelped}+ helped
                          </span>
                        </div>

                        {ag.brandTagline && (
                          <p className="mt-3 rounded-xl border border-[#e7e8ec] bg-[#f8fafc] px-3 py-2 text-xs font-medium text-[#0a0a0b]">
                            “{ag.brandTagline}”
                          </p>
                        )}

                        <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#5d6270]">
                          {ag.bio}
                        </p>

                        {/* Services Offered */}
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {(ag.servicesOffered || []).slice(0, 3).map((srv) => (
                            <span
                              key={srv}
                              className="rounded-lg bg-[#eaf1ff] px-2.5 py-1 text-[10px] font-medium text-[#0847BA]"
                            >
                              {srv}
                            </span>
                          ))}
                        </div>

                        {/* Covered Countries With Actual Flags */}
                        {(ag.countries || []).length > 0 && (
                          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                            {(ag.countries || []).slice(0, 5).map((cid) => {
                              const cObj = countryMap[cid];
                              if (!cObj) return null;
                              return (
                                <span
                                  key={cid}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#e7e8ec] bg-white px-2 py-0.5 text-[10px] text-[#3a3a42]"
                                >
                                  <CountryFlag country={cObj} size="xs" />
                                  <span>{cObj.name}</span>
                                </span>
                              );
                            })}
                          </div>
                        )}

                        {/* Posts & Videos Activity Preview */}
                        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-[11px]">
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#0a0a0b]">
                            <FileText className="h-3.5 w-3.5 text-[#0847BA]" />
                            {postCount} Posts
                          </span>
                          <span className="text-[#cbd5e1]">•</span>
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#0a0a0b]">
                            <Video className="h-3.5 w-3.5 text-[#FE9203]" />
                            {videoCount} Videos
                          </span>
                          <span className="ml-auto inline-flex items-center gap-1 font-medium text-[#0847BA] group-hover:translate-x-0.5 transition">
                            Open Details <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer CTAs */}
                  <div className="grid grid-cols-2 gap-2.5 border-t border-[#e7e8ec] bg-[#f9fafc] p-4">
                    <Link
                      to={`/specialists/${ag.id}`}
                      className="btn-brand-blue inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-medium"
                    >
                      <span>View Profile</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        initiateWhatsAppConnection({
                          customer: activeCustomer,
                          agent: ag,
                          country: { name: ag.officeAddress || 'India / Global' },
                          packageInfo: { title: `${cfg.title} (Free Inquiry)`, price: 0 },
                          initiator: 'customer',
                          isFreeHomeConnect: true,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] py-2.5 text-xs font-medium text-slate-950 shadow-sm transition hover:bg-[#20bd5a] cursor-pointer"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp Free</span>
                    </button>
                  </div>
                </article>
              );
            })}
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
              Register your agency, complete 5-part KYC, publish posts &amp; video case studies, and get displayed free to thousands of verified students and international travelers.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/agent"
              className="btn-brand-orange inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-medium"
            >
              <Sparkles className="h-4 w-4" />
              <span>Join Agent Portal</span>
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
