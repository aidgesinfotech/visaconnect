import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  FileText,
  Globe2,
  Landmark,
  Languages,
  Lock,
  MapPin,
  MessageCircle,
  Plane,
  Play,
  ShieldCheck,
  Star,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import CountryFlag from '../components/CountryFlag';

const TYPE_META = {
  student_loan: {
    label: 'Student Loan Specialist',
    backPath: '/student-loan-agents',
    backLabel: 'All Student Loan Agents',
    banner: '/images/banner-student-loan.jpg',
    fallback: '/images/visa-consult.jpg',
    icon: Landmark,
    isFreeForCustomer: true,
    badgeCls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
  },
  passport: {
    label: 'Passport Assistance Agent',
    backPath: '/passport-agents',
    backLabel: 'All Passport Agents',
    banner: '/images/banner-passport.jpg',
    fallback: '/images/visa-passport.jpg',
    icon: ShieldCheck,
    isFreeForCustomer: true,
    badgeCls: 'bg-amber-500/20 text-amber-200 border-amber-400/30',
  },
  flight_ticket: {
    label: 'Flight Ticket Agent',
    backPath: '/flight-ticket-agents',
    backLabel: 'All Flight Ticket Agents',
    banner: '/images/banner-flight-tickets.jpg',
    fallback: '/images/visa-airport.jpg',
    icon: Plane,
    isFreeForCustomer: true,
    badgeCls: 'bg-purple-500/20 text-purple-200 border-purple-400/30',
  },
  visa: {
    label: 'Licensed Visa Consultant',
    backPath: '/destinations',
    backLabel: 'All Visa Destinations',
    banner: '/images/visa-embassy.jpg',
    fallback: '/images/dest-canada.jpg',
    icon: Globe2,
    isFreeForCustomer: false,
    badgeCls: 'bg-blue-500/20 text-blue-100 border-blue-400/30',
  },
};

