import { useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  MessageCircle,
  MessageSquareText,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import PhoneInput from './PhoneInput';
import AdminAiChats from './AdminAiChats';
import AdminAgentChats from './AdminAgentChats';

const button =
  'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[#dce7f6] bg-white px-2.5 text-xs font-semibold text-[#0847BA] enabled:cursor-pointer enabled:hover:bg-[#edf4ff] disabled:opacity-50';
const field =
  'mt-1 min-h-11 w-full rounded-xl border border-[#dce7f6] bg-[#f8fbff] px-3 text-sm text-[#142a49] focus:border-[#0847BA] focus:outline-none';

const blank = {
  name: '',
  email: '',
  phone: '',
  password: '',
  nationality: 'India',
  issuingCountry: 'India',
  passportNumber: '',
};

const STATUS_FILTERS = [
  { id: '', label: 'All status' },
  { id: 'verified', label: 'Verified' },
  { id: 'not_submitted', label: 'Not submitted' },
  { id: 'pending', label: 'Pending' },
  { id: 'rejected', label: 'Rejected' },
];

function statusClass(status) {
  if (status === 'verified') return 'bg-emerald-50 text-emerald-700';
  if (status === 'rejected') return 'bg-rose-50 text-rose-700';
  if (status === 'pending') return 'bg-amber-50 text-amber-700';
  return 'bg-[#f0f4fa] text-[#52647b]';
}

function statusLabel(status) {
  if (status === 'verified') return 'Verified';
  if (status === 'rejected') return 'Rejected';
  if (status === 'pending') return 'Pending';
  return 'Not submitted';
}

function passCount(customer) {
  return Object.keys(customer.countryPasses || {}).length;
}

export default function AdminCustomers({ customers, countries, onManage, onNotify, adminFetch }) {
  const dialog = useRef(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [action, setAction] = useState(null);
  const [draft, setDraft] = useState(blank);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [aiChatsCustomer, setAiChatsCustomer] = useState(null);
  const [agentChatsCustomer, setAgentChatsCustomer] = useState(null);
  const [plansCustomer, setPlansCustomer] = useState(null);
  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(false);
  const [plansError, setPlansError] = useState('');

  const term = query.trim().toLowerCase();
  const rows = useMemo(
    () =>
      customers.filter((c) => {
        if (status && (c.verificationStatus || 'not_submitted') !== status) return false;
        if (!term) return true;
        return [c.name, c.email, c.phone, c.passportNumber, c.nationality]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(term));
      }),
    [customers, status, term],
  );

  const pageSize = 12;
  const currentPage = Math.min(page, Math.max(0, Math.ceil(rows.length / pageSize) - 1));
  const start = currentPage * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  function open(mode, customer) {
    flushSync(() => {
      setError('');
      setAction({ mode, customer });
      setDraft(
        customer
          ? {
              name: customer.name || '',
              email: customer.email || '',
              phone: customer.phone || '',
              password: '',
              nationality: customer.nationality || 'India',
              issuingCountry: customer.issuingCountry || 'India',
              passportNumber: customer.passportNumber || '',
            }
          : blank,
      );
    });
    dialog.current?.showModal();
  }

  async function submit(event) {
    event.preventDefault();
    if (busy || !action) return;
    const { mode, customer } = action;
    setBusy(true);
    setError('');
    try {
      await onManage(
        mode === 'add' ? 'POST' : mode === 'edit' ? 'PUT' : 'DELETE',
        customer?.id,
        mode === 'delete' ? undefined : draft,
      );
      dialog.current?.close();
      onNotify({ add: 'Customer added.', edit: 'Customer updated.', delete: 'Customer deleted.' }[mode]);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function openPlans(customer) {
    setPlansCustomer(customer);
    setPlans([]);
    setPlansError('');
    setPlansLoading(true);
    try {
      const data = await adminFetch(`/api/admin/customers/${encodeURIComponent(customer.id)}/plans`);
      setPlans(data.plans || []);
    } catch (err) {
      setPlansError(err.message || 'Could not load plans');
    } finally {
      setPlansLoading(false);
    }
  }

  const countryName = (id) => countries.find((c) => c.id === id)?.name || id || '—';

  return (
    <section className="overflow-hidden rounded-xl border border-[#e3ebf7] bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef2f8] p-3 sm:p-4">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-[#142a49] sm:text-base">Customers</h2>
          <p className="mt-0.5 text-xs text-[#52647b] sm:text-sm">
            Accounts, passport auto-verify status, chats and country passes.
          </p>
        </div>
        <button
          type="button"
          className="btn-brand-blue inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold sm:text-sm"
          onClick={() => open('add')}
        >
          <Plus aria-hidden="true" className="size-3.5" /> Add customer
        </button>
      </header>

      <div className="flex flex-col gap-2 border-b border-[#eef2f8] p-2.5 sm:flex-row sm:px-4">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-[#dce7f6] bg-[#f8fbff] px-2.5 focus-within:border-[#0847BA] sm:max-w-sm">
          <Search aria-hidden="true" className="size-3.5 shrink-0 text-[#0847BA]" />
          <input
            type="search"
            aria-label="Search customers"
            placeholder="Search name, email, phone, passport"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            className="min-h-9 w-full min-w-0 bg-transparent text-sm outline-none"
          />
        </label>
        <select
          aria-label="Verification status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(0);
          }}
          className="min-h-9 rounded-lg border border-[#dce7f6] bg-white px-2.5 text-xs font-semibold text-[#0847BA]"
        >
          {STATUS_FILTERS.map((f) => (
            <option key={f.id || 'all'} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      {rows.length ? (
        <>
          <div className="space-y-2 p-2.5 md:hidden">
            {pageRows.map((c) => (
              <article key={c.id} className="rounded-lg border border-[#eef2f8] bg-[#fafcff] p-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[13px] font-semibold text-[#142a49]">{c.name}</p>
                  <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${statusClass(c.verificationStatus)}`}>
                    {statusLabel(c.verificationStatus)}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-[#52647b]">
                  {c.email}
                  {c.phone ? ` · ${c.phone}` : ''}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-[#0847BA]">
                  Passport: {c.passportNumber || '—'}
                </p>
                <p className="mt-0.5 text-[11px] text-[#465b76]">
                  {c.nationality || '—'} · Passes: {passCount(c)} · Target: {countryName(c.selectedCountryId)}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button type="button" className={`${button} min-h-8`} onClick={() => setAiChatsCustomer(c)}>
                    <MessageSquareText className="size-3.5" /> AI
                  </button>
                  <button type="button" className={`${button} min-h-8`} onClick={() => setAgentChatsCustomer(c)}>
                    <MessageCircle className="size-3.5" /> Agents
                  </button>
                  <button type="button" className={`${button} min-h-8`} onClick={() => openPlans(c)}>
                    <CreditCard className="size-3.5" /> Plans
                  </button>
                  <button type="button" className={`${button} min-h-8`} onClick={() => open('edit', c)}>
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    className={`${button} min-h-8 text-rose-700 enabled:hover:bg-rose-50`}
                    onClick={() => open('delete', c)}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div role="region" aria-label="Customers table" tabIndex={0} className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f4f8fd] text-[#465b76]">
                <tr>
                  {['Customer', 'Phone', 'Passport', 'Verify', 'Passes', 'Target', 'Actions'].map((h) => (
                    <th key={h} scope="col" className="whitespace-nowrap px-3 py-2.5 text-xs font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.map((c) => (
                  <tr key={c.id} className="border-t border-[#eef2f8] hover:bg-[#f8fbff]">
                    <td className="min-w-48 px-3 py-2.5">
                      <p className="font-semibold text-[#142a49]">{c.name}</p>
                      <p className="break-all text-xs text-[#52647b]">{c.email}</p>
                      <p className="mt-0.5 text-[11px] text-[#7a8ba3]">{c.nationality || '—'}</p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-[#465b76]">{c.phone || '—'}</td>
                    <td className="px-3 py-2.5">
                      <p className="font-mono text-xs text-[#0847BA]">{c.passportNumber || '—'}</p>
                      <p className="text-[10px] text-[#7a8ba3]">{c.issuingCountry || ''}</p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      <span className={`inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${statusClass(c.verificationStatus)}`}>
                        {statusLabel(c.verificationStatus)}
                      </span>
                      <p className="mt-0.5 text-[10px] text-[#9bb0c9]">Auto (ID Analyzer)</p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-[#465b76]">{passCount(c)}</td>
                    <td className="px-3 py-2.5 text-[#465b76]">{countryName(c.selectedCountryId)}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex flex-wrap gap-1.5 whitespace-nowrap">
                        <button type="button" title="AI Chats" className={button} onClick={() => setAiChatsCustomer(c)}>
                          <MessageSquareText className="size-3.5" /> AI
                        </button>
                        <button type="button" title="Agent Chats" className={button} onClick={() => setAgentChatsCustomer(c)}>
                          <MessageCircle className="size-3.5" /> Agents
                        </button>
                        <button type="button" title="Plans" className={button} onClick={() => openPlans(c)}>
                          <CreditCard className="size-3.5" /> Plans
                        </button>
                        <button type="button" title="Edit" className={button} onClick={() => open('edit', c)}>
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          className={`${button} text-rose-700 enabled:hover:bg-rose-50`}
                          onClick={() => open('delete', c)}
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p role="status" className="p-4 text-sm text-[#52647b]">
          {term || status ? 'No customers match the current filters.' : 'No customers yet.'}
        </p>
      )}

      {rows.length > 0 && (
        <div className="flex items-center justify-between gap-2 border-t border-[#e0e9f7] px-4 py-3">
          <p role="status" className="text-sm text-[#52647b]">
            {start + 1}–{Math.min(start + pageSize, rows.length)} of {rows.length} customers
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage === 0}
              onClick={() => setPage(currentPage - 1)}
              className={button}
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Next page"
              disabled={start + pageSize >= rows.length}
              onClick={() => setPage(currentPage + 1)}
              className={button}
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}

      <dialog
        ref={dialog}
        aria-labelledby="customer-dialog-title"
        onCancel={(event) => {
          if (busy) event.preventDefault();
        }}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto rounded-2xl border border-[#dce7f6] bg-white p-0 shadow-2xl backdrop:bg-[#102647]/55"
      >
        {action && (
          <form onSubmit={submit}>
            <header className="flex items-center justify-between gap-2 border-b border-[#e0e9f7] p-4 sm:px-5">
              <h2 id="customer-dialog-title" className="text-lg font-semibold text-[#142a49]">
                {{ add: 'Add customer', edit: 'Edit customer', delete: 'Delete customer' }[action.mode]}
              </h2>
              <button type="button" aria-label="Close" disabled={busy} className={button} onClick={() => dialog.current.close()}>
                <X aria-hidden="true" className="size-4" />
              </button>
            </header>
            <div className="space-y-3 p-4 text-sm text-[#344e70] sm:px-5">
              {action.mode === 'delete' ? (
                <p>
                  Permanently delete <strong>{action.customer.name}</strong> ({action.customer.email})? Chats and country
                  passes linked to this account will also be removed.
                </p>
              ) : (
                <>
                  <label className="block font-semibold">
                    Full name
                    <input
                      required
                      value={draft.name}
                      onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                      className={field}
                      maxLength={120}
                    />
                  </label>
                  <label className="block font-semibold">
                    Email
                    <input
                      required
                      type="email"
                      value={draft.email}
                      onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
                      className={field}
                      maxLength={160}
                    />
                  </label>
                  <div>
                    <p className="font-semibold">Mobile number</p>
                    <PhoneInput
                      variant="field"
                      required
                      value={draft.phone}
                      onChange={(phone) => setDraft((d) => ({ ...d, phone }))}
                      placeholder="98111 22334"
                    />
                  </div>
                  <label className="block font-semibold">
                    Password {action.mode === 'edit' ? <span className="font-normal text-[#7a8ba3]">(leave blank to keep)</span> : null}
                    <input
                      type="password"
                      required={action.mode === 'add'}
                      minLength={action.mode === 'add' ? 4 : undefined}
                      value={draft.password}
                      onChange={(e) => setDraft((d) => ({ ...d, password: e.target.value }))}
                      className={field}
                      autoComplete="new-password"
                    />
                  </label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block font-semibold">
                      Nationality
                      <input
                        value={draft.nationality}
                        onChange={(e) => setDraft((d) => ({ ...d, nationality: e.target.value }))}
                        className={field}
                      />
                    </label>
                    <label className="block font-semibold">
                      Issuing country
                      <input
                        value={draft.issuingCountry}
                        onChange={(e) => setDraft((d) => ({ ...d, issuingCountry: e.target.value }))}
                        className={field}
                      />
                    </label>
                  </div>
                  <label className="block font-semibold">
                    Passport number <span className="font-normal text-[#7a8ba3]">(optional)</span>
                    <input
                      value={draft.passportNumber}
                      onChange={(e) => setDraft((d) => ({ ...d, passportNumber: e.target.value }))}
                      className={`${field} font-mono`}
                    />
                  </label>
                  <p className="rounded-xl bg-[#f4f8fd] px-3 py-2 text-xs text-[#52647b]">
                    Passport verification is automatic via Visa Verify API (ID Analyzer). No manual approve/reject here.
                  </p>
                </>
              )}
              {error ? <p role="alert" className="text-sm text-rose-700">{error}</p> : null}
            </div>
            <footer className="flex justify-end gap-2 border-t border-[#e0e9f7] p-4 sm:px-5">
              <button type="button" disabled={busy} className={button} onClick={() => dialog.current.close()}>
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className={`inline-flex min-h-10 cursor-pointer items-center rounded-xl px-4 text-sm font-semibold text-white disabled:opacity-60 ${
                  action.mode === 'delete' ? 'bg-rose-600 hover:bg-rose-700' : 'btn-brand-blue'
                }`}
              >
                {busy
                  ? 'Saving…'
                  : { add: 'Create customer', edit: 'Save changes', delete: 'Delete customer' }[action.mode]}
              </button>
            </footer>
          </form>
        )}
      </dialog>

      {aiChatsCustomer ? (
        <AdminAiChats customer={aiChatsCustomer} adminFetch={adminFetch} onClose={() => setAiChatsCustomer(null)} />
      ) : null}

      {agentChatsCustomer ? (
        <AdminAgentChats
          customer={agentChatsCustomer}
          adminFetch={adminFetch}
          onClose={() => setAgentChatsCustomer(null)}
        />
      ) : null}

      {plansCustomer ? (
        <div className="fixed inset-0 z-50 grid place-items-end bg-[#102647]/45 p-0 backdrop-blur-sm sm:place-items-center sm:p-4">
          <div className="flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-[#dce7f6] bg-white shadow-2xl sm:rounded-2xl">
            <header className="flex items-center justify-between gap-3 border-b border-[#e8eef8] px-4 py-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#FE9203]">Country passes</p>
                <h2 className="truncate text-base font-semibold text-[#142a49]">{plansCustomer.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setPlansCustomer(null)}
                className="grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-[#f5f7fb]"
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {plansLoading ? (
                <p className="text-sm text-[#7a8ba3]">Loading plans…</p>
              ) : plansError ? (
                <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{plansError}</p>
              ) : plans.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#dce7f6] bg-[#fafcff] p-6 text-center text-sm text-[#7a8ba3]">
                  No country passes purchased yet.
                </p>
              ) : (
                <ul className="space-y-2">
                  {plans.map((p) => (
                    <li key={p.id} className="rounded-xl border border-[#eef2f8] bg-[#fafcff] px-3 py-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-[#142a49]">{p.countryName}</p>
                          <p className="mt-0.5 text-[11px] text-[#7a8ba3]">
                            Paid {p.purchasedAt ? new Date(p.purchasedAt).toLocaleString() : '—'}
                          </p>
                          <p className="text-[11px] text-[#7a8ba3]">
                            Expires {p.expiresAt ? new Date(p.expiresAt).toLocaleString() : '—'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-[#0847BA]">₹{Number(p.amountPaid || 0).toLocaleString('en-IN')}</p>
                          <span
                            className={`mt-1 inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                              p.active ? 'bg-emerald-50 text-emerald-700' : 'bg-[#f0f4fa] text-[#7a8ba3]'
                            }`}
                          >
                            {p.active ? 'Active' : 'Expired'}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
