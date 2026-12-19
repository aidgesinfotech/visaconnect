import { useRef, useState } from 'react';
import { ChevronRight, Globe2, Lock, Search, Users, X } from 'lucide-react';
import { flushSync } from 'react-dom';
import CountryFlag from './CountryFlag';

export default function AdminCountries({ countries, agents }) {
  const dialog = useRef(null);
  const [selectedId, setSelectedId] = useState(null);
  const selected = countries.find(({ id }) => id === selectedId);
  const visaAgents = selected
    ? agents.filter((agent) => agent.agentType === 'visa' && agent.countries?.includes(selected.id))
    : [];
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const open = countries.filter(({ hasActiveAgents }) => hasActiveAgents).length;
  const filters = [
    { id: 'all', label: 'All countries', count: countries.length },
    { id: 'open', label: 'Open', count: open },
    { id: 'locked', label: 'Locked', count: countries.length - open },
  ];
  const term = query.trim().toLowerCase();
  const matches = countries.filter((country) =>
    (status === 'all' || country.hasActiveAgents === (status === 'open')) &&
    [country.name, country.region, country.iso2].some((value) => value?.toLowerCase().includes(term)),
  );

  return (
    <section aria-label="Country availability" className="space-y-2.5">
      <div className="rounded-xl border border-[#e3ebf7] bg-linear-to-br from-white to-[#eef5ff] p-3 sm:p-4">
        <div className="flex items-start gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#e2eeff] text-[#0847BA]"><Globe2 aria-hidden="true" className="size-4" /></span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold tracking-tight text-[#142a49] sm:text-base">Destination coverage</h2>
            <p className="mt-0.5 text-xs text-[#52647b] sm:text-sm">Opens when a visa consultant has an active membership.</p>
          </div>
        </div>
        <div role="group" aria-label="Filter by availability" className="mt-3 grid grid-cols-3 gap-1.5">
          {filters.map(({ id, label, count }) => (
            <button type="button" key={id} aria-pressed={status === id} onClick={() => setStatus(id)} className="min-w-0 cursor-pointer rounded-lg border border-[#dce7f6] bg-white px-2 py-2 text-left text-[10px] font-semibold text-[#465b76] hover:border-[#a9c6ee] aria-pressed:border-[#97b9e9] aria-pressed:bg-[#e7f0ff] aria-pressed:text-[#0847BA] sm:px-3 sm:text-xs">
              <span className="block text-lg font-semibold tabular-nums sm:text-xl">{count}</span>{label}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-xl border border-[#e3ebf7] bg-white p-2.5 sm:p-3">
        <label className="flex min-h-10 items-center gap-2 rounded-lg border border-[#d7e5f8] bg-[#f6f9fe] px-2.5 focus-within:border-[#0847BA]">
          <Search aria-hidden="true" className="size-3.5 shrink-0 text-[#0847BA]" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search countries by name, region, or code" placeholder="Search country, region, or code" className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#142a49] outline-none" />
        </label>
        <p role="status" className="mt-2 text-[11px] text-[#52647b]">{matches.length ? `Showing ${matches.length} of ${countries.length}` : 'No matching countries.'}</p>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {matches.map((country) => (
            <li key={country.id} className="min-w-0">
              <button type="button" aria-haspopup="dialog" onClick={() => {
                flushSync(() => setSelectedId(country.id));
                dialog.current?.showModal();
              }} className="group flex h-full w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-lg border border-[#e0e9f7] bg-white p-2 text-left hover:border-[#a9c6ee] hover:bg-[#f8fbff] focus-visible:outline-2 focus-visible:outline-[#0847BA]">
                <img src={country.image} alt="" loading="lazy" className="h-12 w-14 shrink-0 rounded-md bg-[#eaf1fc] object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[#142a49]"><span className="flex shrink-0" aria-hidden="true"><CountryFlag country={country} size="xs" /></span><span className="truncate">{country.name}</span></span>
                  <span className="mt-0.5 block truncate text-[11px] text-[#52647b]">{country.region}</span>
                  <span className={`mt-1 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${country.hasActiveAgents ? 'bg-emerald-50 text-emerald-800' : 'bg-[#eff3f8] text-[#52647b]'}`}>
                    {country.hasActiveAgents ? <><Users aria-hidden="true" className="size-3" /> {country.activeAgentCount}</> : <><Lock aria-hidden="true" className="size-3" /> Locked</>}
                  </span>
                </span>
                <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-[#527399] group-hover:text-[#0847BA]" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="admin-country-title"
        onClose={() => setSelectedId(null)}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close(); }}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-[620px] overflow-y-auto rounded-[22px] border border-[#dce7f6] bg-white p-0 text-[#142a49] shadow-2xl backdrop:bg-[#102647]/55"
      >
        <div>
          <header className="relative isolate flex min-h-36 items-end overflow-hidden bg-[#112c51] p-5 text-white sm:min-h-44 sm:p-6">
            {selected?.image && <img src={selected.image} alt="" className="absolute inset-0 -z-20 size-full object-cover opacity-65" />}
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-[#0c2444] via-[#0c2444]/65 to-[#0c2444]/20" />
            <button type="button" autoFocus aria-label="Close country details" onClick={() => dialog.current.close()} className="absolute right-3 top-3 grid size-10 cursor-pointer place-items-center rounded-full bg-white text-[#142a49] hover:bg-[#e7f0ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              <X aria-hidden="true" className="size-5" />
            </button>
            <div>
              <h2 id="admin-country-title" className="flex items-center gap-2.5 pr-10 text-2xl font-semibold sm:text-3xl">
                {selected && <span aria-hidden="true"><CountryFlag country={selected} size="sm" /></span>}{selected?.name}
              </h2>
              <p className="mt-1 text-sm text-white/85">{[selected?.region, selected?.iso2].filter(Boolean).join(' ? ')}</p>
            </div>
          </header>
          {selected && (
            <div className="space-y-5 p-4 sm:p-6">
              <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <div className="rounded-xl bg-[#edf4ff] p-3">
                  <dt className="text-xs font-medium text-[#52647b]">Total visa agents</dt>
                  <dd className="mt-1 text-xl font-semibold tabular-nums text-[#0847BA]">{visaAgents.length}</dd>
                </div>
                <div className="rounded-xl bg-[#edf4ff] p-3">
                  <dt className="text-xs font-medium text-[#52647b]">Active visa agents</dt>
                  <dd className="mt-1 text-xl font-semibold tabular-nums text-[#0847BA]">{selected.activeAgentCount ?? 0}</dd>
                </div>
                <div className="col-span-2 rounded-xl bg-[#f3f6fb] p-3 sm:col-span-1">
                  <dt className="text-xs font-medium text-[#52647b]">Customer access</dt>
                  <dd className={`mt-1 text-xl font-semibold ${selected.hasActiveAgents ? 'text-emerald-800' : 'text-[#465b76]'}`}>{selected.hasActiveAgents ? 'Open' : 'Locked'}</dd>
                </div>
              </dl>
              {(selected.summary || selected.tagline) && <p className="text-sm leading-relaxed text-[#465b76]">{selected.summary || selected.tagline}</p>}
              <dl className="flex flex-wrap gap-x-8 gap-y-3 border-t border-[#e0e9f7] pt-4 text-sm">
                {selected.city && <div><dt className="text-[#52647b]">Featured city</dt><dd className="mt-1 font-semibold">{selected.city}</dd></div>}
                {selected.avgProcessing && <div><dt className="text-[#52647b]">Estimated processing</dt><dd className="mt-1 font-semibold">{selected.avgProcessing}</dd></div>}
              </dl>
              {selected.visaCategories?.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold">Visa categories</h3>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {selected.visaCategories.map((category) => <li key={category} className="rounded-full bg-[#edf4ff] px-3 py-1 text-xs font-medium text-[#0847BA]">{category}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </dialog>
    </section>
  );
}
