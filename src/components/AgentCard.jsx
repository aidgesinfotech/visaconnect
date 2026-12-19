import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, MapPin, MessageCircle, Star, Users } from 'lucide-react';
import { isFreeCustomerAgent } from '../utils/agentAccess';

function accessBadge(agent) {
  if (agent.agentType === 'visa_verifier') {
    return { label: `₹${agent.verificationFeeInr || 499}/review`, className: 'bg-[#edf4ff] text-[#0847BA]' };
  }
  if (isFreeCustomerAgent(agent)) {
    return { label: 'Free', className: 'bg-emerald-50 text-emerald-700' };
  }
  return { label: 'Pass', className: 'bg-[#fff7ed] text-[#9a5b00]' };
}

/**
 * Premium agent row — full cards for directories, sleek compact rows for sidebars.
 */
export default function AgentCard({
  agent,
  onOpen,
  onChat,
  profileHref,
  chatLabel,
  compact = false,
}) {
  const href = profileHref || `/specialists/${agent.id}`;
  const badge = accessBadge(agent);
  const isVerifier = agent.agentType === 'visa_verifier';
  const logo = agent.brandLogo || agent.avatar;
  const city = (agent.officeAddress || '').split(',')[0]?.trim() || '';
  const services = (agent.servicesOffered || []).slice(0, 3);

  const open = () => {
    if (onOpen) onOpen(agent);
  };

  /* Compact: sidebar-friendly — avatar tile, no tall photo strip */
  if (compact) {
    return (
      <article className="group overflow-hidden rounded-2xl border border-[#e5ebf4] bg-[#fbfcfe] transition hover:border-[#0847BA]/30 hover:bg-white hover:shadow-[0_12px_28px_-20px_rgba(8,71,186,.35)]">
        <Link
          to={href}
          onClick={onOpen ? (e) => { e.preventDefault(); open(); } : undefined}
          className="flex items-center gap-3 p-3"
        >
          <div className="relative shrink-0">
            <img
              src={logo}
              alt=""
              className="size-12 rounded-xl object-cover ring-1 ring-[#e4ebf5] sm:size-[52px]"
            />
            <span className="absolute -bottom-1 -right-1 grid size-[16px] place-items-center rounded-full bg-white ring-1 ring-[#e4ebf5]">
              <BadgeCheck className="size-3 text-emerald-500" strokeWidth={2.4} />
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-[13px] font-semibold tracking-tight text-[#10243f]">
                {agent.agency || agent.name}
              </h3>
              <span className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-semibold ${badge.className}`}>
                {badge.label}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-[#64748b]">
              {[agent.name, agent.experienceYears ? `${agent.experienceYears} yrs` : null].filter(Boolean).join(' · ')}
            </p>
            <div className="mt-1.5 flex items-center gap-2.5 text-[11px]">
              <span className="inline-flex items-center gap-0.5 font-semibold text-[#c2410c]">
                <Star className="size-3 fill-[#FE9203] text-[#FE9203]" />
                {Number(agent.rating || 0).toFixed(2)}
              </span>
              {agent.clientsHelped ? (
                <span className="font-medium text-[#0847BA]">{Number(agent.clientsHelped).toLocaleString('en-IN')}+</span>
              ) : null}
            </div>
          </div>

          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#edf4ff] text-[#0847BA] transition group-hover:bg-[#0847BA] group-hover:text-white">
            <ArrowRight className="size-3.5" />
          </span>
        </Link>

        {onChat ? (
          <div className="border-t border-[#eef2f8] px-3 py-2">
            <button
              type="button"
              onClick={() => onChat(agent)}
              className="btn-brand-blue inline-flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl text-[11px] font-semibold"
            >
              <MessageCircle className="size-3.5" />
              {chatLabel || 'Chat'}
            </button>
          </div>
        ) : null}
      </article>
    );
  }

  return (
    <article className="group flex min-h-[112px] overflow-hidden rounded-[16px] border border-[#dfe8f4] bg-white shadow-[0_1px_0_rgba(15,45,88,.04),0_14px_32px_-20px_rgba(15,45,88,.3)] transition duration-200 hover:border-[#0847BA]/35 hover:shadow-[0_1px_0_rgba(8,71,186,.06),0_18px_40px_-20px_rgba(8,71,186,.34)]">
      <button
        type="button"
        onClick={open}
        className="relative w-[104px] shrink-0 cursor-pointer self-stretch overflow-hidden bg-[#0b1f3d] sm:w-[132px]"
        aria-label={`${agent.agency || agent.name} photo`}
      >
        <img
          src={logo}
          alt=""
          className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#041438]/55 via-transparent to-transparent" />
        <span className="absolute bottom-2 left-1/2 grid size-[18px] -translate-x-1/2 place-items-center rounded-full bg-white shadow-sm ring-1 ring-black/5">
          <BadgeCheck className="size-3.5 text-emerald-500" strokeWidth={2.25} />
        </span>
      </button>

      <div className="flex min-w-0 flex-1 flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:gap-4 sm:px-4 sm:py-3.5">
        <button type="button" onClick={open} className="min-w-0 flex-1 cursor-pointer text-left">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate font-display text-[15px] font-semibold tracking-tight text-[#10243f] sm:text-[17px]">
              {agent.agency || agent.name}
            </h2>
            <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${accessBadge(agent).className}`}>
              {agent.agentType === 'visa_verifier'
                ? `₹${agent.verificationFeeInr || 499}/review`
                : isFreeCustomerAgent(agent)
                  ? 'Free for customers'
                  : 'Country pass'}
            </span>
          </div>

          <p className="mt-0.5 truncate text-[12px] text-[#64748b]">
            {[agent.name, agent.experienceYears ? `${agent.experienceYears} yrs` : null].filter(Boolean).join(' · ')}
          </p>

          {agent.brandTagline ? (
            <p className="mt-1.5 line-clamp-1 text-[13px] font-medium leading-snug text-[#243955]">
              {agent.brandTagline}
            </p>
          ) : null}

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#6b7c93]">
            <span className="inline-flex items-center gap-1 font-semibold text-[#c2410c]">
              <Star className="size-3 fill-[#FE9203] text-[#FE9203]" />
              {Number(agent.rating || 0).toFixed(2)}
              {agent.reviewCount ? <span className="font-medium text-[#8a97ab]">({agent.reviewCount})</span> : null}
            </span>
            {city ? (
              <span className="inline-flex min-w-0 items-center gap-1">
                <MapPin className="size-3 shrink-0 text-[#0847BA]" />
                <span className="truncate">{city}</span>
              </span>
            ) : null}
            {agent.clientsHelped ? (
              <span className="inline-flex items-center gap-1 font-medium text-[#0847BA]">
                <Users className="size-3" />
                {Number(agent.clientsHelped).toLocaleString('en-IN')}+ helped
              </span>
            ) : null}
          </div>

          {services.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {services.map((srv) => (
                <span
                  key={srv}
                  className="rounded-md border border-[#e8eef8] bg-[#f7faff] px-2 py-0.5 text-[10px] font-medium text-[#45607f]"
                >
                  {srv}
                </span>
              ))}
            </div>
          ) : null}
        </button>

        <div className="flex shrink-0 items-stretch gap-2 sm:flex-col sm:items-end sm:justify-center sm:gap-2 sm:border-l sm:border-[#eef2f8] sm:pl-4">
          {isVerifier ? (
            <>
              <button
                type="button"
                onClick={open}
                className="btn-brand-blue inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold sm:flex-none sm:min-w-[136px]"
              >
                View profile <ArrowRight className="size-3.5" />
              </button>
              <Link
                to={`/specialists/${agent.id}#visa-verification`}
                className="inline-flex min-h-10 flex-1 items-center justify-center rounded-xl bg-[#edf4ff] px-3 text-xs font-semibold text-[#0847BA] sm:flex-none sm:w-full"
              >
                Submit review
              </Link>
            </>
          ) : onChat ? (
            <>
              <button
                type="button"
                onClick={() => onChat(agent)}
                className="btn-brand-blue inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold sm:flex-none sm:min-w-[136px]"
              >
                <MessageCircle className="size-3.5" />
                {chatLabel || 'Open chat'}
              </button>
              <button
                type="button"
                onClick={open}
                className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center rounded-xl bg-[#edf4ff] px-3 text-xs font-semibold text-[#0847BA] sm:flex-none sm:w-full"
              >
                Profile
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={open}
              className="btn-brand-blue inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl px-5 text-xs font-semibold sm:min-w-[136px]"
            >
              View profile
              <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
            </button>
          )}
        </div>
      </div>

      {!onOpen ? <Link to={href} className="sr-only">Open {agent.agency || agent.name}</Link> : null}
    </article>
  );
}
