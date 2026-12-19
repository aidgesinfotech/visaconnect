import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bookmark,
  ChevronRight,
  CreditCard,
  KeyRound,
  Lock,
  MessageCircle,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Timer,
  Users,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import AgentCard from '../components/AgentCard';
import CountryFlag from '../components/CountryFlag';
import { VISA_TYPE_LABELS } from '../../shared/visaTypes';
import { formatPassDays } from '../../shared/passDuration';

function formatCountdown(ms) {
  if (ms <= 0) return '00h 00m 00s';
  const totalSec = Math.floor(ms / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

const SHELL = 'mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]';

const PLATFORM_STEPS = [
  {
    num: '01',
    label: 'Pick this destination',
    hint: 'Review the country brief and visa purposes agents commonly support.',
  },
  {
    num: '02',
    label: 'Buy a country pass',
    hint: 'Pay a small platform fee to unlock verified agents for this country.',
  },
  {
    num: '03',
    label: 'Compare specialists',
    hint: 'Open agent mini-websites, ratings, and experience before you chat.',
  },
  {
    num: '04',
    label: 'Connect in-app',
    hint: 'Message agents inside VISAIGO while your pass is active — no WhatsApp handoff.',
  },
];

export default function CountryDetailPage() {
  const { countryId } = useParams();
  const navigate = useNavigate();
  const {
    countries,
    agents,
    activeCustomer,
    toggleSavedDestination,
    purchaseCustomerCountryPass,
    billing: { passFeeInr, passDays: passDaysRaw },
    getCountryPassStatus,
    openChat,
    showToast,
  } = useDemo();

  const passDays = Math.max(1, Number(passDaysRaw) || 1);
  const passDaysLabel = formatPassDays(passDays);

  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const country = countries.find((c) => c.id === countryId) || null;
  const visaCategories = Array.isArray(country?.visaCategories) ? country.visaCategories : [];

  const specialistList = country
    ? agents.filter(
        (a) =>
          (a.agentType || 'visa') === 'visa'
          && a.subscriptionStatus === 'active'
          && (a.countries || []).includes(country.id)
      )
    : [];

  const primaryAgent = specialistList[0] || null;
  const isSaved = Boolean(country && activeCustomer?.savedDestinations?.includes(country.id));
  const isVerifiedCustomer = activeCustomer?.verificationStatus === 'verified';
  const passStatus = getCountryPassStatus(activeCustomer, country?.id, nowMs);
  const isAccessUnlocked = Boolean(country && activeCustomer && passStatus.active);

  if (!country) {
    return (
      <div className="grid min-h-[70vh] place-items-center bg-[#f3f7fd] px-4">
        <div className="max-w-md text-center">
          <Lock className="mx-auto size-10 text-[#0847BA]" />
          <h1 className="mt-3 text-2xl font-semibold text-[#142a49]">Destination not found</h1>
          <p className="mt-2 text-sm text-[#52647b]">Browse destinations to unlock agent access on VISAIGO.</p>
          <Link to="/destinations" className="btn-brand-blue mt-5 inline-flex rounded-xl px-5 py-2.5 text-sm font-semibold">
            Browse destinations
          </Link>
        </div>
      </div>
    );
  }

  const handleUnlockOrRenew = () => {
    if (!activeCustomer) {
      showToast('Sign in first to buy a country pass and connect with agents.', 'warning');
      navigate('/customer');
      return;
    }
    purchaseCustomerCountryPass(country.id);
  };

  const handleOpenChat = (agentToUse = primaryAgent) => {
    if (!isAccessUnlocked) {
      handleUnlockOrRenew();
      return;
    }
    if (!agentToUse) {
      showToast(`No verified active specialist is listed for ${country.name} yet.`, 'warning');
      return;
    }
    openChat({ agent: agentToUse, country, packageInfo: null });
  };

  const openProfile = (agent) => navigate(`/specialists/${agent.id}`);

  return (
    <div className="min-h-screen bg-[#f3f7fd] pb-20 md:pb-16">
      <section className="relative isolate overflow-hidden text-white">
        <div className="pointer-events-none absolute inset-0">
          <img
            src={country.image}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-center"
            style={{
              WebkitMaskImage: 'linear-gradient(180deg, #000 0%, #000 48%, rgba(0,0,0,.55) 72%, transparent 100%)',
              maskImage: 'linear-gradient(180deg, #000 0%, #000 48%, rgba(0,0,0,.55) 72%, transparent 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(4,18,48,.62) 0%, rgba(6,40,108,.28) 48%, transparent 100%)',
            }}
          />
        </div>

        <div className={`relative ${SHELL} pt-24 pb-10 md:pt-28 md:pb-14`}>
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <nav
              aria-label="Breadcrumb"
              className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl bg-white/85 px-3 py-2 text-xs shadow-[0_12px_32px_-16px_rgba(8,40,96,.45)] backdrop-blur-2xl"
            >
              <Link to="/" className="shrink-0 font-medium text-[#52647b] transition hover:text-[#0847BA]">Home</Link>
              <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-[#9bb0c9]" />
              <Link to="/destinations" className="shrink-0 font-medium text-[#52647b] transition hover:text-[#0847BA]">Destinations</Link>
              <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-[#9bb0c9]" />
              <span className="shrink-0 font-semibold text-[#142a49]">{country.name}</span>
            </nav>
            {!isVerifiedCustomer && (
              <Link
                to="/customer"
                className="inline-flex items-center gap-1.5 rounded-2xl bg-white/85 px-3.5 py-2 text-xs font-semibold text-[#142a49] shadow-[0_12px_32px_-16px_rgba(8,40,96,.45)] backdrop-blur-2xl transition hover:bg-white"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#FE9203]" /> Register &amp; Verify Passport
              </Link>
            )}
          </div>

          <div className="mt-10 flex flex-col justify-between gap-6 sm:mt-12 sm:flex-row sm:items-end">
            <div className="min-w-0 max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-white/95 backdrop-blur-md">
                <Users className="size-3.5 text-[#FE9203]" />
                Agent marketplace · not a visa provider
              </p>
              <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-white/85">
                <CountryFlag country={country} size="sm" />
                <span className="font-semibold text-[#FE9203]">{country.city}</span>
                <span className="text-white/40">·</span>
                <span>{country.region}</span>
              </p>
              <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight drop-shadow-[0_2px_16px_rgba(0,0,0,.4)] sm:text-6xl">
                {country.name}
              </h1>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-white/90 drop-shadow-sm sm:text-lg">
                {isAccessUnlocked
                  ? `Pass active — browse verified ${country.name} agents and open in-app chat.`
                  : `Pay a country pass, compare verified agents for ${country.name}, and chat inside VISAIGO.`}
              </p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/90">
                <span><span className="text-white/55">Flow</span> Select · Pay · Meet agents</span>
                <span><span className="text-white/55">Pass</span> ₹{passFeeInr} / {passDaysLabel}</span>
                {isAccessUnlocked && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/20 px-2.5 py-0.5 text-emerald-100 ring-1 ring-emerald-300/30">
                    <Timer className="size-3.5" /> {formatCountdown(passStatus.remainingMs)} left
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {activeCustomer && (
                <button
                  type="button"
                  onClick={() => toggleSavedDestination(country.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold backdrop-blur-md transition ${
                    isSaved
                      ? 'bg-[#FE9203] text-white'
                      : 'bg-white/15 text-white ring-1 ring-white/25 hover:bg-white/25'
                  }`}
                >
                  <Bookmark className="h-4 w-4" />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
              )}
              <a
                href="#country-agents"
                className="btn-brand-orange inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold shadow-lg"
              >
                {isAccessUnlocked ? 'Browse agents' : `Unlock agents ₹${passFeeInr}`}
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className={`relative z-10 ${SHELL}`}>
        {/* Unlocked: full-width premium agent directory (same card system as specialists) */}
        {isAccessUnlocked ? (
          <section id="country-agents" className="scroll-mt-28 pb-4 pt-2">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#FE9203] uppercase">Unlocked directory</p>
                <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#142a49] sm:text-3xl">
                  Verified {country.name} agents
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-[#52647b]">
                  {specialistList.length} active partner{specialistList.length === 1 ? '' : 's'} · pass ends in {formatCountdown(passStatus.remainingMs)}
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
                <KeyRound className="size-3.5" />
                Pass active
              </div>
            </div>

            {specialistList.length === 0 ? (
              <div className="rounded-2xl border border-[#e3ebf7] bg-white p-10 text-center shadow-[0_12px_32px_-24px_rgba(16,45,88,.35)]">
                <Users className="mx-auto size-10 text-[#0847BA]/50" />
                <h3 className="mt-3 text-lg font-semibold text-[#142a49]">No agents listed yet</h3>
                <p className="mt-1.5 text-sm text-[#52647b]">Check back soon — new verified partners join regularly.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {specialistList.map((ag) => (
                  <AgentCard
                    key={ag.id}
                    agent={ag}
                    countries={countries}
                    onOpen={openProfile}
                    onChat={handleOpenChat}
                    chatLabel={`Chat ${ag.name.split(' ')[0]}`}
                  />
                ))}
              </div>
            )}
          </section>
        ) : null}

        <div className={`grid items-start gap-8 lg:grid-cols-12 lg:gap-10 ${isAccessUnlocked ? 'pt-8' : ''}`}>
          <div className="space-y-10 lg:col-span-8">
            <section>
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#FE9203] uppercase">About this destination</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#142a49]">
                Meet agents who cover {country.name}
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#465b76]">
                Select {country.name}, pay the country pass, and unlock trusted verified agents for this destination. Chat stays inside VISAIGO while your pass is active.
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#52647b]">
                VISAIGO does not provide visas and does not publish visa fees. We are the marketplace that connects you with independent verified agents after you unlock this country.
              </p>

              <dl className="mt-8 grid gap-6 sm:grid-cols-2">
                <div>
                  <dt className="text-[11px] font-semibold tracking-wider text-[#8aa0bb] uppercase">What you do</dt>
                  <dd className="mt-1 text-base font-semibold text-[#142a49]">Select country → pay pass</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold tracking-wider text-[#8aa0bb] uppercase">What you get</dt>
                  <dd className="mt-1 text-base font-semibold text-[#0847BA]">Trusted verified agents · in-app chat</dd>
                </div>
              </dl>

              {visaCategories.length > 0 && (
                <div className="mt-8">
                  <p className="text-xs font-medium text-[#71839d]">Agents here can help with purposes like</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {visaCategories.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#e8f0ff] px-3 py-1 text-xs font-medium text-[#0847BA]"
                      >
                        {VISA_TYPE_LABELS[tag] || tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section>
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#FE9203] uppercase">How VISAIGO works</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#142a49]">
                From destination to agent chat
              </h2>
              <ol className="mt-6 divide-y divide-[#dce7f6] border-y border-[#dce7f6]">
                {PLATFORM_STEPS.map((step) => (
                  <li key={step.num} className="flex gap-4 py-4 sm:gap-5 sm:py-5">
                    <span className="w-10 shrink-0 text-sm font-semibold text-[#0847BA]">{step.num}</span>
                    <div>
                      <p className="text-sm font-semibold text-[#142a49] sm:text-base">{step.label}</p>
                      <p className="mt-0.5 text-sm text-[#52647b]">{step.hint}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section id="country-access" className="scroll-mt-28 overflow-hidden rounded-[22px] bg-[#0b2348] text-white shadow-[0_28px_60px_-32px_rgba(8,35,90,.55)]">
              <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#FE9203] text-white">
                    {isAccessUnlocked ? <KeyRound className="size-6" /> : <Lock className="size-6" />}
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight">
                      {passDaysLabel} pass for {country.name} agents
                    </h2>
                    <p className="mt-1 text-sm text-blue-100">
                      {isAccessUnlocked
                        ? `Pass active · ${formatCountdown(passStatus.remainingMs)} left. Open any agent profile or chat below.`
                        : passStatus.expired
                          ? `Pass ended. Renew for ₹${passFeeInr} to reconnect with ${country.name} agents.`
                          : `Platform fee ₹${passFeeInr} unlocks verified ${country.name} agent profiles and in-app chat for ${passDaysLabel}.`}
                    </p>
                  </div>
                </div>

                {isAccessUnlocked ? (
                  <a
                    href="#country-agents"
                    className="btn-brand-blue inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold shadow-lg"
                  >
                    <MessageCircle className="size-4" /> Browse unlocked agents
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={handleUnlockOrRenew}
                    className="btn-brand-orange inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold shadow-lg"
                  >
                    {passStatus.expired ? <RefreshCw className="size-4" /> : <CreditCard className="size-4" />}
                    <span>
                      {!activeCustomer
                        ? `Sign in · Pay ₹${passFeeInr}`
                        : passStatus.expired
                          ? `Renew ₹${passFeeInr}`
                          : `Unlock agents ₹${passFeeInr}`}
                    </span>
                  </button>
                )}
              </div>
            </section>

            {!isVerifiedCustomer && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#FFF6EA] px-5 py-4 text-sm text-[#5a4630]">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="mt-0.5 size-4 shrink-0 text-[#FE9203]" />
                  <span>Verify your passport so agents see a Verified Traveler badge when you chat.</span>
                </div>
                <Link to="/customer" className="btn-brand-blue rounded-xl px-3.5 py-2 text-xs font-semibold">
                  Verify passport
                </Link>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-28 overflow-hidden rounded-[22px] border border-[#e3ebf7] bg-white shadow-[0_22px_50px_-30px_rgba(16,45,88,.45)]">
              <div className="border-b border-[#eef2f8] bg-[linear-gradient(180deg,#f7faff_0%,#ffffff_100%)] p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-[#FE9203] uppercase">Pass status</p>
                    <h2 className="mt-1 font-display text-lg font-semibold text-[#142a49]">{country.name} access</h2>
                  </div>
                  {isAccessUnlocked ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-800">
                      <Timer className="size-3" /> {formatCountdown(passStatus.remainingMs)}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1 text-[10px] font-semibold text-[#b54708]">
                      <Lock className="size-3" /> Locked
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#71839d]">
                  Independent verified partners. VISAIGO hosts the connection — agents provide their own advisory.
                </p>
              </div>

              <div className="p-5 sm:p-6">
                {!isAccessUnlocked ? (
                  <div className="text-center">
                    <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#edf4ff] text-[#0847BA]">
                      <Users className="size-5" />
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-[#142a49]">
                      {passStatus.expired
                        ? 'Pass expired'
                        : specialistList.length
                          ? `${specialistList.length} agent${specialistList.length === 1 ? '' : 's'} waiting`
                          : 'Unlock to see agents'}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#52647b]">
                      {passStatus.expired
                        ? `Renew ₹${passFeeInr} to chat again.`
                        : `Pay ₹${passFeeInr} for ${passDaysLabel} of access to ${country.name} agent profiles and chat.`}
                    </p>
                    <button
                      type="button"
                      onClick={handleUnlockOrRenew}
                      className="btn-brand-orange mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3 text-xs font-semibold"
                    >
                      <CreditCard className="size-4" />
                      {!activeCustomer ? `Sign in · ₹${passFeeInr}` : passStatus.expired ? `Renew ₹${passFeeInr}` : `Unlock agents ₹${passFeeInr}`}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <dl className="grid grid-cols-2 gap-2.5">
                      <div className="rounded-xl bg-[#f7faff] p-3">
                        <dt className="text-[10px] font-semibold tracking-wide text-[#8a97ab] uppercase">Agents</dt>
                        <dd className="mt-1 text-sm font-semibold text-[#142a49]">{specialistList.length}</dd>
                      </div>
                      <div className="rounded-xl bg-[#f7faff] p-3">
                        <dt className="text-[10px] font-semibold tracking-wide text-[#8a97ab] uppercase">Pass</dt>
                        <dd className="mt-1 text-sm font-semibold text-emerald-700">Active</dd>
                      </div>
                    </dl>
                    <a
                      href="#country-agents"
                      className="btn-brand-blue inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-xl text-xs font-semibold"
                    >
                      <Users className="size-4" /> View agent directory
                    </a>
                    {primaryAgent && (
                      <button
                        type="button"
                        onClick={() => handleOpenChat(primaryAgent)}
                        className="inline-flex w-full min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#edf4ff] text-xs font-semibold text-[#0847BA] ring-1 ring-[#d8e5f7]"
                      >
                        <MessageCircle className="size-4" /> Quick chat · {primaryAgent.name.split(' ')[0]}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
