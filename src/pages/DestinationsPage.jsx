import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Globe2,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import CountryFlag from '../components/CountryFlag';

const REGIONS = ['All regions', 'Europe', 'North America', 'South America', 'Asia', 'Oceania', 'Middle East', 'Africa'];

export default function DestinationsPage() {
  const { countries } = useDemo();
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('All regions');
  const [visaFilter, setVisaFilter] = useState('All');
  const [availFilter, setAvailFilter] = useState('all'); // 'all' | 'open'
  const [limit, setLimit] = useState(32);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return countries
      .filter((c) => {
        const matchAvail = availFilter === 'all' || c.hasActiveAgents;
        const matchRegion = region === 'All regions' || c.region === region;
        const matchVisa =
          visaFilter === 'All' || (c.visaCategories || []).includes(visaFilter);
        const matchQuery =
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          c.summary.toLowerCase().includes(q);
        return matchAvail && matchRegion && matchVisa && matchQuery;
      })
      .sort((a, b) => (b.hasActiveAgents ? 1 : 0) - (a.hasActiveAgents ? 1 : 0));
  }, [countries, region, visaFilter, availFilter, search]);

  const visibleList = filtered.slice(0, limit);

  return (
    <div className="min-h-screen bg-[#f6f9ff] pb-20 md:pb-16">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-[#e4ecfa] bg-white">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-[15px] py-3 md:px-[30px]">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#0847BA] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Globe2 className="h-3.5 w-3.5 text-[#0847BA]" /> {filtered.length} destinations
          </span>
        </div>
      </div>

      {/* Storsee-style Clean Header */}
      <section className="border-b border-[#e4ecfa] bg-white px-[15px] py-10 md:px-[30px]">
        <div className="mx-auto w-full max-w-[1440px]">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#0847BA]/10 px-3 py-1 text-[11px] uppercase tracking-wider text-[#0847BA]">
            <ShieldCheck className="h-3.5 w-3.5" /> Explore Destinations
          </span>
          <h1 className="mt-3 text-3xl text-slate-900 sm:text-4xl">
            Explore all {countries.length} destinations
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Browse all {countries.length} sovereign countries. Countries covered by active verified Visa Consultants are open to select; others stay locked until agents onboard.
          </p>

          {/* Availability Toggle */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => setAvailFilter('all')}
              className={`rounded-xl px-3.5 py-1.5 text-xs transition cursor-pointer ${
                availFilter === 'all' ? 'bg-[#0a0a0b] text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              All {countries.length} Countries
            </button>
            <button
              onClick={() => setAvailFilter('open')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs transition cursor-pointer ${
                availFilter === 'open' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              <Unlock className="h-3.5 w-3.5" /> Open With Agents ({countries.filter((c) => c.hasActiveAgents).length})
            </button>
          </div>

          {/* Search & Region Filter Toolbar */}
          <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex w-full max-w-md items-center gap-2 rounded-xl border border-slate-300 bg-[#f6f9ff] px-3.5 py-2.5 focus-within:border-[#0847BA]">
              <Search className="h-4 w-4 text-[#0847BA]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search country or city (e.g. Canada, London, Germany)..."
                className="w-full bg-transparent text-xs text-slate-900 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {REGIONS.map((r) => (
                <button
                  key={r}
                  onClick={() => setRegion(r)}
                  className={`rounded-xl px-3.5 py-2 text-xs transition cursor-pointer ${
                    region === r
                      ? 'bg-[#0847BA] text-white shadow-sm'
                      : 'bg-[#f6f9ff] text-slate-700 ring-1 ring-[#e4ecfa] hover:bg-[#0847BA]/10'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Visa Type Filter Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-slate-500">Visa Category:</span>
            {['All', 'Tourist', 'Student', 'Work', 'Residency'].map((v) => (
              <button
                key={v}
                onClick={() => setVisaFilter(v)}
                className={`rounded-xl px-3 py-1 text-[11px] transition cursor-pointer ${
                  visaFilter === v
                    ? 'bg-[#FE9203] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Destinations Grid */}
      <section className="mx-auto w-full max-w-[1440px] px-[15px] pt-8 md:px-[30px]">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleList.map((c) => (
            <Link
              key={c.id}
              to={`/customer/country/${c.id}`}
              className={`storsee-card group flex flex-col overflow-hidden rounded-2xl transition duration-300 ${
                c.hasActiveAgents
                  ? 'hover:-translate-y-1 hover:border-[#0847BA]/40 hover:shadow-xl'
                  : 'opacity-80 grayscale-[25%]'
              }`}
            >
              <div className="relative h-44 overflow-hidden">
                <img
                  src={c.image}
                  alt={c.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />
                <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-xl bg-white/95 px-2.5 py-1 text-[11px] text-[#0847BA]">
                  <MapPin className="h-3 w-3 text-[#FE9203]" /> {c.city}
                </span>
                {c.hasActiveAgents ? (
                  <span className="absolute right-3.5 top-3.5 rounded-xl bg-emerald-600 px-2.5 py-1 text-[10px] text-white">
                    {c.activeAgentCount} Active Agents
                  </span>
                ) : (
                  <span className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-xl bg-slate-900/85 px-2.5 py-1 text-[10px] text-amber-300">
                    <Lock className="h-3 w-3" /> Locked
                  </span>
                )}
                <div className="absolute bottom-3 left-4 text-white">
                  <span className="text-[10px] uppercase tracking-wider text-slate-200">
                    {c.region}
                  </span>
                  <h2 className="flex items-center gap-2 text-lg text-white">
                    <CountryFlag country={c} size="md" />
                    <span>{c.name}</span>
                  </h2>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {c.summary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {c.visaCategories.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg bg-[#f6f9ff] px-2 py-0.5 text-[11px] text-[#0847BA] ring-1 ring-[#e4ecfa]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-1 text-[11px] text-slate-500">
                    <Clock className="h-3.5 w-3.5 text-[#FE9203]" /> {c.avgProcessing}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-[#0847BA] group-hover:text-[#FE9203]">
                    Explore packages <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filtered.length > visibleList.length && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setLimit((n) => n + 48)}
              className="btn-brand-blue rounded-xl px-6 py-2.5 text-xs font-medium text-white cursor-pointer"
            >
              Load More Countries ({filtered.length - visibleList.length} remaining)
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

