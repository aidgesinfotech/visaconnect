export function PortalIntro({ eyebrow, title, description, action, statLabel, statValue, statDetail, icon: Icon }) {
  return (
    <div className={`mb-2.5 grid gap-2 ${statLabel ? 'md:grid-cols-[minmax(0,2fr)_minmax(160px,0.9fr)]' : ''}`}>
      <section className="rounded-xl border border-[#e3ebf7] bg-linear-to-br from-white to-[#f4f8fd] p-3 sm:p-3.5">
        {eyebrow ? (
          <p className="text-[10px] font-semibold tracking-[0.12em] text-[#0847BA] uppercase">{eyebrow}</p>
        ) : null}
        <h2 className="mt-1 text-lg leading-tight font-semibold tracking-tight text-[#142a49] sm:text-xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#52647b] sm:text-sm">{description}</p>
        ) : null}
        {action ? <div className="mt-2">{action}</div> : null}
      </section>
      {statLabel ? (
        <section className="rounded-xl border border-[#d7e5fa] bg-[#ebf3ff] p-3 sm:p-3.5">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-[#27486f]">
            {Icon ? (
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white text-[#0847BA]">
                <Icon aria-hidden="true" className="size-3.5" />
              </span>
            ) : null}
            <span className="truncate">{statLabel}</span>
          </div>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#142a49] tabular-nums sm:text-3xl">
            {statValue}
          </p>
          {statDetail ? <p className="mt-1 text-[11px] leading-relaxed text-[#52647b]">{statDetail}</p> : null}
        </section>
      ) : null}
    </div>
  );
}

export function PortalMetrics({ items }) {
  return (
    <dl className="mb-2.5 grid grid-cols-2 overflow-hidden rounded-xl border border-[#e3ebf7] bg-[#e3ebf7] [gap:1px] xl:grid-cols-4">
      {items.map(({ label, value, detail, icon: Icon }) => (
        <div key={label} className="flex min-w-0 flex-col bg-white p-2.5 sm:p-3">
          <dt className="flex items-center gap-1.5 text-[10px] font-semibold text-[#455b78] sm:text-[11px]">
            {Icon ? (
              <span className="grid size-6 shrink-0 place-items-center rounded-md bg-[#edf4ff] text-[#0847BA]">
                <Icon aria-hidden="true" className="size-3.5" />
              </span>
            ) : null}
            <span className="truncate">{label}</span>
          </dt>
          <dd className="mt-1 break-words text-base leading-tight font-semibold tabular-nums text-[#142a49] sm:text-lg">
            {value}
          </dd>
          {detail ? <dd className="mt-0.5 text-[10px] leading-relaxed text-[#52647b] sm:text-[11px]">{detail}</dd> : null}
        </div>
      ))}
    </dl>
  );
}
