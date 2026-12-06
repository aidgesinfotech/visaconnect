import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BadgeCheck,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  FileCheck2,
  KeyRound,
  Languages,
  Lock,
  MessageCircle,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Star,
  Timer,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import { CUSTOMER_COUNTRY_PASS_INR } from '../data/mockData';

function formatCountdown(ms) {
  if (ms <= 0) return '00h 00m 00s';
  const totalSec = Math.floor(ms / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export default function CountryDetailPage() {
  const { countryId } = useParams();
  const navigate = useNavigate();
  const {
    countries,
    agents,
    activeCustomer,
    loginCustomer,
    toggleSavedDestination,
    purchaseCustomerCountryPass,
    expireCustomerCountryPassDemo,
    getCountryPassStatus,
    initiateWhatsAppConnection,
    showToast,
  } = useDemo();

  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const country = countries.find((c) => c.id === countryId) || countries[0];
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedPkg, setExpandedPkg] = useState(null);

  // Strictly show ONLY verified + active ₹5,000/mo subscribed agents covering THIS country
  const specialistList = agents.filter(
    (a) =>
      a.verificationStatus === 'verified' &&
      a.subscriptionStatus === 'active' &&
      a.countries.includes(country.id)
  );

  const primaryAgent = specialistList[0] || null;

  const visiblePackages =
    selectedCategory === 'All'
      ? country.packages
      : country.packages.filter((p) => p.category === selectedCategory);

  const isSaved = activeCustomer?.savedDestinations?.includes(country.id);
  const isVerifiedCustomer = activeCustomer?.verificationStatus === 'verified';
  const passStatus = getCountryPassStatus(activeCustomer, country.id, nowMs);
  const isAccessUnlocked = Boolean(activeCustomer && passStatus.active);

  const handleUnlockOrRenew = () => {
    if (!activeCustomer) {
      showToast('Please register or sign in first to unlock this country for 24 hours.', 'info');
      navigate('/customer');
      return;
    }
    purchaseCustomerCountryPass(country.id);
  };

  const handleConnectWhatsApp = (pkg = null, agentToUse = primaryAgent) => {
    if (!isAccessUnlocked) {
      handleUnlockOrRenew();
      return;
    }
    if (!agentToUse) {
      showToast(`No verified active specialist assigned to ${country.name} yet.`, 'info');
      return;
    }

    initiateWhatsAppConnection({
      customer: activeCustomer,
      agent: agentToUse,
      country,
      packageInfo: pkg,
      initiator: 'customer',
    });
  };

  return (
    <div className="min-h-screen bg-[#f6f9ff] pb-20 md:pb-16">
      {/* Top Breadcrumb */}
      <div className="border-b border-[#e4ecfa] bg-white">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-2 px-[15px] py-3 md:px-[30px]">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link to="/" className="hover:text-[#0847BA]">
              Home
            </Link>
            <span>/</span>
            <Link to="/destinations" className="hover:text-[#0847BA]">
              Destinations
            </Link>
            <span>/</span>
            <span className="text-[#0847BA]">{country.name}</span>
          </div>

          {!isVerifiedCustomer && (
            <button
              onClick={() => loginCustomer('cust-alex', true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF6EA] px-3 py-1.5 text-xs text-[#FE9203] ring-1 ring-[#FFE1B8] hover:bg-[#FE9203] hover:text-white cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" /> Quick Demo Verify Passport
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1440px] px-[15px] pt-6 md:px-[30px]">
        {/* COUNTRY HERO BANNER */}
        <div className="bg-royal-navy relative min-h-[290px] overflow-hidden rounded-2xl text-white shadow-xl sm:min-h-[320px] sm:rounded-3xl">
          <img
            src={country.image}
            alt={country.name}
            className="h-80 w-full object-cover opacity-60 sm:h-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#062b73] via-[#062b73]/60 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-end sm:gap-4 sm:p-8">
            <div className="min-w-0">
              <span className="inline-block max-w-full truncate rounded-xl bg-white/15 px-3 py-1 text-[11px] uppercase tracking-wider text-[#FE9203] backdrop-blur-md sm:text-xs">
                {country.flag} {country.city} · {country.region}
              </span>
              <h1 className="mt-2 text-2xl sm:text-5xl">{country.name}</h1>
              <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-blue-100 sm:mt-2 sm:text-sm">{country.tagline}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {activeCustomer && (
                <button
                  onClick={() => toggleSavedDestination(country.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs backdrop-blur-md transition cursor-pointer ${
                    isSaved
                      ? 'bg-[#FE9203] text-white'
                      : 'bg-white/15 text-white ring-1 ring-white/30 hover:bg-white/25'
                  }`}
                >
                  <Bookmark className="h-4 w-4" />
                  <span>{isSaved ? 'Saved' : 'Save destination'}</span>
                </button>
              )}
              <a
                href="#packages"
                className="btn-brand-orange inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs shadow-lg"
              >
                <span>Explore packages →</span>
              </a>
            </div>
          </div>
        </div>

        {/* OVERVIEW + QUICK PACKAGES SUMMARY ROW (hretihad parity + Storsee polish) */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="storsee-card rounded-2xl p-4 sm:rounded-3xl sm:p-8 lg:col-span-7">
            <span className="text-[11px] uppercase tracking-widest text-[#FE9203]">
              Plan Your Visit
            </span>
            <h2 className="mt-1 text-2xl text-slate-900">Overview</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{country.summary}</p>

            <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
              <div className="rounded-2xl border border-[#e4ecfa] bg-[#f6f9ff] p-3 text-center sm:p-3.5">
                <span className="block text-[10px] uppercase text-slate-500">Approval Rate</span>
                <span className="mt-1 block text-lg text-emerald-700">{country.approvalRate}</span>
              </div>
              <div className="rounded-2xl border border-[#e4ecfa] bg-[#f6f9ff] p-3 text-center sm:p-3.5">
                <span className="block text-[10px] uppercase text-slate-500">Avg Timeline</span>
                <span className="mt-1 block text-sm text-[#0847BA]">{country.avgProcessing}</span>
              </div>
              <div className="rounded-2xl border border-[#e4ecfa] bg-[#f6f9ff] p-3 text-center sm:p-3.5">
                <span className="block text-[10px] uppercase text-slate-500">Packages From</span>
                <span className="mt-1 block text-lg text-[#FE9203]">${country.startingPrice}</span>
              </div>
            </div>
          </div>

          {/* Quick Package Summary Box */}
          <div className="storsee-card rounded-2xl p-4 sm:rounded-3xl sm:p-6 lg:col-span-5">
            <h3 className="text-base text-slate-900">Visa consultation packages</h3>
            <div className="mt-4 space-y-2.5">
              {country.packages.map((p) => (
                <a
                  key={p.id}
                  href="#packages"
                  className="flex items-center justify-between rounded-xl border border-[#e4ecfa] bg-[#f6f9ff] px-4 py-2.5 text-xs transition hover:border-[#0847BA]"
                >
                  <span className="text-slate-700">{p.title}</span>
                  <span className="text-[#0847BA]">${p.price}</span>
                </a>
              ))}
            </div>
            <a
              href="#country-access"
              className="btn-brand-orange mt-4 inline-flex w-full items-center justify-center rounded-xl py-2.5 text-xs"
            >
              Get visa consultation →
            </a>
          </div>
        </div>

        {/* 4-STEP APPLICATION PROCESS GRID */}
        <section className="mt-8">
          <span className="text-[11px] uppercase tracking-widest text-[#FE9203]">
            Your Next Steps
          </span>
          <h2 className="mt-1 text-2xl text-slate-900">Application process</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { num: '1', label: 'Check eligibility' },
              { num: '2', label: 'Prepare documents' },
              { num: '3', label: 'Submit application' },
              { num: '4', label: 'Await official decision' },
            ].map((st) => (
              <div
                key={st.num}
                className="storsee-card flex items-center gap-3.5 rounded-2xl p-4"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0847BA] text-sm text-white">
                  {st.num}
                </span>
                <span className="text-xs text-slate-900 sm:text-sm">{st.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 24-HOUR COUNTRY ACCESS BOX */}
        <div
          id="country-access"
          className="bg-royal-navy mt-8 flex flex-col items-start justify-between gap-4 rounded-3xl p-6 text-white shadow-xl sm:flex-row sm:items-center sm:p-8"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FE9203] text-white">
              {isAccessUnlocked ? <KeyRound className="h-6 w-6" /> : <Lock className="h-6 w-6" />}
            </div>
            <div>
              <h3 className="text-lg text-white">
                24-hour {country.name} access · ₹{CUSTOMER_COUNTRY_PASS_INR}{' '}
                <span className="ml-1 rounded-lg bg-white/15 px-2 py-0.5 text-[11px] text-[#FE9203]">
                  {isAccessUnlocked
                    ? `Active • ${formatCountdown(passStatus.remainingMs)} left`
                    : passStatus.expired
                    ? 'Expired • Renew Required'
                    : 'Locked'}
                </span>
              </h3>
              <p className="mt-1 text-xs text-blue-100">
                {isAccessUnlocked
                  ? `Only verified ₹5,000/mo advisors for ${country.name} are unlocked for your account for 24 hours.`
                  : `Pay ₹${CUSTOMER_COUNTRY_PASS_INR} to reveal verified ${country.name} agents and direct WhatsApp contact for 24 hours.`}
              </p>
            </div>
          </div>

          {isAccessUnlocked ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => expireCustomerCountryPassDemo(country.id)}
                className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs text-white hover:bg-white/20 cursor-pointer"
              >
                Simulate 24h Expiry
              </button>
              <button
                onClick={() => handleConnectWhatsApp(country.packages[0])}
                className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-xs text-slate-950 shadow-lg hover:bg-[#20bd5a] cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" /> Chat Specialist on WhatsApp ↗
              </button>
            </div>
          ) : (
            <button
              onClick={handleUnlockOrRenew}
              className="btn-brand-orange inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs shadow-lg cursor-pointer"
            >
              {passStatus.expired ? (
                <RefreshCw className="h-4 w-4" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
              <span>
                {!activeCustomer
                  ? `Register & Pay ₹${CUSTOMER_COUNTRY_PASS_INR} →`
                  : passStatus.expired
                  ? `Renew 24h Access (₹${CUSTOMER_COUNTRY_PASS_INR}) →`
                  : `Pay ₹${CUSTOMER_COUNTRY_PASS_INR} & Unlock 24h Agents →`}
              </span>
            </button>
          )}
        </div>

        {/* Unverified Banner */}
        {!isVerifiedCustomer && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#FFE1B8] bg-[#FFF6EA] px-5 py-3.5 text-xs text-slate-800">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="h-4 w-4 shrink-0 text-[#FE9203]" />
              <span>
                Verify your sample passport in Customer Panel so your Verified Badge attaches automatically to your WhatsApp inquiry.
              </span>
            </div>
            <Link
              to="/customer"
              className="btn-brand-blue rounded-xl px-3.5 py-2 text-xs"
            >
              Verify Passport Step →
            </Link>
          </div>
        )}

        {/* MAIN 2-COLUMN CONTENT */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* LEFT: GUIDANCE + PACKAGES */}
          <div className="space-y-8 lg:col-span-8">
            <div className="storsee-card rounded-3xl p-6 sm:p-8">
              <span className="text-[11px] uppercase tracking-widest text-[#FE9203]">
                Visa Guidance
              </span>
              <h2 className="mt-1 text-2xl text-slate-900">
                Visa guidance for {country.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{country.summary}</p>

              <div className="mt-5 flex flex-wrap gap-2">
                {country.visaCategories.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-xl bg-[#eef4ff] px-3 py-1 text-xs text-[#0847BA]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-6">
                <h3 className="text-xs uppercase tracking-wider text-slate-500">
                  General Document Requirements
                </h3>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {country.generalRequirements.map((req) => (
                    <div
                      key={req}
                      className="flex items-start gap-2.5 rounded-2xl border border-[#e4ecfa] bg-[#f6f9ff] p-3 text-xs text-slate-700"
                    >
                      <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{req}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Packages */}
            <div id="packages">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] uppercase tracking-widest text-[#FE9203]">
                    Choose Your Service
                  </span>
                  <h2 className="mt-1 text-2xl text-slate-900">
                    Visa consultation packages
                  </h2>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {['All', ...country.visaCategories].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-xl px-3.5 py-1.5 text-xs transition cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-[#0847BA] text-white'
                          : 'bg-white text-slate-600 ring-1 ring-[#e4ecfa] hover:bg-[#eef4ff]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {visiblePackages.map((pkg) => {
                  const isExp = expandedPkg === pkg.id;
                  return (
                    <div
                      key={pkg.id}
                      className="storsee-card flex flex-col justify-between rounded-3xl p-6 transition hover:border-[#0847BA]/40"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <span className="rounded-xl bg-[#eef4ff] px-2.5 py-1 text-[11px] text-[#0847BA]">
                            {pkg.category}
                          </span>
                          <div className="text-right">
                            <span className="text-[10px] uppercase text-slate-400">From</span>
                            <p className="text-2xl text-slate-900">${pkg.price}</p>
                          </div>
                        </div>

                        <h3 className="mt-3 text-lg text-slate-900">{pkg.title}</h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {pkg.description}
                        </p>

                        <ul className="mt-4 space-y-2">
                          {pkg.features.map((f) => (
                            <li key={f} className="flex items-start gap-2 text-xs text-slate-700">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
                          <Clock className="h-3.5 w-3.5 text-[#FE9203]" />
                          <span>Estimated timeline: {pkg.timeline}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setExpandedPkg(isExp ? null : pkg.id)}
                          className="mt-3 inline-flex items-center gap-1 text-xs text-[#0847BA] hover:underline cursor-pointer"
                        >
                          <span>View eligibility details</span>
                          <ChevronDown
                            className={`h-3.5 w-3.5 transition ${isExp ? 'rotate-180' : ''}`}
                          />
                        </button>

                        {isExp && (
                          <div className="mt-2 rounded-2xl border border-[#e4ecfa] bg-[#f6f9ff] p-3 text-[11px] text-slate-600">
                            <strong className="text-slate-800">Eligibility:</strong> {pkg.eligibility}
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => handleConnectWhatsApp(pkg)}
                        className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs shadow-sm transition cursor-pointer ${
                          isAccessUnlocked
                            ? 'bg-[#25D366] text-slate-950 hover:bg-[#20bd5a]'
                            : 'btn-brand-orange'
                        }`}
                      >
                        {isAccessUnlocked ? (
                          <>
                            <MessageCircle className="h-4 w-4" />
                            <span>Connect with {country.name} Agent on WhatsApp</span>
                          </>
                        ) : (
                          <>
                            <Lock className="h-4 w-4" />
                            <span>
                              {passStatus.expired
                                ? `Renew 24h Pass (₹${CUSTOMER_COUNTRY_PASS_INR}) to Connect`
                                : `Pay ₹${CUSTOMER_COUNTRY_PASS_INR} to Unlock ${country.name} Agent`}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: COUNTRY SPECIALIST CARD (STRICTLY GATED BY 24H COUNTRY PASS) */}
          <div className="space-y-6 lg:col-span-4">
            <div className="sticky top-28 space-y-5">
              <div className="storsee-card rounded-3xl p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] uppercase tracking-widest text-[#FE9203]">
                    {country.name} Specialist Desk
                  </span>
                  {isAccessUnlocked ? (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 px-2.5 py-0.5 text-[10px] text-emerald-800">
                      <Timer className="h-3 w-3" /> {formatCountdown(passStatus.remainingMs)}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-orange-50 px-2.5 py-0.5 text-[10px] text-[#FE9203]">
                      <Lock className="h-3 w-3" /> Locked (₹{CUSTOMER_COUNTRY_PASS_INR})
                    </span>
                  )}
                </div>

                {!isAccessUnlocked ? (
                  <div className="mt-4 space-y-4">
                    <div className="rounded-2xl border border-dashed border-[#0847BA]/25 bg-[#f6f9ff] p-5 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf1ff] text-[#0847BA]">
                        <Lock className="h-5 w-5" />
                      </div>
                      <h3 className="mt-3 text-base text-slate-900">
                        {passStatus.expired
                          ? `24h Access Expired for ${country.name}`
                          : `${specialistList.length} Verified ${country.name} Specialist(s) Hidden`}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {passStatus.expired
                          ? `Your 24-hour viewing pass for ${country.name} ended. Renew for ₹${CUSTOMER_COUNTRY_PASS_INR} to reconnect.`
                          : `Only verified ₹5,000/mo licensed agents for ${country.name} are revealed here after paying ₹${CUSTOMER_COUNTRY_PASS_INR} for 24 hours.`}
                      </p>
                      <button
                        onClick={handleUnlockOrRenew}
                        className="btn-brand-orange mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs cursor-pointer"
                      >
                        <CreditCard className="h-4 w-4" />
                        <span>
                          {!activeCustomer
                            ? `Register & Pay ₹${CUSTOMER_COUNTRY_PASS_INR}`
                            : passStatus.expired
                            ? `Renew Plan (₹${CUSTOMER_COUNTRY_PASS_INR})`
                            : `Pay ₹${CUSTOMER_COUNTRY_PASS_INR} & Unlock 24h`}
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  specialistList.map((ag, idx) => (
                    <div
                      key={ag.id}
                      className={`${idx > 0 ? 'mt-6 border-t border-slate-200 pt-6' : 'mt-4'}`}
                    >
                      <div className="flex items-center gap-3.5">
                        <img
                          src={ag.avatar}
                          alt={ag.name}
                          className="h-16 w-16 rounded-2xl object-cover ring-2 ring-[#0847BA]/25"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-base text-slate-900">{ag.name}</h3>
                            <BadgeCheck className="h-4 w-4 text-emerald-600" />
                          </div>
                          <p className="text-xs text-slate-500">{ag.agency}</p>
                          <div className="mt-1 flex items-center gap-1 text-xs text-[#FE9203]">
                            <Star className="h-3.5 w-3.5 fill-[#FE9203] text-[#FE9203]" />
                            <span>{ag.rating}</span>
                            <span className="text-slate-400">({ag.clientsHelped}+ cases)</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2 rounded-2xl border border-[#e4ecfa] bg-[#f6f9ff] p-3.5 text-xs text-slate-700">
                        <div className="flex items-center gap-2">
                          <BadgeCheck className="h-4 w-4 text-emerald-600" />
                          <span>License: {ag.licenseNumber} (₹5k/mo Verified)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-[#FE9203]" />
                          <span>{ag.experienceYears} years experience</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Languages className="h-4 w-4 text-[#0847BA]" />
                          <span>{ag.languages.join(', ')}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleConnectWhatsApp(country.packages[0], ag)}
                        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3.5 text-xs text-slate-950 shadow-md transition hover:bg-[#20bd5a] cursor-pointer"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>Connect with {ag.name.split(' ')[0]} on WhatsApp ↗</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
