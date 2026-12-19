import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileCheck2,
  Globe2,
  Landmark,
  Lock,
  MessageCircle,
  ScanLine,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import DestinationCard from '../components/DestinationCard';
import ServiceHero from '../components/ServiceHero';
import VerifiedSpecialists from '../components/VerifiedSpecialists';
import VisaClassifications from '../components/VisaClassifications';
import VisaReadinessEstimator from '../components/VisaReadinessEstimator';
import VisaReels from '../components/VisaReels';
import CustomerHowItWorks from '../components/CustomerHowItWorks';
import ApprovalStories from '../components/ApprovalStories';
import VisaFaq from '../components/VisaFaq';
import {
  REGULATORY_STANDARDS,
} from '../data/visaExtras';

export default function LandingPage() {
  const { countries } = useDemo();

  // Directory search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All');

  const regions = ['All', 'Europe', 'North America', 'Oceania', 'Middle East', 'Asia', 'Africa', 'South America'];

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

  return (
    <div className="bg-white">
      <ServiceHero countries={countries} />

      <VerifiedSpecialists />

      <section id="why" aria-labelledby="why-title" className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-[15px] py-12 md:px-[30px] md:py-20">
        <header className="w-full text-center">
          <p className="text-sm font-semibold text-[#0847BA]">Why VISAIGO?</p>
          <h2 id="why-title" className="mt-2 text-3xl leading-tight tracking-tight text-[#142a49] sm:text-5xl">
            Select a country. Pay once. Meet verified agents.
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#465b76] sm:text-base">
            VISAIGO is a marketplace — not a visa provider. Unlock a destination and connect with trusted, verified agents in-app.
          </p>
        </header>

        <ol className="relative mt-8 grid gap-5 before:pointer-events-none before:absolute before:top-7 before:bottom-10 before:left-7 before:border-l before:border-dashed before:border-[#a9c3ea] md:mt-10 md:grid-cols-3 md:gap-6 md:before:inset-x-[16.666%] md:before:bottom-auto md:before:border-t md:before:border-l-0">
          {[
            {
              icon: Globe2,
              title: 'Choose your country',
              description: 'Browse destinations and pick the country where you want agent support.',
            },
            {
              icon: FileCheck2,
              title: 'Pay the country pass',
              description: 'Unlock that destination with a simple platform fee — no visa package pricing on VISAIGO.',
            },
            {
              icon: MessageCircle,
              title: 'Chat with verified agents',
              description: 'See trusted agent profiles for that country and message them inside VISAIGO while your pass is active.',
            },
          ].map(({ icon: Icon, title, description }) => (
            <li key={title} className="relative grid grid-cols-[56px_minmax(0,1fr)] items-start gap-4 md:flex md:flex-col md:items-center md:gap-0 md:text-center">
              <div className="grid size-14 shrink-0 place-items-center bg-white">
                <span className="grid size-12 place-items-center rounded-[15px] border border-[#d8e6fa] bg-[#edf4ff] text-[#0847BA] shadow-[inset_0_1px_1px_#fff]">
                  <Icon aria-hidden="true" className="size-[22px]" />
                </span>
              </div>
              <div className="pt-1.5 md:pt-4">
                <h3 className="text-lg leading-tight font-semibold text-[#142a49] lg:text-xl">{title}</h3>
                <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-[#465b76] md:mx-auto">{description}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 md:mt-9">
          <Link to="/destinations" className="btn-brand-blue inline-flex min-h-11 items-center gap-2 rounded-[15px] px-4 text-sm font-semibold">
            Browse destinations <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <a href="#how-it-works" className="inline-flex min-h-11 items-center px-1 text-sm font-semibold text-[#0847BA] hover:underline">
            See how it works
          </a>
        </div>
      </section>

      {/* 6. 12-COUNTRY VISA PATHWAYS DIRECTORY */}
      <section id="destinations" aria-labelledby="popular-destinations-title" className="scroll-mt-24 bg-linear-to-b from-[#f3f7fd] via-white to-white py-11 sm:py-16 lg:py-20">
        <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0847BA]">
                <Globe2 aria-hidden="true" className="size-4" />
                Where to next?
              </span>
              <h2 id="popular-destinations-title" className="mt-2 text-3xl leading-tight tracking-[-0.035em] text-[#142a49] sm:text-5xl">
                Popular destinations
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#465b76] sm:text-base">
                Browse destinations by visa type, processing time, and specialist availability.
              </p>
            </div>

            <Link to="/destinations" className="inline-flex min-h-11 items-center gap-2 rounded-[15px] border border-[#ccdcf2] bg-white px-4 text-sm font-semibold text-[#0847BA] shadow-[inset_0_1px_1px_#fff] transition-colors hover:bg-[#eaf2ff]">
              View all {countries.length} countries <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <div role="search" aria-label="Popular visa destinations" className="mt-5 flex min-h-16 w-full min-w-0 items-center gap-3 rounded-[15px] border border-[#d3e1f4] bg-white px-3 py-2 shadow-[inset_0_1px_3px_rgba(20,59,112,0.06),0_9px_20px_-15px_rgba(8,71,186,0.35)] transition-colors focus-within:border-[#0847BA] focus-within:ring-2 focus-within:ring-[#0847BA]/15 sm:mt-7 sm:min-h-[72px] sm:px-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-[#e6efff] text-[#0847BA]">
              <Search aria-hidden="true" className="size-5" />
            </span>
            <input
              type="text"
              inputMode="search"
              aria-label="Search by country, city, or visa type"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search a country, city, or visa type"
              className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-[#142a49] outline-none placeholder:text-[#586d89] sm:text-lg"
            />
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear destination search" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-[12px] text-[#465b76] hover:bg-[#e6efff] focus-visible:outline-2 focus-visible:outline-[#0847BA]">
                <X aria-hidden="true" className="size-5" />
              </button>
            )}
          </div>

          <div role="group" aria-label="Filter destinations by region" className="mt-4 flex flex-wrap gap-2">
            {regions.map((region) => (
              <button
                key={region}
                type="button"
                aria-pressed={selectedRegion === region}
                onClick={() => setSelectedRegion(region)}
                className={`min-h-10 cursor-pointer rounded-[12px] border px-3 text-xs font-semibold transition-colors sm:px-4 ${
                  selectedRegion === region
                    ? 'border-[#0847BA] bg-[#0847BA] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.22)]'
                    : 'border-[#dfe9f8] bg-white text-[#344e70] hover:bg-[#eaf1ff]'
                }`}
              >
                {region}
              </button>
            ))}
          </div>

          <p role="status" className="mt-5 text-sm font-medium text-[#465b76]">
            {filteredCountries.length === 0
              ? 'No matching destinations. Try another search or region.'
              : `Showing ${Math.min(filteredCountries.length, 12)} of ${filteredCountries.length} destinations`}
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {filteredCountries.slice(0, 12).map((country) => (
              <DestinationCard key={country.id} country={country} />
            ))}
          </div>
        </div>
      </section>

      <VisaClassifications />

      <CustomerHowItWorks />

      <VisaReadinessEstimator countries={countries} />

      <VisaReels />

      <ApprovalStories countries={countries} />

      <VisaFaq />

      <section aria-labelledby="trust-standards-title" className="mx-auto w-full max-w-[1440px] px-[15px] pt-8 pb-5 sm:py-12 md:px-[30px]">
        <h2 id="trust-standards-title" className="mb-6 text-center text-[1.75rem] leading-tight tracking-tight text-[#142a49] sm:mb-8 sm:text-4xl">
          Regulatory &amp; Security Standards
        </h2>
        <ul className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
          {REGULATORY_STANDARDS.map((item, idx) => {
            const IconComp = [ShieldCheck, Landmark, Globe2, Lock, ScanLine][idx] || ShieldCheck;
            return (
              <li
                key={item.code}
                className="flex min-w-0 items-center gap-3.5 rounded-[15px] border border-[#dce8f7] bg-linear-to-br from-white to-[#f2f7ff] p-4 shadow-[inset_0_1px_1px_#fff,0_8px_20px_-14px_rgba(15,51,105,.4)] sm:last:col-span-2 lg:min-h-36 lg:flex-col lg:items-start lg:last:col-span-1"
              >
                <div className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#e8f1ff] text-[#0847BA] shadow-[inset_0_1px_2px_rgba(8,71,186,.12)]">
                  <IconComp aria-hidden="true" className="size-5" />
                </div>
                <div className="min-w-0">
                  <p className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs leading-tight">
                    <span className="font-bold tracking-wide text-[#0847BA]">{item.code}</span>
                    <span aria-hidden="true" className="size-1 rounded-full bg-[#8fa8c8]" />
                    <span className="text-[#52647d]">{item.region}</span>
                  </p>
                  <p className="text-[15px] font-semibold leading-snug text-[#142a49] sm:text-base">{item.label}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
