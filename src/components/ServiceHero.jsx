import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, ChevronDown, Download, FileCheck2, Globe2, GraduationCap, Plane, Scale, ShieldCheck,
} from 'lucide-react';
import CountryFlag from './CountryFlag';
import './ServiceHero.css';

const SERVICES = [
  {
    label: 'Get Visa',
    title: 'Select a country,',
    highlight: 'unlock verified agents.',
    description: 'VISAIGO connects you with trusted agents — pick a destination, pay the country pass, and chat in-app. We do not sell visas.',
    media: '/videos/hero/visa',
    mobileMedia: '/videos/hero/visa-mobile',
    icon: Globe2,
    action: 'Browse countries',
    href: '/destinations',
  },
  {
    label: 'Student Loan',
    title: 'Plan the funding',
    highlight: 'for studying abroad.',
    description: 'Speak with education loan specialists about lender options, collateral, and the paperwork you’ll need.',
    media: '/videos/hero/student',
    icon: GraduationCap,
    action: 'Find student loan agents',
    href: '/student-loan-agents',
  },
  {
    label: 'Passport',
    title: 'Get your passport',
    highlight: 'paperwork in order.',
    description: 'Connect with passport specialists for new applications, renewals, Tatkal requests, and police clearance.',
    media: '/videos/hero/passport',
    icon: ShieldCheck,
    action: 'Find passport agents',
    href: '/passport-agents',
  },
  {
    label: 'Flight Ticket',
    title: 'Find the right flight',
    highlight: 'for your journey.',
    description: 'Ask flight ticket specialists about international routes, student fares, baggage, and booking support.',
    media: '/videos/hero/flight',
    icon: Plane,
    action: 'Find flight ticket agents',
    href: '/flight-ticket-agents',
  },
  {
    label: 'Visa Verifiers', title: 'Get your application', highlight: 'reviewed by a specialist.',
    description: 'Submit a visa application for review and track the verifier’s reply in your dashboard.',
    media: '/videos/hero/visa-verifier', icon: FileCheck2, action: 'Find a visa verifier', href: '/visa-verifiers',
  },
  {
    label: 'Legal Advisors', title: 'Talk to an immigration', highlight: 'legal advisor.',
    description: 'Find legal guidance for immigration questions, visa refusals, appeals, and residency.',
    media: '/videos/hero/legal-advisor', icon: Scale, action: 'Find a legal advisor', href: '/legal-advisors',
  },
];

