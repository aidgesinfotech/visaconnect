export default function PortalBarChart({ title, description, rows, emptyText = 'No activity yet.' }) {
  const scale = Math.max(0, ...rows.map(({ value, total }) => total ?? value));
  return (
    <section className="min-w-0 rounded-xl border border-[#e3ebf7] bg-white p-3.5 shadow-sm sm:p-4">
      <h2 className="text-sm font-semibold text-[#142a49] sm:text-base">{title}</h2>
      {description && <p className="mt-0.5 text-xs text-[#52647b] sm:text-sm">{description}</p>}
      {scale > 0 ? (
        <ul className="mt-3 space-y-2.5">
          {rows.map(({ label, value, total }) => (
            <li key={label}>
              <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
                <span className="truncate text-[#445977]">{label}</span>
                <span className="shrink-0 text-[13px] font-semibold tabular-nums text-[#142a49]">{value}{total !== undefined && ` / ${total}`}</span>
              </div>
              <div aria-hidden="true" className="relative h-1.5 overflow-hidden rounded-full bg-[#eef3fa]">
                {total !== undefined && <span style={{ width: `${total / scale * 100}%` }} className="absolute inset-y-0 left-0 rounded-full bg-[#d5e3f8]" />}
                <span style={{ width: `${value / scale * 100}%` }} className="absolute inset-y-0 left-0 rounded-full bg-[#0847BA]" />
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="mt-3 rounded-lg bg-[#f5f8fd] px-3 py-2.5 text-sm text-[#52647b]">{emptyText}</p>}
    </section>
  );
}