export default function SpecialistDetailPage() {
  const { agentId } = useParams();
  const navigate = useNavigate();
  const {
    agents,
    countries,
    activeCustomer,
    getCountryPassStatus,
    initiateWhatsAppConnection,
  } = useDemo();

  const [previewMedia, setPreviewMedia] = useState(null);
  const [nowMs] = useState(() => Date.now());

  const agent = useMemo(
    () => agents.find((a) => a.id === agentId),
    [agents, agentId]
  );

  const coveredCountries = useMemo(() => {
    if (!agent) return [];
    const set = new Set(agent.countries || []);
    return countries.filter((c) => set.has(c.id));
  }, [agent, countries]);

  const relatedAgents = useMemo(() => {
    if (!agent) return [];
    return agents
      .filter(
        (a) =>
          a.id !== agent.id &&
          a.agentType === agent.agentType &&
          a.verificationStatus === 'verified' &&
          a.subscriptionStatus === 'active'
      )
      .slice(0, 3);
  }, [agents, agent]);

  if (!agent) {
    return (
      <div className="min-h-[70vh] bg-[#f6f8fc] px-4 py-20 text-center">
        <div className="storsee-card mx-auto max-w-lg rounded-2xl p-8">
          <ShieldCheck className="mx-auto h-10 w-10 text-[#0847BA]" />
          <h1 className="font-display mt-3 text-2xl font-medium text-[#0a0a0b]">
            Specialist profile not found
          </h1>
          <p className="mt-2 text-xs text-[#5d6270]">
            This partner profile may have moved or is still awaiting verification.
          </p>
          <Link
            to="/student-loan-agents"
            className="btn-brand-blue mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-medium"
          >
            Browse Verified Specialists →
          </Link>
        </div>
      </div>
    );
  }

  const meta = TYPE_META[agent.agentType] || TYPE_META.student_loan;
  const TypeIcon = meta.icon;
  const posts = agent.posts || [];
  const videos = agent.workShowcaseVideos || [];
  const unlockedCoveredCountry = coveredCountries.find(
    (c) => getCountryPassStatus(activeCustomer, c.id, nowMs).active
  );

  const handleDirectWhatsApp = () => {
    if (!meta.isFreeForCustomer && !unlockedCoveredCountry) {
      const firstCountry = coveredCountries[0];
      if (firstCountry) {
        navigate(`/customer/country/${firstCountry.id}`);
      } else {
        navigate('/customer');
      }
      return;
    }

    initiateWhatsAppConnection({
      customer: activeCustomer,
      agent,
      country: unlockedCoveredCountry || coveredCountries[0] || { name: agent.officeAddress || 'Global Desk' },
      packageInfo: {
        title: `${meta.label} Consultation`,
        price: meta.isFreeForCustomer ? 0 : 499,
      },
      initiator: 'customer',
      isFreeHomeConnect: meta.isFreeForCustomer,
    });
  };

  return (
    <div className="min-h-screen bg-[#f6f8fc] pb-24">
      {/* FULL-WIDTH BRANDED PROFILE HERO BANNER */}
      <section className="bg-royal-navy relative overflow-hidden text-white">
        <img
          src={meta.banner}
          alt={agent.agency}
          onError={(e) => {
            if (e.currentTarget.src !== window.location.origin + meta.fallback) {
              e.currentTarget.src = meta.fallback;
            }
          }}
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#041438] via-[#062259]/85 to-[#0847BA]/50" />

        <div className="relative mx-auto w-full max-w-[1440px] px-[15px] py-10 sm:py-14 md:px-[30px]">
          <Link
            to={meta.backPath}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs text-blue-100 backdrop-blur-md transition hover:bg-white/20 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to {meta.backLabel}</span>
          </Link>

          <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative shrink-0">
                <img
                  src={agent.brandLogo || agent.avatar}
                  alt={agent.agency}
                  className="h-24 w-24 rounded-2xl border-2 border-white/80 bg-white object-cover shadow-2xl sm:h-28 sm:w-28"
                />
                <img
                  src={agent.avatar}
                  alt={agent.name}
                  className="absolute -bottom-2 -right-2 h-11 w-11 rounded-xl border-2 border-white object-cover shadow-lg"
                />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-[11px] font-medium backdrop-blur-md ${meta.badgeCls}`}
                  >
                    <TypeIcon className="h-3.5 w-3.5" />
                    <span>{meta.label}</span>
                  </span>
                  {agent.verificationStatus === 'verified' && (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/20 px-2.5 py-1 text-[11px] font-medium text-emerald-200 ring-1 ring-emerald-400/35">
                      <BadgeCheck className="h-3.5 w-3.5" /> 5-Part KYC Verified
                    </span>
                  )}
                  {meta.isFreeForCustomer && (
                    <span className="rounded-xl bg-[#FE9203] px-2.5 py-1 text-[11px] font-medium text-white">
                      100% Free Customer Inquiry
                    </span>
                  )}
                </div>

                <h1 className="font-display mt-3 text-2xl font-medium text-white sm:text-4xl">
                  {agent.agency}
                </h1>
                <p className="mt-1 text-sm text-blue-100">
                  Lead Specialist: <strong className="text-white">{agent.name}</strong> • License{' '}
                  <span className="font-mono text-amber-300">{agent.licenseNumber || 'Verified'}</span>
                </p>
                {agent.brandTagline && (
                  <p className="mt-2 inline-block rounded-xl bg-white/10 px-3.5 py-1.5 text-xs text-blue-50 backdrop-blur-md">
                    “{agent.brandTagline}”
                  </p>
                )}
              </div>
            </div>

            {/* Key Trust Metrics Strip */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:shrink-0">
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur-md">
                <p className="inline-flex items-center gap-1 font-display text-lg font-medium text-[#FE9203] sm:text-xl">
                  <Star className="h-4 w-4 fill-[#FE9203]" /> {agent.rating}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-blue-100">Rating</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur-md">
                <p className="font-display text-lg font-medium text-white sm:text-xl">
                  {agent.clientsHelped}+
                </p>
                <p className="text-[10px] uppercase tracking-wider text-blue-100">Clients Helped</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur-md">
                <p className="font-display text-lg font-medium text-emerald-300 sm:text-xl">
                  {agent.experienceYears} Yrs
                </p>
                <p className="text-[10px] uppercase tracking-wider text-blue-100">Experience</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN PROFILE BODY: POSTS, DESCRIPTION, VIDEOS & DIRECT WHATSAPP SIDEBAR */}
      <div className="mx-auto mt-8 grid w-full max-w-[1440px] gap-7 px-[15px] md:px-[30px] lg:grid-cols-12">
        {/* LEFT COLUMN (8 Cols): About, Posts & Work Videos */}
        <div className="space-y-7 lg:col-span-8">
          {/* 1. AGENCY OVERVIEW & SPECIALTIES */}
          <div className="storsee-card rounded-2xl p-5 sm:p-7">
            <h2 className="font-display text-xl font-medium text-[#0a0a0b]">
              About {agent.agency}
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#3a3a42]">
              {agent.bio ||
                `${agent.agency} provides end-to-end verified guidance led by ${agent.name} with transparent documentation and direct WhatsApp consultation.`}
            </p>

            {/* Quick Facts Grid */}
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#e7e8ec] bg-[#f8fafc] p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#5d6270]">
                  <MapPin className="h-3.5 w-3.5 text-[#FE9203]" /> Office Hub
                </p>
                <p className="mt-1 text-xs font-medium text-[#0a0a0b]">
                  {agent.officeAddress || 'Mumbai / Global Desk'}
                </p>
              </div>

              <div className="rounded-xl border border-[#e7e8ec] bg-[#f8fafc] p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#5d6270]">
                  <Languages className="h-3.5 w-3.5 text-[#0847BA]" /> Languages Spoken
                </p>
                <p className="mt-1 text-xs font-medium text-[#0a0a0b]">
                  {(agent.languages || ['English', 'Hindi']).join(', ')}
                </p>
              </div>

              <div className="rounded-xl border border-[#e7e8ec] bg-[#f8fafc] p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#5d6270]">
                  <Building2 className="h-3.5 w-3.5 text-emerald-600" /> Official Website
                </p>
                {agent.websiteUrl ? (
                  <a
                    href={agent.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#0847BA] hover:underline"
                  >
                    <span className="truncate">{agent.websiteUrl.replace(/^https?:\/\//, '')}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                ) : (
                  <p className="mt-1 text-xs font-medium text-[#0a0a0b]">Verified on VISAIGO</p>
                )}
              </div>
            </div>

            {/* Services Offered */}
            {(agent.servicesOffered || []).length > 0 && (
              <div className="mt-6 border-t border-[#e7e8ec] pt-5">
                <p className="text-xs font-medium uppercase tracking-wider text-[#5d6270]">
                  Core Services Offered
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {agent.servicesOffered.map((srv) => (
                    <span
                      key={srv}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#eaf1ff] px-3 py-1.5 text-xs font-medium text-[#0847BA]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#FE9203]" />
                      <span>{srv}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Covered Countries with Vector SVG Flags */}
            {coveredCountries.length > 0 && (
              <div className="mt-6 border-t border-[#e7e8ec] pt-5">
                <p className="text-xs font-medium uppercase tracking-wider text-[#5d6270]">
                  Countries &amp; Corridors Supported ({coveredCountries.length})
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {coveredCountries.map((c) => (
                    <Link
                      key={c.id}
                      to={`/customer/country/${c.id}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#e7e8ec] bg-[#f8fafc] px-3 py-1.5 text-xs font-medium text-[#0a0a0b] transition hover:border-[#0847BA] hover:bg-[#eaf1ff]/60"
                    >
                      <CountryFlag country={c} size="xs" />
                      <span>{c.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 2. AGENT POSTS, CASE STUDIES & DETAILED UPDATES */}
          <div className="storsee-card rounded-2xl p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e7e8ec] pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#eaf1ff] px-2.5 py-0.5 text-[11px] font-medium text-[#0847BA]">
                  <FileText className="h-3.5 w-3.5" /> Specialist Posts &amp; Updates
                </span>
                <h2 className="font-display mt-1 text-xl font-medium text-[#0a0a0b]">
                  Published Case Studies, Offers &amp; Guides ({posts.length})
                </h2>
              </div>
            </div>

            {posts.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-[#e7e8ec] bg-[#f9fafc] p-8 text-center">
                <FileText className="mx-auto h-7 w-7 text-[#5d6270]" />
                <p className="mt-2 text-xs text-[#5d6270]">
                  No written posts published yet — check work videos below or message directly on WhatsApp.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-6">
                {posts.map((post) => {
                  const isVid =
                    post.mediaType === 'video' || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(post.mediaUrl || '');
                  return (
                    <article
                      key={post.id}
                      className="overflow-hidden rounded-2xl border border-[#e7e8ec] bg-white shadow-xs transition hover:border-[#0847BA]/35"
                    >
                      {post.mediaUrl && (
                        <div className="relative max-h-80 overflow-hidden bg-slate-950">
                          {isVid ? (
                            <video
                              src={post.mediaUrl}
                              controls
                              className="max-h-80 w-full object-cover"
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewMedia({
                                  title: post.title,
                                  caption: post.description,
                                  url: post.mediaUrl,
                                  isVideo: false,
                                })
                              }
                              className="block w-full cursor-pointer text-left"
                            >
                              <img
                                src={post.mediaUrl}
                                alt={post.title}
                                className="h-60 w-full object-cover transition duration-500 hover:scale-[1.02] sm:h-72"
                              />
                            </button>
                          )}
                        </div>
                      )}

                      <div className="p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-xl bg-[#eaf1ff] px-3 py-1 text-[11px] font-medium text-[#0847BA]">
                            {post.category || 'Specialist Update'}
                          </span>
                          {post.publishedAt && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-[#5d6270]">
                              <Calendar className="h-3.5 w-3.5" /> {post.publishedAt}
                            </span>
                          )}
                        </div>

                        <h3 className="font-display mt-3 text-lg font-medium text-[#0a0a0b] sm:text-xl">
                          {post.title}
                        </h3>

                        {post.description && (
                          <p className="mt-2.5 whitespace-pre-line text-xs leading-relaxed text-[#3a3a42] sm:text-sm">
                            {post.description}
                          </p>
                        )}

                        {(post.highlights || []).length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {post.highlights.map((hl) => (
                              <span
                                key={hl}
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700"
                              >
                                <CheckCircle2 className="h-3 w-3" /> {hl}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. WORK SHOWCASE VIDEOS GALLERY */}
          {videos.length > 0 && (
            <div className="storsee-card rounded-2xl p-5 sm:p-7">
              <div className="flex items-center justify-between gap-2 border-b border-[#e7e8ec] pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-orange-50 px-2.5 py-0.5 text-[11px] font-medium text-[#FE9203]">
                    <Video className="h-3.5 w-3.5" /> Video Case Walkthroughs
                  </span>
                  <h2 className="font-display mt-1 text-xl font-medium text-[#0a0a0b]">
                    Showcase Videos ({videos.length})
                  </h2>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {videos.map((v) => {
                  const isVidFile = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(v.videoUrl || '');
                  return (
                    <div
                      key={v.id}
                      className="overflow-hidden rounded-2xl border border-[#e7e8ec] bg-[#f9fafc]"
                    >
                      <div className="relative h-44 bg-slate-950">
                        {isVidFile ? (
                          <video src={v.videoUrl} controls className="h-full w-full object-cover" />
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewMedia({
                                title: v.title,
                                caption: v.caption,
                                url: v.videoUrl || meta.banner,
                                isVideo: false,
                              })
                            }
                            className="group relative block h-full w-full cursor-pointer"
                          >
                            <img
                              src={v.videoUrl || meta.banner}
                              alt={v.title}
                              className="h-full w-full object-cover opacity-80 transition group-hover:scale-105"
                            />
                            <span className="absolute inset-0 flex items-center justify-center">
                              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[#0847BA] shadow-lg transition group-hover:scale-110">
                                <Play className="h-5 w-5 fill-current" />
                              </span>
                            </span>
                            {v.duration && (
                              <span className="absolute bottom-2.5 right-2.5 rounded-lg bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white">
                                {v.duration}
                              </span>
                            )}
                          </button>
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="text-sm font-medium text-[#0a0a0b]">{v.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#5d6270]">{v.caption}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT STICKY SIDEBAR (4 Cols): Direct Connect + Trust Verification */}
        <div className="space-y-6 lg:col-span-4">
          <div className="storsee-card sticky top-24 rounded-2xl p-6">
            <span
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-[11px] font-medium ${
                meta.isFreeForCustomer
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                  : 'bg-[#eaf1ff] text-[#0847BA]'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {meta.isFreeForCustomer
                ? '100% Free Customer Inquiry (₹0 Fee)'
                : 'Licensed Visa Partner Desk'}
            </span>

            <h2 className="font-display mt-3 text-xl font-medium text-[#0a0a0b]">
              Connect with {agent.name}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5d6270]">
              {meta.isFreeForCustomer
                ? `Start a direct WhatsApp consultation with ${agent.agency}. Your verified profile details pre-fill automatically.`
                : unlockedCoveredCountry
                ? `Your 24h ${unlockedCoveredCountry.name} Pass is active — message ${agent.agency} directly.`
                : `Visa advisors require an active ₹499 24h Country Pass for one of their licensed countries.`}
            </p>

            <div className="mt-5 space-y-2.5 rounded-xl border border-[#e7e8ec] bg-[#f8fafc] p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#5d6270]">WhatsApp Desk</span>
                <span className="font-mono font-medium text-[#0a0a0b]">
                  {meta.isFreeForCustomer || unlockedCoveredCountry
                    ? agent.whatsappDisplay || agent.whatsapp
                    : 'Protected until ₹499 Pass'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5d6270]">Customer Access Fee</span>
                <span className="font-medium text-emerald-700">
                  {meta.isFreeForCustomer ? 'FREE (₹0)' : '₹499 / 24h Pass'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5d6270]">Cases Handled</span>
                <span className="font-medium text-[#0847BA]">{agent.clientsHelped}+</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDirectWhatsApp}
              className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-xs font-medium shadow-md transition cursor-pointer ${
                meta.isFreeForCustomer || unlockedCoveredCountry
                  ? 'bg-[#25D366] text-slate-950 hover:bg-[#20bd5a]'
                  : 'btn-brand-orange'
              }`}
            >
              {meta.isFreeForCustomer || unlockedCoveredCountry ? (
                <>
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat on WhatsApp Now ↗</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  <span>Unlock Country Pass to Connect →</span>
                </>
              )}
            </button>

            {/* 5-Part KYC Compliance Checklist */}
            <div className="mt-6 border-t border-[#e7e8ec] pt-5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#0a0a0b]">
                <Award className="h-4 w-4 text-[#FE9203]" /> VISAIGO 5-Part KYC Audit
              </p>
              <ul className="mt-3 space-y-2 text-xs text-[#5d6270]">
                {[
                  'Regulatory / DSA / IATA License Checked',
                  'Founder Live Face Selfie Verified',
                  'Office Walkthrough Video Audited',
                  'Agency Bank Settlement Account Verified',
                  'Director Passport KYC Approved',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* RELATED SPECIALISTS */}
      {relatedAgents.length > 0 && (
        <section className="mx-auto mt-12 w-full max-w-[1440px] px-[15px] md:px-[30px]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-medium text-[#0a0a0b]">
              More Verified {meta.label}s
            </h2>
            <Link to={meta.backPath} className="text-xs font-medium text-[#0847BA] hover:underline">
              View All →
            </Link>
          </div>
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            {relatedAgents.map((rel) => (
              <Link
                key={rel.id}
                to={`/specialists/${rel.id}`}
                className="storsee-card flex items-center gap-3.5 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:border-[#0847BA]/40 hover:shadow-md"
              >
                <img
                  src={rel.brandLogo || rel.avatar}
                  alt={rel.agency}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-[#e7e8ec]"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <h3 className="truncate font-display text-sm font-medium text-[#0a0a0b]">
                      {rel.agency}
                    </h3>
                    <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  </div>
                  <p className="truncate text-xs text-[#0847BA]">{rel.name}</p>
                  <p className="mt-1 flex items-center gap-2 text-[11px] text-[#5d6270]">
                    <span className="inline-flex items-center gap-0.5 text-[#FE9203]">
                      <Star className="h-3 w-3 fill-[#FE9203]" /> {rel.rating}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3 w-3" /> {rel.clientsHelped}+
                    </span>
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#0847BA]" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* MEDIA LIGHTBOX MODAL */}
      {previewMedia && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setPreviewMedia(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#e7e8ec] px-5 py-3.5">
              <p className="font-display text-sm font-medium text-[#0a0a0b]">{previewMedia.title}</p>
              <button
                type="button"
                onClick={() => setPreviewMedia(null)}
                className="rounded-lg p-1 text-[#5d6270] hover:bg-[#f6f7f9] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={previewMedia.url}
              alt={previewMedia.title}
              className="max-h-[70vh] w-full bg-slate-950 object-contain"
            />
            {previewMedia.caption && (
              <p className="p-4 text-xs leading-relaxed text-[#5d6270]">{previewMedia.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
