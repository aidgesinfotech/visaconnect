import { useEffect, useMemo, useState } from 'react';
import {
  Mail,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  UserRound,
} from 'lucide-react';

const TOKEN_KEY = 'visaigo_agent_token';

function formatWhen(value) {
  if (!value) return '—';
  const date = new Date(Number(value));
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function statusTone(status) {
  if (status === 'verified') return 'bg-emerald-50 text-emerald-700';
  if (status === 'rejected') return 'bg-rose-50 text-rose-700';
  return 'bg-amber-50 text-amber-700';
}

export default function AgentCustomers({ onOpenChat, onNotify }) {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let live = true;
    setLoading(true);
    const token = localStorage.getItem(TOKEN_KEY);
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());

    fetch(`/api/agent/customers?${params.toString()}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: 'include',
      cache: 'no-store',
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Could not load customers.');
        return data;
      })
      .then((data) => {
        if (!live) return;
        setCustomers(data.customers || []);
      })
      .catch((error) => {
        if (!live) return;
        setCustomers([]);
        onNotify?.(error.message || 'Could not load customers.', 'error');
      })
      .finally(() => {
        if (live) setLoading(false);
      });

    return () => {
      live = false;
    };
  }, [query, onNotify]);

  const stats = useMemo(() => {
    const open = customers.reduce((sum, row) => sum + (row.openThreadCount || 0), 0);
    const verified = customers.filter((row) => row.verificationStatus === 'verified').length;
    return { total: customers.length, open, verified };
  }, [customers]);

  return (
    <section className="overflow-hidden rounded-xl border border-[#e3ebf7] bg-white shadow-sm">
      <header className="flex flex-col gap-3 border-b border-[#eef2f8] p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[#142a49] sm:text-base">Customers</h2>
          <p className="mt-0.5 text-xs text-[#52647b] sm:text-sm">
            People who started an in-app chat with you — name, email, phone and passport details.
          </p>
        </div>
        <label className="flex min-h-9 w-full items-center gap-2 rounded-lg border border-[#dce7f6] bg-[#f8fbff] px-2.5 focus-within:border-[#0847BA] sm:max-w-[240px]">
          <Search aria-hidden="true" className="size-3.5 shrink-0 text-[#0847BA]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customers..."
            className="w-full min-w-0 bg-transparent text-sm outline-none"
            aria-label="Search customers"
          />
        </label>
      </header>

      <div className="grid grid-cols-3 gap-px border-b border-[#eef2f8] bg-[#e3ebf7]">
        {[
          ['Customers', stats.total],
          ['Open chats', stats.open],
          ['Verified', stats.verified],
        ].map(([label, value]) => (
          <div key={label} className="bg-white px-3 py-2.5">
            <p className="text-[10px] font-semibold tracking-wide text-[#7a8ba3] uppercase">{label}</p>
            <p className="mt-0.5 text-lg font-semibold tabular-nums text-[#142a49]">{value}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2 p-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-xl bg-[#eef3fa]" />
          ))}
        </div>
      ) : customers.length === 0 ? (
        <div className="px-4 py-10 text-center">
          <UserRound className="mx-auto size-8 text-[#0847BA]/35" />
          <p className="mt-2 text-sm font-semibold text-[#142a49]">
            {query.trim() ? 'No customers match your search' : 'No chat customers yet'}
          </p>
          <p className="mt-1 text-xs text-[#7a8ba3]">
            When a traveler opens chat with you, they appear here with full contact details.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-2 p-2.5 md:hidden">
            {customers.map((customer) => (
              <article key={customer.id} className="rounded-xl border border-[#eef2f8] bg-[#fafcff] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-[#142a49]">{customer.name}</p>
                    <span className={`mt-1 inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-semibold capitalize ${statusTone(customer.verificationStatus)}`}>
                      {customer.verificationStatus || 'pending'}
                    </span>
                  </div>
                  <span className="shrink-0 text-[10px] text-[#8a97ab]">{formatWhen(customer.lastMessageAt)}</span>
                </div>

                <div className="mt-2 space-y-1 text-[11px] text-[#465b76]">
                  <p className="flex items-center gap-1.5 truncate">
                    <Mail className="size-3 shrink-0 text-[#0847BA]" />
                    {customer.email || 'No email'}
                  </p>
                  <p className="flex items-center gap-1.5 truncate">
                    <Phone className="size-3 shrink-0 text-[#0847BA]" />
                    {customer.phone || 'No phone'}
                  </p>
                  <p className="flex items-center gap-1.5 truncate font-mono">
                    <ShieldCheck className="size-3 shrink-0 text-[#0847BA]" />
                    {customer.passportNumber || 'Passport not submitted'}
                    {customer.nationality ? ` · ${customer.nationality}` : ''}
                  </p>
                </div>

                {customer.destinations?.length ? (
                  <p className="mt-2 truncate text-[11px] text-[#7a8ba3]">
                    {customer.destinations.map((d) => d.name).join(' · ')}
                  </p>
                ) : null}

                {customer.lastMessagePreview ? (
                  <p className="mt-1 line-clamp-2 text-[11px] text-[#52647b]">{customer.lastMessagePreview}</p>
                ) : null}

                <button
                  type="button"
                  disabled={!customer.lastThreadId}
                  onClick={() => onOpenChat?.(customer.lastThreadId)}
                  className="btn-brand-blue mt-2.5 inline-flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <MessageCircle className="size-3.5" /> Open chat
                </button>
              </article>
            ))}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead className="bg-[#f4f8fd] text-[#465b76]">
                <tr>
                  {['Customer', 'Contact', 'Passport', 'Destination', 'Last chat', ''].map((heading) => (
                    <th key={heading || 'actions'} scope="col" className="whitespace-nowrap px-3 py-2.5 text-xs font-semibold">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id} className="border-t border-[#eef2f8] hover:bg-[#f8fbff]">
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-[#142a49]">{customer.name}</p>
                      <span className={`mt-1 inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-semibold capitalize ${statusTone(customer.verificationStatus)}`}>
                        {customer.verificationStatus || 'pending'}
                      </span>
                      <p className="mt-1 text-[11px] text-[#7a8ba3]">
                        {customer.threadCount} chat{customer.threadCount === 1 ? '' : 's'}
                        {customer.openThreadCount ? ` · ${customer.openThreadCount} open` : ''}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-[#465b76]">
                      <p className="flex items-center gap-1.5">
                        <Mail className="size-3.5 shrink-0 text-[#0847BA]" />
                        <span className="break-all">{customer.email || '—'}</span>
                      </p>
                      <p className="mt-1 flex items-center gap-1.5">
                        <Phone className="size-3.5 shrink-0 text-[#0847BA]" />
                        {customer.phone || '—'}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-[#465b76]">
                      <p className="font-mono text-xs">{customer.passportNumber || '—'}</p>
                      <p className="mt-1 text-[11px] text-[#7a8ba3]">{customer.nationality || '—'}</p>
                    </td>
                    <td className="max-w-[160px] px-3 py-2.5 text-[#465b76]">
                      <p className="truncate text-xs">
                        {customer.destinations?.length
                          ? customer.destinations.map((d) => d.name).join(', ')
                          : '—'}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-[#465b76]">
                      <p className="text-[11px] text-[#7a8ba3]">{formatWhen(customer.lastMessageAt)}</p>
                      <p className="mt-0.5 line-clamp-2 max-w-[220px] text-xs">{customer.lastMessagePreview || '—'}</p>
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        disabled={!customer.lastThreadId}
                        onClick={() => onOpenChat?.(customer.lastThreadId)}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#d8e5f7] bg-white px-2.5 text-xs font-semibold text-[#0847BA] hover:bg-[#edf4ff] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <MessageCircle className="size-3.5" /> Chat
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
