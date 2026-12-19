import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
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
import AgentCard from '../components/AgentCard';
import AgentReviews from '../components/AgentReviews';
import CountryFlag from '../components/CountryFlag';
import { VisaVerificationForm } from '../components/VisaVerification';
import { agentUnlockPath, canAccessAgentProfile, isFreeCustomerAgent } from '../utils/agentAccess';
import { formatPassDays } from '../../shared/passDuration';

const TYPE_META = {
  visa_verifier: {
    label: 'Visa Verifier', backPath: '/visa-verifiers', backLabel: 'All Visa Verifiers',
    banner: '/images/visa-audit.jpg', fallback: '/images/visa-docs.jpg', icon: ShieldCheck,
  },
  legal_advisor: {
    label: 'Legal Advisor', backPath: '/legal-advisors', backLabel: 'All Legal Advisors',
    banner: '/images/visa-consult.jpg', fallback: '/images/visa-embassy.jpg', icon: Landmark,
  },
  student_loan: {
    label: 'Student Loan Specialist', backPath: '/student-loan-agents', backLabel: 'All Student Loan Agents',
    banner: '/images/banner-student-loan.jpg', fallback: '/images/visa-consult.jpg', icon: Landmark,
  },
  passport: {
    label: 'Passport Assistance', backPath: '/passport-agents', backLabel: 'All Passport Agents',
    banner: '/images/banner-passport.jpg', fallback: '/images/visa-passport.jpg', icon: ShieldCheck,
  },
  flight_ticket: {
    label: 'Flight Ticket Agent', backPath: '/flight-ticket-agents', backLabel: 'All Flight Ticket Agents',
    banner: '/images/banner-flight-tickets.jpg', fallback: '/images/visa-airport.jpg', icon: Plane,
  },
  visa: {
    label: 'Visa Consultant', backPath: '/destinations', backLabel: 'All Destinations',
    banner: '/images/visa-embassy.jpg', fallback: '/images/dest-canada.jpg', icon: Globe2,
  },
};

const SHELL = 'mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]';

