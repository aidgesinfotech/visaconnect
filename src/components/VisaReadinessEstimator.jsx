import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Bot,
  ArrowLeftRight,
  Briefcase,
  Building2,
  Check,
  ChevronDown,
  Clock,
  FileCheck2,
  Globe2,
  GraduationCap,
  House,
  Plane,
  Search,
  Sparkles,
} from 'lucide-react';
import CountryFlag from './CountryFlag';

const purposes = {
  Tourist: { label: 'Visitor', icon: Plane, document: 'Trip itinerary or invitation, if applicable' },
  Business: { label: 'Business', icon: Building2, document: 'Invitation letter, event pass, or employer NOC' },
  Transit: { label: 'Transit', icon: ArrowLeftRight, document: 'Onward ticket and final-destination visa, if required' },
  Student: { label: 'Student', icon: GraduationCap, document: 'School or university admission letter' },
  Work: { label: 'Work', icon: Briefcase, document: 'Job offer or employment contract' },
  Residency: { label: 'Residency', icon: House, document: 'Records supporting your residency route' },
};

function DestinationPicker({ countries, country, onSelect }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const picker = useRef(null);
  const trigger = useRef(null);
  const search = useRef(null);
  const list = useRef(null);
  const term = query.trim().toLowerCase();
  const matches = countries.filter(({ name, region, iso2 }) =>
    [name, region, iso2].some((value) => value?.toLowerCase().includes(term)),
  );

  useEffect(() => {
    if (!open) return;
    search.current?.focus();
    function dismiss(event) {
      if (!picker.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  function choose(id) {
    onSelect(id);
    setOpen(false);
    trigger.current?.focus();
  }

  function handleKey(event) {
    if (event.key === 'Escape' && open) {
      event.stopPropagation();
      setOpen(false);
      trigger.current?.focus();
    }
    if ((event.key !== 'ArrowDown' && event.key !== 'ArrowUp') || !open) return;
    const options = [...(list.current?.querySelectorAll('button') || [])];
    if (!options.length) return;
    event.preventDefault();
    const index = options.indexOf(event.target);
    if (index < 0) {
      options[event.key === 'ArrowDown' ? 0 : options.length - 1].focus();
      return;
    }
    options[(index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length].focus();
  }

  return (
    <div
      ref={picker}
      className="relative"
      onKeyDown={handleKey}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <span id="readiness-destination-label" className="block text-[11px] font-semibold tracking-[0.14em] text-[#6b84a3] uppercase">
        Destination
      </span>
      <button
        ref={trigger}
        type="button"
        aria-labelledby="readiness-destination-label readiness-destination-value"
        aria-expanded={open}
        aria-controls="readiness-country-picker"
        onClick={() => {
          setQuery('');
          setOpen((current) => !current);
        }}
        className="mt-2 flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl border border-[#d4e3f6] bg-[#f7faff] px-3.5 text-left transition hover:border-[#0847BA]/35 hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0847BA]"
      >
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-white shadow-[0_8px_18px_-12px_rgba(8,71,186,.45)] ring-1 ring-[#e3edf9]">
          {country ? <CountryFlag country={country} size="sm" /> : <Globe2 className="size-4 text-[#0847BA]" />}
        </span>
        <span className="min-w-0 flex-1">
          <span id="readiness-destination-value" className="block truncate text-sm font-semibold text-[#142a49]">
            {country?.name || 'Choose a country'}
          </span>
          {country?.region && <span className="mt-0.5 block truncate text-xs text-[#6b84a3]">{country.region}</span>}
        </span>
        <ChevronDown aria-hidden="true" className={`size-4 shrink-0 text-[#6b84a3] transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div
          id="readiness-country-picker"
          className="relative z-20 mt-2 overflow-hidden rounded-2xl border border-[#d4e3f6] bg-white shadow-[0_22px_48px_-24px_rgba(14,43,84,.45)] sm:absolute sm:inset-x-0 sm:top-full sm:mt-2"
        >
          <div className="relative m-2.5">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#0847BA]" />
            <input
              ref={search}
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                if (list.current) list.current.scrollTop = 0;
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && matches.length) {
                  event.preventDefault();
                  choose(matches[0].id);
                }
              }}
              aria-label="Search countries"
              placeholder="Search country or region"
              className="min-h-11 w-full rounded-xl border border-[#e1ebf8] bg-[#f5f8fe] pr-3 pl-10 text-base text-[#142a49] focus-visible:outline-2 focus-visible:outline-[#0847BA]"
            />
          </div>
          <ul ref={list} aria-label="Matching countries" className="max-h-[min(14rem,30dvh)] overflow-y-auto overscroll-contain px-2.5 pb-2.5">
            {matches.map((option) => (
              <li key={option.id}>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-pressed={country?.id === option.id}
                  onClick={() => choose(option.id)}
                  className="flex min-h-12 w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-sm text-[#19365c] transition hover:bg-[#edf4ff] focus-visible:bg-[#edf4ff] focus-visible:outline-none aria-pressed:bg-[#e8f1ff] sm:min-h-11"
                >
                  <span aria-hidden="true"><CountryFlag country={option} size="sm" /></span>
                  <span className="min-w-0 flex-1 font-medium">{option.name}</span>
                  {country?.id === option.id && <Check aria-hidden="true" className="size-4 shrink-0 text-[#0847BA]" />}
                </button>
              </li>
            ))}
            {!matches.length && <li className="px-2 py-3 text-sm text-[#465b76]">No matching countries.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

function ScoreRing({ score }) {
  const accent = score === 100 ? '#FE9203' : '#6eb6ff';
  const track = 'rgba(255,255,255,.14)';
  return (
    <div
      aria-hidden="true"
      className="readiness-ring relative grid size-[7.25rem] shrink-0 place-items-center rounded-full sm:size-32"
      style={{ background: `conic-gradient(${accent} ${score}%, ${track} ${score}%)` }}
    >
      <span className="grid size-[calc(100%-14px)] place-items-center rounded-full bg-[#0c2d5c] shadow-[inset_0_1px_0_rgba(255,255,255,.12)]">
        <span className="text-center">
          <span className="block text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">{score}%</span>
          <span className="mt-0.5 block text-[10px] font-semibold tracking-[0.16em] text-blue-200 uppercase">Ready</span>
        </span>
      </span>
    </div>
  );
}

export default function VisaReadinessEstimator({ countries }) {
  const [destination, setDestination] = useState('canada');
  const [purpose, setPurpose] = useState('Tourist');
  const [passport, setPassport] = useState(false);
  const [funding, setFunding] = useState(false);
  const [purposeDocuments, setPurposeDocuments] = useState({});
  const country = countries.find(({ id }) => id === destination) || countries[0];
  const selectedPurpose = purposes[purpose];
  const documents = [
    { label: 'Passport ready for travel', checked: passport, update: setPassport },
    { label: 'Proof of funds or sponsorship', checked: funding, update: setFunding },
    {
      label: selectedPurpose.document,
      checked: Boolean(purposeDocuments[purpose]),
      update: (checked) => setPurposeDocuments((current) => ({ ...current, [purpose]: checked })),
    },
  ];
  const completed = documents.filter(({ checked }) => checked).length;
  const score = Math.round((completed / documents.length) * 100);
  const nextDocument = documents.find(({ checked }) => !checked);
  const PurposeIcon = selectedPurpose.icon;

  return (
    <section
      id="estimator"
      aria-labelledby="readiness-title"
      className="relative scroll-mt-24 overflow-hidden border-y border-[#d9e6f6] bg-[linear-gradient(180deg,#f4f8fd_0%,#eaf2fb_48%,#f7faff_100%)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(8,71,186,.10),transparent_42%),radial-gradient(ellipse_at_bottom_right,rgba(254,146,3,.12),transparent_38%)]"
      />
      <div className="relative mx-auto w-full max-w-[1440px] px-[15px] py-12 md:px-[30px] md:py-20">
        <header className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-[#d4e3f6] bg-white/80 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-[#0847BA] uppercase shadow-[0_8px_20px_-16px_rgba(8,71,186,.5)] backdrop-blur-md">
            <Sparkles aria-hidden="true" className="size-3.5 text-[#FE9203]" /> Quick check
          </p>
          <h2 id="readiness-title" className="mt-4 text-3xl leading-[1.05] tracking-tight text-[#142a49] sm:text-5xl">
            Visa readiness <span className="text-[#0847BA]">estimator</span>
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#52647b] sm:text-base">
            Pick a destination and purpose, tick what you already have, and see how ready your file looks before you talk to a specialist.
          </p>
        </header>

        <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,.95fr)] lg:gap-5">
          {/* Inputs */}
          <div className="min-w-0 rounded-[28px] border border-white/80 bg-white/90 p-4 shadow-[0_24px_60px_-36px_rgba(16,45,88,.55)] backdrop-blur-xl sm:p-6 lg:p-8">
            <DestinationPicker countries={countries} country={country} onSelect={setDestination} />

            <fieldset className="mt-6 min-w-0">
              <legend className="text-[11px] font-semibold tracking-[0.14em] text-[#6b84a3] uppercase">Visa purpose</legend>
              <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {Object.entries(purposes).map(([id, { label, icon: Icon }]) => (
                  <label key={id} className="cursor-pointer">
                    <input
                      className="peer sr-only"
                      type="radio"
                      name="readiness-purpose"
                      value={id}
                      checked={purpose === id}
                      onChange={() => setPurpose(id)}
                    />
                    <span
                      className={`flex min-h-[3.25rem] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border px-2 text-center text-xs font-semibold transition duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-[#0847BA] peer-focus-visible:ring-offset-2 sm:min-h-16 sm:text-sm ${
                        purpose === id
                          ? 'border-[#0847BA] bg-[#0847BA] text-white shadow-[0_14px_28px_-16px_rgba(8,71,186,.7)]'
                          : 'border-[#e1ebf8] bg-[#f7faff] text-[#315078] hover:border-[#0847BA]/35 hover:bg-white'
                      }`}
                    >
                      <Icon aria-hidden="true" className="size-4 shrink-0" />
                      {label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-7 min-w-0">
              <legend className="mb-2.5 flex w-full items-center justify-between gap-3 text-[11px] font-semibold tracking-[0.14em] text-[#6b84a3] uppercase">
                <span>Documents ready</span>
                <span className="rounded-full bg-[#edf4ff] px-2.5 py-1 text-[10px] tracking-normal text-[#0847BA] normal-case">
                  {completed}/{documents.length}
                </span>
              </legend>
              <div className="grid gap-2.5">
                {documents.map(({ label, checked, update }) => (
                  <label
                    key={label}
                    className={`group flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-3 text-sm leading-snug transition duration-200 has-focus-visible:ring-2 has-focus-visible:ring-[#0847BA] ${
                      checked
                        ? 'border-[#0847BA]/25 bg-[#edf4ff] text-[#0847BA]'
                        : 'border-[#e4ecf7] bg-[#fbfcff] text-[#344e70] hover:border-[#0847BA]/25 hover:bg-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => update(event.target.checked)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`grid size-6 shrink-0 place-items-center rounded-lg border transition ${
                        checked
                          ? 'border-[#0847BA] bg-[#0847BA] text-white shadow-[0_8px_16px_-10px_rgba(8,71,186,.8)]'
                          : 'border-[#c9d8ec] bg-white text-transparent group-hover:border-[#0847BA]/45'
                      }`}
                    >
                      <Check className="size-3.5 stroke-[3]" />
                    </span>
                    <span className="min-w-0 flex-1 font-medium">{label}</span>
                    {checked && <FileCheck2 aria-hidden="true" className="size-4 shrink-0 text-[#0847BA]/70" />}
                  </label>
                ))}
              </div>

              <div aria-hidden="true" className="mt-5 lg:hidden">
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#0847BA]">
                  <span>Progress</span>
                  <span className="tabular-nums">{score}%</span>
                </div>
                <progress className="readiness-progress h-2 w-full overflow-hidden rounded-full" value={completed} max={documents.length} />
              </div>
            </fieldset>
          </div>

          {/* Result panel */}
          <aside className="relative min-w-0 overflow-hidden rounded-[28px] bg-[linear-gradient(160deg,#0b2f6b_0%,#0847BA_48%,#0a3a8a_100%)] p-5 text-white shadow-[0_28px_64px_-30px_rgba(8,40,96,.75)] sm:p-6 lg:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-[radial-gradient(circle,rgba(254,146,3,.35),transparent_68%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-12 size-56 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,.12),transparent_70%)]"
            />

            <div role="status" className="relative flex items-center gap-4 sm:gap-5">
              <ScoreRing score={score} />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#FE9203] uppercase">Document readiness</p>
                <h3 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
                  {score === 100 ? 'Checklist complete' : score >= 67 ? 'Looking strong' : score >= 34 ? 'Getting there' : 'Just starting'}
                </h3>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-blue-100">
                  {completed === documents.length && <Check aria-hidden="true" className="size-4 shrink-0 text-[#FE9203]" />}
                  {completed} of {documents.length} items ready
                </p>
              </div>
            </div>

            <div className="relative mt-5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 backdrop-blur-md">
              {nextDocument ? (
                <>
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-blue-100 uppercase">Next to prepare</p>
                  <p className="mt-1 text-sm font-semibold leading-snug text-white">{nextDocument.label}</p>
                </>
              ) : (
                <>
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-[#FE9203] uppercase">Ready for next step</p>
                  <p className="mt-1 text-sm font-semibold leading-snug text-white">
                    Review the full country checklist, then unlock a verified specialist.
                  </p>
                </>
              )}
            </div>

            <dl className="relative mt-5 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3 rounded-xl bg-white/8 px-3.5 py-2.5">
                <dt className="text-blue-150/90 text-blue-100">Destination</dt>
                <dd className="inline-flex max-w-[60%] items-center gap-2 truncate font-semibold">
                  {country && (
                    <span aria-hidden="true">
                      <CountryFlag country={country} size="xs" />
                    </span>
                  )}
                  <span className="truncate">{country?.name || 'Choose a country'}</span>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl bg-white/8 px-3.5 py-2.5">
                <dt className="text-blue-100">Visa purpose</dt>
                <dd className="inline-flex items-center gap-1.5 font-semibold">
                  <PurposeIcon aria-hidden="true" className="size-3.5 text-[#FE9203]" />
                  {selectedPurpose.label}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl bg-white/8 px-3.5 py-2.5">
                <dt className="inline-flex items-center gap-1.5 text-blue-100">
                  <Clock aria-hidden="true" className="size-3.5" /> Est. processing
                </dt>
                <dd className="font-semibold">{country?.avgProcessing || '—'}</dd>
              </div>
            </dl>

            <p className="relative mt-4 text-xs leading-relaxed text-blue-100/85">
              This measures checklist completion only. Final visa decisions depend on destination requirements and your full file.
            </p>

            <div className="relative mt-5 grid gap-2.5 sm:grid-cols-2">
              {country && (
                <Link
                  to={`/customer/country/${country.id}`}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white px-3.5 text-sm font-semibold text-[#0847BA] transition hover:bg-[#edf4ff]"
                >
                  View checklist <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
              )}
              <Link
                to="/assistant"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/5 px-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/12"
              >
                <Bot aria-hidden="true" className="size-4 text-[#FE9203]" /> Ask assistant
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
