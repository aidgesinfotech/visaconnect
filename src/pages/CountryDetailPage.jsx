import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  CheckCircle2,
  Clock,
  FileCheck2,
  Languages,
  MessageCircle,
  ShieldAlert,
  Sparkles,
  Star,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';

export default function CountryDetailPage() {
  const { countryId } = useParams();
  const navigate = useNavigate();
  const {
    countries,
    agents,
    activeCustomer,
    loginCustomer,
    toggleSavedDestination,
    initiateWhatsAppConnection,
  } = useDemo();

  const country = countries.find((c) => c.id === countryId) || countries[0];
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Find verified & subscribed agents covering this country (fallback to top verified agent if needed)
  const countryAgents = agents.filter(
    (a) =>
      a.verificationStatus === 'verified' &&
      a.subscriptionStatus === 'active' &&
      a.countries.includes(country.id)
  );
  const specialistList =
    countryAgents.length > 0
      ? countryAgents
      : agents.filter((a) => a.verificationStatus === 'verified').slice(0, 1);

  const primaryAgent = specialistList[0] || agents[0];

  const visiblePackages =
    selectedCategory === 'All'
      ? country.packages
      : country.packages.filter((p) => p.category === selectedCategory);

  const isSaved = activeCustomer?.savedDestinations?.includes(country.id);
  const isVerifiedCustomer = activeCustomer?.verificationStatus === 'verified';

  const handleConnectWhatsApp = (pkg = null) => {
    const customerToUse = activeCustomer || {
      id: 'cust-alex',
      name: 'Alex Morgan (Demo)',
      email: 'alex.morgan@visaconnect.demo',
      phone: '+1 202 555 0142',
      verificationStatus: 'verified',
    };

    initiateWhatsAppConnection({
      customer: customerToUse,
      agent: primaryAgent,
      country,
      packageInfo: pkg,
      initiator: 'customer',
    });
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] pb-16">
      {/* Top Breadcrumb */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-[15px] py-3 md:px-[30px]">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <button
              onClick={() => navigate('/customer')}
              className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Destinations
            </button>
            <span>/</span>
            <span className="text-slate-900 font-semibold">{country.name}</span>
          </div>

          {!isVerifiedCustomer && (
            <button
              onClick={() => loginCustomer('cust-alex', true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-200 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-700" /> Quick Demo Verify Passport
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1440px] px-[15px] pt-6 md:px-[30px]">
        {/* COUNTRY HERO BANNER */}
        <div className="bg-royal-navy relative overflow-hidden rounded-3xl text-white shadow-xl">
          <img
            src={country.image}
            alt={country.name}
            className="h-72 w-full object-cover opacity-65 sm:h-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-end sm:p-8">
            <div>
              <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300 backdrop-blur-md">
                {country.region} • {country.city}
              </span>
              <h1 className="mt-2 text-3xl font-extrabold sm:text-5xl">
                {country.flag} {country.name}
              </h1>
              <p className="mt-2 max-w-xl text-sm text-slate-200">{country.tagline}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {activeCustomer && (
                <button
                  onClick={() => toggleSavedDestination(country.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold backdrop-blur-md transition cursor-pointer ${
                    isSaved
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-white/15 text-white ring-1 ring-white/30 hover:bg-white/25'
                  }`}
                >
                  <Bookmark className="h-4 w-4" />
                  <span>{isSaved ? 'Saved' : 'Save Destination'}</span>
                </button>
              )}
              <button
                onClick={() => handleConnectWhatsApp(null)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg transition hover:bg-[#20bd5a] cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Connect on WhatsApp</span>
              </button>
            </div>
          </div>
        </div>

        {/* Optional Prompt if browsing unverified */}
        {!isVerifiedCustomer && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-3.5 text-xs text-amber-950">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
              <span>
                <strong>Demo Tip:</strong> Verify your demo passport in Customer Panel so your verified badge attaches automatically to your WhatsApp agent request!
              </span>
            </div>
            <Link
              to="/customer"
              className="rounded-xl bg-slate-900 px-3.5 py-2 font-bold text-white hover:bg-slate-800"
            >
              Verify Passport Step →
            </Link>
          </div>
        )}

        {/* MAIN 2-COLUMN CONTENT */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* LEFT: GUIDANCE + PACKAGES */}
          <div className="space-y-8 lg:col-span-8">
            {/* Visa Guidance & Requirements */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-amber-600">
                    Plan Your Visit
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                    Visa Guidance for {country.name}
                  </h2>
                </div>
                <div className="flex gap-3">
                  <div className="rounded-2xl bg-emerald-50 px-3.5 py-2 text-center">
                    <span className="block text-[10px] font-bold uppercase text-emerald-700">
                      Success Rate
                    </span>
                    <span className="text-sm font-extrabold text-emerald-900">
                      {country.approvalRate}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-slate-100 px-3.5 py-2 text-center">
                    <span className="block text-[10px] font-bold uppercase text-slate-500">
                      Avg Timeline
                    </span>
                    <span className="text-sm font-extrabold text-slate-900">
                      {country.avgProcessing}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">{country.summary}</p>

              <div className="mt-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  General Document Requirements
                </h3>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {country.generalRequirements.map((req) => (
                    <div
                      key={req}
                      className="flex items-start gap-2.5 rounded-2xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-700"
                    >
                      <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{req}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Visa Consultation Packages */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-amber-600">
                    Compare Your Options
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                    Visa Consultation Packages
                  </h2>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {['All', ...country.visaCategories].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-slate-900 text-white'
                          : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {visiblePackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-amber-300 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                          {pkg.category}
                        </span>
                        <div className="text-right">
                          <span className="text-[10px] uppercase text-slate-400">Starting at</span>
                          <p className="text-2xl font-extrabold text-slate-900">${pkg.price}</p>
                        </div>
                      </div>

                      <h3 className="mt-3 text-lg font-extrabold text-slate-900">{pkg.title}</h3>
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

                      <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <Clock className="h-3.5 w-3.5 text-amber-600" />
                        <span>Estimated timeline: {pkg.timeline}</span>
                      </div>

                      <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-[11px] text-slate-600">
                        <strong className="text-slate-800">Eligibility:</strong> {pkg.eligibility}
                      </div>
                    </div>

                    <button
                      onClick={() => handleConnectWhatsApp(pkg)}
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#128C7E] py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#075E54] cursor-pointer"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Connect with Agent on WhatsApp</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: COUNTRY SPECIALIST AGENT CARD(S) */}
          <div className="space-y-6 lg:col-span-4">
            <div className="sticky top-28 space-y-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-md">
                <span className="text-[11px] font-bold uppercase tracking-widest text-amber-600">
                  Your Country Specialist
                </span>

                {specialistList.map((ag, idx) => (
                  <div
                    key={ag.id}
                    className={`${idx > 0 ? 'mt-6 border-t border-slate-200 pt-6' : 'mt-4'}`}
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={ag.avatar}
                        alt={ag.name}
                        className="h-16 w-16 rounded-2xl object-cover ring-2 ring-emerald-500/40"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-base font-extrabold text-slate-900">{ag.name}</h3>
                          <BadgeCheck className="h-4 w-4 text-emerald-600" />
                        </div>
                        <p className="text-xs font-medium text-slate-500">{ag.agency}</p>
                        <div className="mt-1 flex items-center gap-1 text-xs font-bold text-amber-600">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span>{ag.rating}</span>
                          <span className="font-normal text-slate-400">
                            ({ag.clientsHelped}+ cases)
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2 rounded-2xl bg-slate-50 p-3.5 text-xs text-slate-700">
                      <div className="flex items-center gap-2">
                        <BadgeCheck className="h-4 w-4 text-emerald-600" />
                        <span>License: {ag.licenseNumber} (Admin Verified)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-amber-600" />
                        <span>{ag.experienceYears} years experience</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Languages className="h-4 w-4 text-indigo-600" />
                        <span>{ag.languages.join(', ')}</span>
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        initiateWhatsAppConnection({
                          customer: activeCustomer || {
                            id: 'cust-alex',
                            name: 'Alex Morgan (Demo)',
                            email: 'alex.morgan@visaconnect.demo',
                            phone: '+1 202 555 0142',
                            verificationStatus: 'verified',
                          },
                          agent: ag,
                          country,
                          packageInfo: country.packages[0],
                          initiator: 'customer',
                        })
                      }
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3.5 text-xs font-extrabold text-slate-950 shadow-md transition hover:bg-[#20bd5a] cursor-pointer"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Chat with {ag.name.split(' ')[0]} on WhatsApp</span>
                    </button>

                    <p className="mt-2.5 text-center text-[11px] text-slate-400">
                      Pre-fills your verified passport status & country package automatically.
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