function isVideoUrl(url = '') {
  return /\.(mp4|webm|mov|m4v)(?:[?#]|$)/i.test(url);
}

export default function SpecialistDetailPage() {
  const { agentId } = useParams();
  const navigate = useNavigate();
  const {
    agents,
    countries,
    activeCustomer,
    getCountryPassStatus,
    openChat,
    billing: { passFeeInr, passDays: passDaysRaw },
  } = useDemo();

  const passDaysLabel = formatPassDays(passDaysRaw);

  const [previewMedia, setPreviewMedia] = useState(null);
  const [nowMs] = useState(() => Date.now());
  const [activeSection, setActiveSection] = useState('about');
  const [liveStats, setLiveStats] = useState(null);

  const agent = useMemo(() => agents.find((a) => a.id === agentId), [agents, agentId]);

  useEffect(() => {
    if (!agentId) return;
    let live = true;
    const headers = {};
    const token = localStorage.getItem('visaigo_customer_token');
    if (token) headers.Authorization = `Bearer ${token}`;
    fetch(`/api/agents/${encodeURIComponent(agentId)}/reviews`, { headers, credentials: 'include', cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (!live || !data?.summary) return;
        setLiveStats({
          rating: Number(data.summary.avgRating || 0),
          reviewCount: Number(data.summary.count || 0),
          clientsHelped: Number(data.summary.clientsHelped || 0),
          experienceYears: Number(data.summary.experienceYears || 0),
        });
      })
      .catch(() => {});
    return () => { live = false; };
  }, [agentId]);
  const coveredCountries = useMemo(() => {
    if (!agent) return [];
    const set = new Set(agent.countries || []);
    return countries.filter((c) => set.has(c.id));
  }, [agent, countries]);

  const access = useMemo(
    () => canAccessAgentProfile(agent, activeCustomer, getCountryPassStatus, nowMs),
    [agent, activeCustomer, getCountryPassStatus, nowMs],
  );

  const relatedAgents = useMemo(() => {
    if (!agent) return [];
    return agents
      .filter((a) => {
        if (a.id === agent.id || a.agentType !== agent.agentType) return false;
        if (isFreeCustomerAgent(a) || a.agentType === 'visa_verifier') {
          return a.agentType === 'visa_verifier' || a.subscriptionStatus === 'active';
        }
        if (a.subscriptionStatus !== 'active') return false;
        return canAccessAgentProfile(a, activeCustomer, getCountryPassStatus, nowMs).ok;
      })
      .slice(0, 3);
  }, [agents, agent, activeCustomer, getCountryPassStatus, nowMs]);

  if (!agent) {
    return (
      <div className="grid min-h-[70vh] place-items-center bg-[#f5f7fb] px-4">
        <div className="max-w-md rounded-2xl border border-[#e3ebf7] bg-white p-8 text-center shadow-sm">
          <ShieldCheck className="mx-auto size-10 text-[#0847BA]" />
          <h1 className="mt-3 text-2xl font-semibold text-[#142a49]">Specialist not found</h1>
          <p className="mt-2 text-sm text-[#52647b]">This profile may have moved or is awaiting verification.</p>
          <Link to="/destinations" className="btn-brand-blue mt-5 inline-flex rounded-xl px-5 py-2.5 text-sm font-semibold">Browse destinations</Link>
        </div>
      </div>
    );
  }

  const meta = TYPE_META[agent.agentType] || TYPE_META.visa;
  const TypeIcon = meta.icon;
  const posts = agent.posts || [];
  const videos = agent.workShowcaseVideos || [];
  const unlocked = access.ok;
  const isVerifier = agent.agentType === 'visa_verifier';
  const isFreeSpecialist = isFreeCustomerAgent(agent) || access.reason === 'free' || access.reason === 'verifier';
  const unlockHref = agentUnlockPath(access);
  const heroMedia = posts.find((p) => p.mediaUrl && !isVideoUrl(p.mediaUrl))?.mediaUrl
    || videos.find((v) => v.videoUrl && !isVideoUrl(v.videoUrl))?.videoUrl
    || meta.banner;
  const logo = agent.brandLogo || agent.avatar;

  const loginChatHref = `/customer?next=${encodeURIComponent(`/specialists/${agent.id}#connect`)}`;

  const goUnlock = () => navigate(activeCustomer ? unlockHref : loginChatHref);

  const handleOpenChat = () => {
    if (!activeCustomer) {
      navigate(loginChatHref);
      return;
    }
    if (!unlocked) {
      goUnlock();
      return;
    }
    const country = coveredCountries.find((c) => c.id === access.countryId) || coveredCountries[0] || { name: agent.officeAddress || 'Global Desk' };
    openChat({
      agent,
      country,
      packageInfo: { title: `${meta.label}${isFreeSpecialist ? ' Inquiry' : ' Consultation'}`, price: isFreeSpecialist ? 0 : passFeeInr },
      isFreeHomeConnect: isFreeSpecialist,
    });
  };

  const needsLogin = !activeCustomer && !isVerifier;
  const chatReady = Boolean(activeCustomer && (unlocked || isFreeSpecialist));

  function renderChatAction(className = '') {
    if (needsLogin) {
      return (
        <button
          type="button"
          onClick={handleOpenChat}
          className={`btn-login-chat relative inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl px-5 text-sm font-semibold ${className}`}
        >
          <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,.28),transparent_55%)]" />
          <Lock className="relative size-4 animate-pulse" />
          <span className="relative">Login to chat</span>
        </button>
      );
    }
    if (!chatReady) {
      return (
        <button
          type="button"
          onClick={handleOpenChat}
          className={`btn-brand-orange inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-semibold ${className}`}
        >
          <Lock className="size-4" /> Unlock to connect
        </button>
      );
    }
    return (
      <button
        type="button"
        onClick={handleOpenChat}
        className={`btn-brand-blue inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-semibold ${className}`}
      >
        <MessageCircle className="size-4" /> Open chat
      </button>
    );
  }

  const sections = [
    { id: 'about', label: 'About' },
    { id: 'work', label: `Work (${posts.length + videos.length})` },
    ...(coveredCountries.length ? [{ id: 'countries', label: 'Countries' }] : []),
    { id: 'reviews', label: 'Reviews' },
    { id: 'connect', label: isVerifier ? 'Review' : 'Connect' },
  ];

  const accessChip = isVerifier
    ? { label: `₹${agent.verificationFeeInr} / review`, className: 'bg-[#0847BA] text-white' }
    : access.reason === 'free' || isFreeSpecialist
      ? { label: 'Free for customers', className: 'bg-emerald-500 text-white' }
      : unlocked
        ? { label: 'Pass unlocked', className: 'bg-emerald-500 text-white' }
        : { label: 'Country pass required', className: 'bg-[#FE9203] text-white' };

  return (
    <div className={`min-h-screen bg-[#f3f6fb] ${needsLogin || !isVerifier ? 'pb-[calc(148px+env(safe-area-inset-bottom,0px))] md:pb-28' : 'pb-28'}`}>
      {/* Hero */}
      <section className="relative overflow-hidden text-white">
        <img
          src={heroMedia}
          alt=""
          onError={(e) => { if (e.currentTarget.src !== meta.fallback) e.currentTarget.src = meta.fallback; }}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,20,56,.45)_0%,rgba(4,20,56,.78)_48%,rgba(4,20,56,.96)_100%)]" />

        <div className={`relative ${SHELL} pt-24 pb-10 sm:pt-28 sm:pb-12`}>
          <Link
            to={meta.backPath}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/25 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-black/35"
          >
            <ArrowLeft className="size-3.5" /> {meta.backLabel}
          </Link>

          <div className="mt-8 grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(260px,320px)] lg:items-end lg:gap-10">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-5">
              <div className="relative mx-auto shrink-0 sm:mx-0">
                <div className="absolute -inset-1 rounded-[24px] bg-[linear-gradient(145deg,rgba(254,146,3,.55),rgba(8,71,186,.35),transparent_70%)] opacity-80" />
                <img
                  src={logo}
                  alt={agent.agency}
                  className="relative size-[96px] rounded-[22px] border-[3px] border-white object-cover shadow-[0_20px_44px_-18px_rgba(0,0,0,.65)] sm:size-[112px]"
                />
                <img
                  src={agent.avatar}
                  alt={agent.name}
                  className="absolute -right-2 -bottom-2 size-12 rounded-2xl border-[2.5px] border-white object-cover shadow-xl sm:size-[52px]"
                />
                <span className="absolute -top-2 -left-2 grid size-7 place-items-center rounded-full bg-white shadow-md ring-1 ring-black/5">
                  <BadgeCheck className="size-4 text-emerald-500" strokeWidth={2.4} />
                </span>
              </div>

              <div className="min-w-0 flex-1 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md">
                    <TypeIcon className="size-3.5 text-[#FE9203]" /> {meta.label}
                  </span>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm ${accessChip.className}`}>
                    {!unlocked && !isFreeSpecialist && !isVerifier ? <Lock className="size-3" /> : null}
                    {accessChip.label}
                  </span>
                </div>

                <h1 className="mt-3 flex flex-wrap items-center justify-center gap-2 font-display text-[28px] font-semibold leading-[1.12] tracking-tight sm:justify-start sm:text-4xl lg:text-[40px]">
                  <span className="max-w-full break-words">{agent.agency}</span>
                  <BadgeCheck className="hidden size-6 shrink-0 text-emerald-400 sm:inline" />
                </h1>

                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 text-sm text-blue-100 sm:justify-start">
                  <span className="font-medium text-white">{agent.name}</span>
                  {agent.experienceYears ? (
                    <>
                      <span className="text-white/35">·</span>
                      <span>{agent.experienceYears} yrs exp</span>
                    </>
                  ) : null}
                </div>

                {agent.licenseNumber ? (
                  <p className="mt-2.5 inline-flex max-w-full items-center gap-1.5 rounded-lg border border-amber-300/25 bg-amber-400/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200 backdrop-blur-sm">
                    <ShieldCheck className="size-3.5 shrink-0 text-amber-300" />
                    <span className="truncate">License {agent.licenseNumber}</span>
                  </p>
                ) : null}

                {agent.brandTagline ? (
                  <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-blue-50/90 sm:text-sm">
                    {agent.brandTagline}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/15 bg-black/20 p-2 backdrop-blur-md sm:gap-2.5 sm:p-2.5">
              {(() => {
                const ratingValue = Number(liveStats?.reviewCount ? liveStats.rating : (agent.rating || 0));
                const clientsValue = Math.max(Number(liveStats?.clientsHelped || 0), Number(agent.clientsHelped || 0));
                const yearsValue = Number(liveStats?.experienceYears || agent.experienceYears || 0);
                const reviewCount = Number(liveStats?.reviewCount || agent.reviewCount || 0);
                return [
                  {
                    label: 'Rating',
                    value: ratingValue > 0 ? ratingValue.toFixed(2) : '—',
                    hint: reviewCount > 0 ? `${reviewCount} reviews` : 'New',
                    icon: Star,
                  },
                  {
                    label: 'Clients',
                    value: clientsValue > 0 ? `${clientsValue.toLocaleString('en-IN')}+` : '0',
                    hint: 'helped',
                    icon: Users,
                  },
                  {
                    label: 'Experience',
                    value: yearsValue > 0 ? `${yearsValue} yrs` : '—',
                    hint: 'field',
                  },
                ];
              })().map(({ label, value, hint, icon: Icon }) => (
                <div key={label} className="rounded-xl bg-white/10 px-2 py-2.5 text-center sm:px-3 sm:py-3">
                  <p className="inline-flex items-center justify-center gap-1 text-base font-semibold tabular-nums sm:text-xl">
                    {Icon ? <Icon className={`size-3.5 ${label === 'Rating' ? 'fill-[#FE9203] text-[#FE9203]' : 'text-blue-100'}`} /> : null}
                    {value}
                  </p>
                  <p className="mt-0.5 text-[9px] font-semibold tracking-[0.12em] text-blue-100 uppercase sm:text-[10px]">{label}</p>
                  {hint ? <p className="mt-0.5 text-[9px] text-blue-100/70 sm:text-[10px]">{hint}</p> : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Sticky section nav */}
      <nav className="border-b border-[#e3ebf7] bg-white">
        <div className={`${SHELL} flex gap-1 overflow-x-auto py-2.5`}>
          {sections.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => setActiveSection(id)}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                activeSection === id ? 'bg-[#0847BA] text-white' : 'text-[#52647b] hover:bg-[#edf4ff]'
              }`}
            >
              {label}
            </a>
          ))}
        </div>
      </nav>

      {!unlocked && !isVerifier && (
        <div className="border-b border-amber-200 bg-[#FFF6EA]">
          <div className={`${SHELL} flex flex-wrap items-center justify-between gap-3 py-3`}>
            <p className="text-sm text-[#7a4a10]">
              <Lock className="mr-1.5 inline size-4" />
              Full profile (posts, videos, chat) unlocks with an active ₹{passFeeInr} / {passDaysLabel} country pass.
            </p>
            <button type="button" onClick={goUnlock} className="btn-brand-orange inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold">
              Unlock with country pass
            </button>
          </div>
        </div>
      )}

      {/* Main workspace */}
      <div className={`${SHELL} py-6 sm:py-8`}>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
          <div className="min-w-0 space-y-5">
            <section id="about" className="rounded-2xl border border-[#e3ebf7] bg-white p-5 shadow-[0_12px_32px_-24px_rgba(16,45,88,.35)] sm:p-7">
              <h2 className="font-display text-xl font-semibold tracking-tight text-[#142a49] sm:text-2xl">
                About {agent.agency}
              </h2>
              <p className={`mt-3 max-w-3xl text-sm leading-relaxed text-[#3d4d63] sm:text-[15px] ${!unlocked && !isVerifier ? 'line-clamp-4 blur-[1.5px] select-none' : ''}`}>
                {agent.bio || `${agent.agency} is led by ${agent.name} and works with customers through VISAIGO.`}
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#eaf0f8] bg-[#f7faff] p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#6b7c93] uppercase">
                    <MapPin className="size-3.5 text-[#FE9203]" /> Office
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-[#142a49]">{agent.officeAddress || 'Global desk'}</p>
                </div>
                <div className="rounded-2xl border border-[#eaf0f8] bg-[#f7faff] p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#6b7c93] uppercase">
                    <Languages className="size-3.5 text-[#0847BA]" /> Languages
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-[#142a49]">{(agent.languages || ['English', 'Hindi']).join(', ')}</p>
                </div>
                <div className="rounded-2xl border border-[#eaf0f8] bg-[#f7faff] p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#6b7c93] uppercase">
                    <Building2 className="size-3.5 text-emerald-600" /> Website
                  </p>
                  {agent.websiteUrl && (unlocked || isVerifier) ? (
                    <a href={agent.websiteUrl} target="_blank" rel="noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-sm font-semibold text-[#0847BA]">
                      {agent.websiteUrl.replace(/^https?:\/\//, '')} <ExternalLink className="size-3" />
                    </a>
                  ) : (
                    <p className="mt-1.5 text-sm font-semibold text-[#142a49]">{unlocked || isVerifier ? 'On VISAIGO' : 'Unlock to view'}</p>
                  )}
                </div>
              </div>

              {(agent.servicesOffered || []).length > 0 && (
                <div className="mt-6 border-t border-[#eef2f8] pt-5">
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-[#8a97ab] uppercase">Services</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(unlocked || isVerifier ? (agent.servicesOffered || []) : (agent.servicesOffered || []).slice(0, 3)).map((srv) => (
                      <span key={srv} className="inline-flex items-center gap-1.5 rounded-xl bg-[#eaf1ff] px-3 py-1.5 text-xs font-semibold text-[#0847BA]">
                        <CheckCircle2 className="size-3.5 text-[#FE9203]" /> {srv}
                      </span>
                    ))}
                    {!unlocked && !isVerifier && (agent.servicesOffered || []).length > 3 && (
                      <span className="rounded-xl bg-[#f0f3f8] px-3 py-1.5 text-xs font-semibold text-[#52647b]">
                        +{agent.servicesOffered.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}
            </section>

            <section id="work" className="space-y-5">
              {(unlocked || isVerifier) ? (
                <>
                  <div className="rounded-2xl border border-[#e3ebf7] bg-white p-5 shadow-[0_12px_32px_-24px_rgba(16,45,88,.35)] sm:p-7">
                    <div className="flex items-center gap-2">
                      <FileText className="size-4 text-[#0847BA]" />
                      <h2 className="font-display text-lg font-semibold text-[#142a49] sm:text-xl">Posts & updates ({posts.length})</h2>
                    </div>
                    {posts.length === 0 ? (
                      <p className="mt-4 rounded-2xl bg-[#f7faff] p-8 text-center text-sm text-[#52647b]">No posts published yet.</p>
                    ) : (
                      <div className="mt-5 space-y-4">
                        {posts.map((post) => {
                          const video = isVideoUrl(post.mediaUrl);
                          return (
                            <article key={post.id} className="overflow-hidden rounded-2xl border border-[#e8eef8] bg-[#fafcff]">
                              {post.mediaUrl && (
                                <div className="bg-slate-950">
                                  {video ? (
                                    <video src={post.mediaUrl} controls className="max-h-[420px] w-full object-cover" />
                                  ) : (
                                    <button type="button" className="block w-full cursor-pointer" onClick={() => setPreviewMedia({ title: post.title, caption: post.description, url: post.mediaUrl })}>
                                      <img src={post.mediaUrl} alt={post.title} className="max-h-[420px] w-full object-cover" />
                                    </button>
                                  )}
                                </div>
                              )}
                              <div className="p-4 sm:p-5">
                                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                  <span className="rounded-md bg-[#eaf1ff] px-2 py-0.5 font-semibold text-[#0847BA]">{post.category || 'Update'}</span>
                                  {post.publishedAt && (
                                    <span className="inline-flex items-center gap-1 text-[#8a97ab]">
                                      <Calendar className="size-3" />{post.publishedAt}
                                    </span>
                                  )}
                                </div>
                                <h3 className="mt-2 text-lg font-semibold text-[#142a49]">{post.title}</h3>
                                {post.description && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#3d4d63]">{post.description}</p>}
                                {(post.highlights || []).length > 0 && (
                                  <div className="mt-3 flex flex-wrap gap-1.5">
                                    {post.highlights.map((hl) => (
                                      <span key={hl} className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">{hl}</span>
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

                  <div className="rounded-2xl border border-[#e3ebf7] bg-white p-5 shadow-[0_12px_32px_-24px_rgba(16,45,88,.35)] sm:p-7">
                    <div className="flex items-center gap-2">
                      <Video className="size-4 text-[#FE9203]" />
                      <h2 className="font-display text-lg font-semibold text-[#142a49] sm:text-xl">Work videos ({videos.length})</h2>
                    </div>
                    {videos.length === 0 ? (
                      <p className="mt-4 rounded-2xl bg-[#f7faff] p-8 text-center text-sm text-[#52647b]">No showcase videos yet.</p>
                    ) : (
                      <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        {videos.map((v) => (
                          <div key={v.id} className="overflow-hidden rounded-2xl border border-[#e8eef8] bg-[#fafcff]">
                            <div className="relative aspect-video bg-slate-950">
                              {isVideoUrl(v.videoUrl) ? (
                                <video src={v.videoUrl} controls className="h-full w-full object-cover" />
                              ) : (
                                <button type="button" className="group relative block h-full w-full cursor-pointer" onClick={() => setPreviewMedia({ title: v.title, caption: v.caption, url: v.videoUrl || heroMedia })}>
                                  <img src={v.videoUrl || heroMedia} alt={v.title} className="h-full w-full object-cover opacity-90 transition group-hover:scale-105" />
                                  <span className="absolute inset-0 grid place-items-center">
                                    <span className="grid size-12 place-items-center rounded-full bg-white text-[#0847BA] shadow-lg">
                                      <Play className="size-5 fill-current" />
                                    </span>
                                  </span>
                                </button>
                              )}
                            </div>
                            <div className="p-4">
                              <h3 className="text-sm font-semibold text-[#142a49]">{v.title}</h3>
                              {v.caption && <p className="mt-1 text-xs text-[#52647b]">{v.caption}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="relative overflow-hidden rounded-2xl border border-[#e3ebf7] bg-white p-5 shadow-sm sm:p-7">
                  <div className="pointer-events-none grid gap-3 blur-[2px] select-none sm:grid-cols-2" aria-hidden="true">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className="aspect-[4/3] rounded-xl bg-gradient-to-br from-[#d7e5fa] to-[#edf2f8]" />
                    ))}
                  </div>
                  <div className="absolute inset-0 grid place-items-center bg-white/75 p-6 backdrop-blur-[1px]">
                    <div className="max-w-sm rounded-2xl border border-[#e3ebf7] bg-white p-6 text-center shadow-lg">
                      <Lock className="mx-auto size-8 text-[#FE9203]" />
                      <h3 className="mt-3 text-lg font-semibold text-[#142a49]">Work gallery locked</h3>
                      <p className="mt-1.5 text-sm text-[#52647b]">Posts, videos and contact open after you buy this destination’s country pass.</p>
                      <button type="button" onClick={goUnlock} className="btn-brand-orange mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-xl px-4 text-sm font-semibold">
                        Unlock for ₹{passFeeInr}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {coveredCountries.length > 0 && (
              <section id="countries" className="rounded-2xl border border-[#e3ebf7] bg-white p-5 shadow-[0_12px_32px_-24px_rgba(16,45,88,.35)] sm:p-7">
                <h2 className="font-display text-lg font-semibold text-[#142a49] sm:text-xl">Destinations covered</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {coveredCountries.map((c) => (
                    <Link
                      key={c.id}
                      to={`/customer/country/${c.id}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#e3ebf7] bg-[#f7faff] px-3 py-2 text-sm font-medium text-[#142a49] transition hover:border-[#0847BA]"
                    >
                      <CountryFlag country={c} size="xs" /> {c.name}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <AgentReviews agent={agent} />
          </div>

          <aside id="connect" className="space-y-4 xl:sticky xl:top-[7.5rem] xl:self-start">
            {isVerifier ? (
              <div className="rounded-2xl border border-[#e3ebf7] bg-white p-4 shadow-[0_12px_32px_-24px_rgba(16,45,88,.35)] sm:p-5">
                <VisaVerificationForm key={agent.id} agent={agent} />
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-[#e3ebf7] bg-white shadow-[0_12px_32px_-24px_rgba(16,45,88,.35)]">
                <div className="border-b border-[#eef2f8] bg-[linear-gradient(180deg,#f7faff_0%,#ffffff_100%)] px-5 py-4">
                  <p className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                    needsLogin
                      ? 'bg-emerald-50 text-emerald-700'
                      : unlocked || isFreeSpecialist
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-[#fff3e0] text-[#9a5b00]'
                  }`}>
                    {needsLogin || !(unlocked || isFreeSpecialist) ? <Lock className="size-3.5" /> : <CheckCircle2 className="size-3.5" />}
                    {needsLogin
                      ? 'Login required to chat'
                      : isFreeSpecialist
                        ? 'Free for customers'
                        : unlocked
                          ? 'Pass active — chat available'
                          : 'Country pass required'}
                  </p>
                  <h2 className="mt-3 font-display text-xl font-semibold tracking-tight text-[#142a49]">
                    Connect with {agent.name.split(' ')[0]}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#52647b]">
                    {needsLogin
                      ? `Sign in or register to unlock in-app chat with ${agent.agency}.`
                      : isFreeSpecialist
                        ? `Message ${agent.agency} in-app. No country pass needed.`
                        : unlocked
                          ? `Your country pass is active. Message ${agent.agency} in chat.`
                          : `Buy a ₹${passFeeInr} / ${passDaysLabel} country pass to open chat.`}
                  </p>
                </div>

                <div className="space-y-4 p-5">
                  <dl className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl bg-[#f7faff] p-3">
                      <dt className="text-[10px] font-semibold tracking-wide text-[#8a97ab] uppercase">Access</dt>
                      <dd className="mt-1 text-sm font-semibold text-[#142a49]">
                        {needsLogin ? 'Login first' : isFreeSpecialist ? 'Free' : unlocked ? 'Unlocked' : `₹${passFeeInr}`}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-[#f7faff] p-3">
                      <dt className="text-[10px] font-semibold tracking-wide text-[#8a97ab] uppercase">Helped</dt>
                      <dd className="mt-1 text-sm font-semibold text-[#0847BA]">
                        {Math.max(Number(liveStats?.clientsHelped || 0), Number(agent.clientsHelped || 0)).toLocaleString('en-IN')}+
                      </dd>
                    </div>
                  </dl>

                  <div className="hidden md:block">
                    {renderChatAction()}
                  </div>
                  <p className="text-center text-[11px] text-[#8a97ab] md:hidden">
                    Use the sticky chat button below to continue
                  </p>
                </div>
              </div>
            )}

            {relatedAgents.length > 0 && (
              <div className="rounded-2xl border border-[#e3ebf7] bg-white p-4 shadow-[0_12px_32px_-24px_rgba(16,45,88,.35)] sm:p-5">
                <div className="mb-3.5 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#142a49]">More {meta.label}s</h3>
                  <Link to={meta.backPath} className="text-xs font-semibold text-[#0847BA] hover:underline">View all</Link>
                </div>
                <div className="space-y-3">
                  {relatedAgents.map((rel) => (
                    <AgentCard key={rel.id} agent={rel} compact />
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {previewMedia && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4 backdrop-blur-sm" onClick={() => setPreviewMedia(null)}>
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#e7e8ec] px-4 py-3">
              <p className="text-sm font-semibold text-[#142a49]">{previewMedia.title}</p>
              <button type="button" onClick={() => setPreviewMedia(null)} className="grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-[#f5f7fb]"><X className="size-4" /></button>
            </div>
            <img src={previewMedia.url} alt={previewMedia.title} className="max-h-[70vh] w-full bg-slate-950 object-contain" />
            {previewMedia.caption && <p className="p-4 text-sm text-[#52647b]">{previewMedia.caption}</p>}
          </div>
        </div>
      )}

      {/* Mobile sticky CTA above site bottom dock */}
      {!isVerifier && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(72px+env(safe-area-inset-bottom,0px))] z-[45] px-[15px] md:hidden">
          <div className="pointer-events-auto mx-auto max-w-md rounded-2xl border border-white/70 bg-white/95 p-2 shadow-[0_16px_40px_-18px_rgba(16,45,88,.45)] backdrop-blur-xl">
            {renderChatAction()}
          </div>
        </div>
      )}
    </div>
  );
}
