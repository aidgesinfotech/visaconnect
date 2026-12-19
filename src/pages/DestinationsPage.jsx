import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Globe2,
  Search,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import DestinationCard from '../components/DestinationCard';
import { VISA_TYPE_FILTERS as VISA_FILTERS, VISA_TYPE_LABELS } from '../../shared/visaTypes';

const REGIONS = ['All regions', 'Europe', 'North America', 'South America', 'Asia', 'Oceania', 'Middle East', 'Africa'];

export default function DestinationsPage() {
  const { countries } = useDemo();
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('All regions');
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedVisa = searchParams.get('visa');
  const visaFilter = VISA_FILTERS.includes(requestedVisa) ? requestedVisa : 'All';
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
      <section className="relative overflow-hidden border-b border-[#dce8f8] bg-linear-to-b from-[#0b2f6b] via-[#0847BA] to-[#eaf2ff] px-[15px] pt-24 pb-10 md:px-[30px] md:pt-28 md:pb-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(254,146,3,.28),transparent_40%)]" />
        <div className="relative mx-auto w-full max-w-[1440px]">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5">
            <Link to="/" className="inline-flex items-center gap-1.5 rounded-2xl border border-white/70 bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#142a49] shadow-[0_12px_32px_-16px_rgba(8,40,96,.45)] backdrop-blur-2xl transition hover:bg-white">
              <ArrowLeft className="h-3.5 w-3.5 text-[#0847BA]" /> Back to Home
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-2xl border border-white/70 bg-white/80 px-3.5 py-2 text-xs font-medium text-[#52647b] shadow-[0_12px_32px_-16px_rgba(8,40,96,.45)] backdrop-blur-2xl">
              <Globe2 className="h-3.5 w-3.5 text-[#FE9203]" /> {filtered.length} destinations
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#FE9203] uppercase backdrop-blur-md">
            <ShieldCheck className="h-3.5 w-3.5" /> Explore Destinations
          </span>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Explore all {countries.length} destinations
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-blue-100">
            Browse all {countries.length} sovereign countries. Countries covered by active verified Visa Consultants are open to select; others stay locked until agents onboard.
          </p>

          {/* Availability Toggle */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => setAvailFilter('all')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                availFilter === 'all' ? 'bg-white text-[#0847BA]' : 'bg-white/15 text-blue-100 ring-1 ring-white/20 hover:bg-white/25'
              }`}
            >
              All {countries.length} Countries
            </button>
            <button
              onClick={() => setAvailFilter('open')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                availFilter === 'open' ? 'bg-emerald-500 text-white' : 'bg-white/15 text-emerald-200 ring-1 ring-white/20 hover:bg-white/25'
              }`}
            >
              <Unlock className="h-3.5 w-3.5" /> Open With Agents ({countries.filter((c) => c.hasActiveAgents).length})
            </button>
          </div>

          <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex w-full max-w-md items-center gap-2 rounded-xl border border-white/25 bg-white/15 px-3.5 py-2.5 backdrop-blur-md focus-within:border-white/50">
              <Search className="h-4 w-4 text-[#FE9203]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search country or city (e.g. Canada, London, Germany)..."
                className="w-full bg-transparent text-xs text-white outline-none placeholder:text-blue-200"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {REGIONS.map((r) => (
                <button
                  key={r}
                  onClick={() => setRegion(r)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                    region === r
                      ? 'bg-white text-[#0847BA] shadow-sm'
                      : 'bg-white/10 text-blue-100 ring-1 ring-white/15 hover:bg-white/20'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-blue-200">Visa Category:</span>
            {VISA_FILTERS.map((v) => (
              <button
                key={v}
                aria-pressed={visaFilter === v}
                onClick={() => setSearchParams(v === 'All' ? {} : { visa: v })}
                className={`rounded-xl px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                  visaFilter === v
                    ? 'bg-[#FE9203] text-white'
                    : 'bg-white/10 text-blue-100 ring-1 ring-white/15 hover:bg-white/20'
                }`}
              >
                {v === 'All' ? 'All' : (VISA_TYPE_LABELS[v] || v)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Destinations Grid */}
      <section className="mx-auto w-full max-w-[1440px] px-[15px] pt-8 md:px-[30px]">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleList.map((c) => (
            <DestinationCard key={c.id} country={c} heading="h2" />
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