export default function ServiceHero({ countries }) {
  const [index, setIndex] = useState(0);
  const [selectedCountry, setSelectedCountry] = useState('canada');
  const [reduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const navigate = useNavigate();
  const service = SERVICES[index];
  const openCountries = countries.filter((country) => country.hasActiveAgents);
  const featuredCountries = openCountries.slice(0, 14);
  const countryId = openCountries.some(({ id }) => id === selectedCountry)
    ? selectedCountry
    : openCountries[0]?.id;

  function openCountry(event) {
    event.preventDefault();
    if (countryId) navigate(`/customer/country/${countryId}`);
  }

  return (
    <section
      aria-label="VISAIGO services"
      aria-roledescription="carousel"
      className="relative isolate overflow-hidden bg-white"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        {SERVICES.map(({ media, mobileMedia, label }, imageIndex) => (
          <picture key={label}>
            {mobileMedia && <source media="(max-width: 767px)" srcSet={`${mobileMedia}.webp`} />}
            <img
              src={`${media}.webp`}
              alt=""
              fetchPriority={imageIndex === 0 ? 'high' : 'low'}
              className="service-hero__photo absolute inset-0 h-full w-full object-cover object-[center_28%]"
              data-active={imageIndex === index}
              data-montage={Boolean(mobileMedia)}
            />
          </picture>
        ))}
        {!reduceMotion && (
          <video
            key={service.label}
            className="service-hero__video absolute inset-0 h-full w-full object-cover object-[center_28%]"
            data-montage={Boolean(service.mobileMedia)}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onLoadedMetadata={({ currentTarget }) => {
              if (service.mobileMedia) currentTarget.playbackRate = 0.325;
            }}
            onPlaying={(event) => { event.currentTarget.dataset.playing = 'true'; }}
          >
            {service.mobileMedia && <source media="(max-width: 767px)" src={`${service.mobileMedia}.mp4`} type="video/mp4" />}
            <source src={`${service.media}.mp4`} type="video/mp4" />
          </video>
        )}
        <div className="service-hero__wash absolute inset-0" />
      </div>

      <div className="mx-auto w-full max-w-[1440px] px-[15px] pt-[96px] sm:pt-[116px] md:px-[30px] lg:pt-[128px]">
        <div aria-live="polite" className="mx-auto max-w-4xl text-center">
          <div key={index} className="service-hero__copy">
            <p className="inline-flex items-center gap-2 rounded-[15px] border border-blue-200 bg-white/80 px-3 py-2 text-xs font-semibold text-[#0847BA]">
              <service.icon aria-hidden="true" className="size-4" />
              {service.label}
            </p>
            <h1 className="mt-5 text-[clamp(2.125rem,6.3vw,5rem)] leading-[1.03] tracking-[-0.055em] text-[#091830]">
              {service.title}
              <span className="block text-[#0847BA]">{service.highlight}</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#384b68] sm:text-lg">
              {service.description}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <Link to={service.href} className="btn-brand-blue inline-flex min-h-11 items-center justify-center gap-2 rounded-[15px] px-5 py-2.5 text-sm font-semibold">
              {service.action} <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link to="/how-to-download" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[15px] border border-[#b9d4fe] bg-[#eaf3ff] px-5 py-2.5 text-sm font-semibold text-[#0847BA] shadow-[inset_0_1px_2px_#ffffff,0_5px_12px_-8px_#0847BA] transition hover:bg-[#dbeaff]">
              <Download aria-hidden="true" className="size-4" /> Download app
            </Link>
          </div>
        </div>

        <div className="hero-panel mx-auto mt-7 max-w-[1080px] rounded-[15px] p-2.5 sm:mt-9 sm:p-3.5">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6" aria-label="Choose an agent category" role="group">
            {SERVICES.map(({ label, icon: Icon }, serviceIndex) => (
              <button
                key={label}
                type="button"
                aria-pressed={index === serviceIndex}
                onClick={() => setIndex(serviceIndex)}
                className="hero-panel__button hero-panel__category flex min-h-11 min-w-0 cursor-pointer items-center gap-1.5 rounded-[15px] px-2 py-1.5 text-left text-[11px] font-semibold leading-snug sm:gap-2 sm:text-xs xl:px-2.5"
              >
                <span className="hero-panel__icon grid size-6 shrink-0 place-items-center rounded-[8px]">
                  <Icon aria-hidden="true" className="size-3.5" />
                </span>
                <span className="min-w-0 text-balance">{label}</span>
              </button>
            ))}
          </div>

          {openCountries.length > 0 && (
              <form onSubmit={openCountry} className="mt-2.5 flex w-full min-w-0 gap-2 border-t border-slate-200/80 pt-2.5">
                <div className="relative min-w-0 flex-1">
                  <Globe2 aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#425b82]" />
                  <select
                    aria-label="Country with active visa agents"
                    value={countryId}
                    onChange={(event) => setSelectedCountry(event.target.value)}
                    className="hero-panel__select min-h-11 w-full cursor-pointer appearance-none rounded-[15px] pr-7 pl-9 text-sm font-medium"
                  >
                    {openCountries.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                  </select>
                  <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-[#425b82]" />
                </div>
                <button type="submit" className="hero-panel__button hero-panel__primary inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[15px] px-3 text-xs font-semibold sm:px-4 sm:text-sm">
                  Check country
                  <ArrowRight aria-hidden="true" className="hidden size-4 sm:block" />
                </button>
              </form>
          )}
        </div>
      </div>

      {featuredCountries.length > 0 && <CountryMarquee countries={featuredCountries} />}
    </section>
  );
}

function CountryMarquee({ countries }) {
  const viewport = useRef(null);
  const firstBatch = useRef(null);
  const [layout, setLayout] = useState({ copies: 1, seconds: 38 });

  useLayoutEffect(() => {
    const node = viewport.current;
    const batch = firstBatch.current;
    function measure() {
      const width = batch.getBoundingClientRect().width;
      if (!width) return;
      const copies = Math.max(1, Math.ceil(node.clientWidth / width));
      const seconds = copies * width / 24;
      setLayout((current) => current.copies === copies && current.seconds === seconds ? current : { copies, seconds });
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    observer.observe(batch);
    return () => observer.disconnect();
  }, []);

  return (
    <nav ref={viewport} aria-label="Countries with active visa consultants" className="lp-marquee mt-5 mb-3 w-full pt-3 sm:mt-7 sm:mb-5 sm:pt-4">
      <div className="lp-marquee__track" style={{ animationDuration: `${layout.seconds}s` }}>
        {[false, true].map((duplicate) => (
          <div key={String(duplicate)} aria-hidden={duplicate || undefined} className="lp-marquee__group flex shrink-0 items-center py-3">
            {Array.from({ length: layout.copies }, (_, index) => {
              const hidden = duplicate || index > 0;
              return (
                <div key={index} ref={!hidden ? firstBatch : undefined} aria-hidden={hidden || undefined} className="lp-marquee__batch flex shrink-0 items-center">
                  {countries.map((country) => (
                    <Link key={country.id} to={`/customer/country/${country.id}`} tabIndex={hidden ? -1 : undefined}
                      className="lp-marquee__country inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap py-1 text-lg font-semibold tracking-tight text-[#183254] transition-colors hover:text-[#0847BA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0847BA] sm:gap-3 sm:text-[1.65rem]">
                      <span aria-hidden="true" className="service-hero__country-flag inline-flex"><CountryFlag country={country} size="lg" /></span>
                      {country.name}
                    </Link>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </nav>
  );
}
