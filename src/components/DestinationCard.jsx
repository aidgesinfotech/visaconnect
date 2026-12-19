import { ArrowUpRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import CountryFlag from './CountryFlag';

export default function DestinationCard({ country, heading: Heading = 'h3' }) {
  const { id, name, image, city, region, hasActiveAgents, activeAgentCount } = country;
  return (
    <Link to={`/customer/country/${id}`} className="destination-card group flex min-w-0 flex-col rounded-[15px] border border-[#e1e9f4] bg-white p-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0847BA]">
      <div className="relative h-44 overflow-hidden rounded-[12px] bg-[#eaf1fa] sm:h-48">
        <img src={image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
        <div className="absolute inset-0 bg-linear-to-t from-[#0a1730]/75 via-transparent to-transparent" />
        <span className={`absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-[11px] font-semibold shadow-sm ${hasActiveAgents ? 'bg-white text-emerald-800' : 'bg-white/95 text-[#52647b]'}`}>
          <span aria-hidden="true" className={`size-1.5 rounded-full ${hasActiveAgents ? 'bg-emerald-600' : 'bg-slate-400'}`} />
          {hasActiveAgents ? `${activeAgentCount} active ${activeAgentCount === 1 ? 'agent' : 'agents'}` : 'No active agents'}
        </span>
        <p className="absolute inset-x-3 bottom-3 flex items-center gap-1.5 text-xs font-semibold text-white">
          <MapPin aria-hidden="true" className="size-3.5 shrink-0" /> {[city, region].filter(Boolean).join(' · ')}
        </p>
      </div>
      <div className="flex flex-1 flex-col px-2.5 pt-3.5 pb-2">
        <div className="flex items-center justify-between gap-2">
          <Heading className="flex min-w-0 items-center gap-2 text-base sm:text-xl leading-tight font-semibold tracking-tight text-[#142a49]">
            <span aria-hidden="true" className="inline-flex shrink-0"><CountryFlag country={country} size="md" /></span>
            <span className="min-w-0 break-words">{name}</span>
          </Heading>
          <span className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-[12px] bg-[#0847BA] px-2.5 text-xs font-semibold text-white shadow-[inset_0_1px_1px_rgba(255,255,255,.24)] transition-colors group-hover:bg-[#06358e]">
            Explore <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
