import { useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { agentMembershipTerms } from '../../shared/agentMembershipTerms';
import { visaReviewFeeInr } from '../../shared/visaReview';
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';

import { membershipDate, membershipDaysLeft } from '../utils/membership';
import PhoneInput from './PhoneInput';
import AdminAgentCustomerChats from './AdminAgentCustomerChats';

const button =
  'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[#dce7f6] bg-white px-2.5 text-xs font-semibold text-[#0847BA] enabled:cursor-pointer enabled:hover:bg-[#edf4ff] disabled:opacity-50';
const field =
  'mt-1 min-h-11 w-full rounded-xl border border-[#dce7f6] bg-[#f8fbff] px-3 text-sm text-[#142a49] focus:border-[#0847BA] focus:outline-none';

const blank = {
  name: '',
  agency: '',
  email: '',
  whatsapp: '',
  password: '',
  agentType: 'visa',
  countries: [],
};

const BILLING_FILTERS = [
  { id: '', label: 'All billing' },
  { id: 'active', label: 'Active membership' },
  { id: 'inactive', label: 'Inactive' },
  { id: 'verifier', label: 'Per-review (verifier)' },
];

function billingKey(agent) {
  if (agent.agentType === 'visa_verifier') return 'verifier';
  return agent.subscriptionStatus === 'active' ? 'active' : 'inactive';
}

function billingClass(key) {
  if (key === 'active') return 'bg-emerald-50 text-emerald-700';
  if (key === 'verifier') return 'bg-blue-50 text-blue-700';
  return 'bg-[#f0f4fa] text-[#52647b]';
}

function billingLabel(agent, now) {
  if (agent.agentType === 'visa_verifier') return `₹${agent.verificationFeeInr} / review`;
  if (agent.subscriptionStatus === 'active') {
    const days = membershipDaysLeft(agent.subscriptionExpiresAt, now);
    return `Active · ${days}d left`;
  }
  return 'Inactive';
}

export default function AdminAgents({ agents, countries, types, onManage, onNotify, onReadSubscription, adminFetch }) {
  const dialog = useRef(null);
  const [now] = useState(() => Date.now());
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [billing, setBilling] = useState('');
  const [page, setPage] = useState(0);
  const [action, setAction] = useState(null);
  const [draft, setDraft] = useState(blank);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [chatsAgent, setChatsAgent] = useState(null);
  const [plansAgent, setPlansAgent] = useState(null);
  const [plansHistory, setPlansHistory] = useState(null);
  const [plansLoading, setPlansLoading] = useState(false);
  const [plansError, setPlansError] = useState('');

  const term = query.trim().toLowerCase();
  const rows = useMemo(
    () =>
      agents.filter((agent) => {
        if (type && type !== agent.agentType) return false;
        if (billing && billingKey(agent) !== billing) return false;
        if (!term) return true;
        return [agent.name, agent.email, agent.agency, agent.whatsapp, agent.whatsappDisplay]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term));
      }),
    [agents, type, billing, term],
  );

  const pageSize = 12;
  const currentPage = Math.min(page, Math.max(0, Math.ceil(rows.length / pageSize) - 1));
  const start = currentPage * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  const update = (key, value) => setDraft((current) => ({ ...current, [key]: value }));

  function countryName(id) {
    return countries.find((c) => c.id === id)?.name || id || '—';
  }

  function open(mode, agent) {
    flushSync(() => {
      setError('');
      setAction({ mode, agent });
      setDraft(
        agent
          ? {
              name: agent.name,
              agency: agent.agency || '',
              email: agent.email,
              whatsapp: agent.whatsapp || agent.whatsappDisplay || '',
              password: '',
              agentType: agent.agentType,
              countries: agent.countries || [],
            }
          : blank,
      );
    });
    dialog.current?.showModal();
  }

  async function submit(event) {
    event.preventDefault();
    if (busy || !action) return;
    const { mode, agent } = action;
    setBusy(true);
    setError('');
    try {
      await onManage(
        mode === 'add' ? 'POST' : mode === 'edit' ? 'PUT' : 'DELETE',
        agent?.id,
        mode === 'delete' ? undefined : draft,
      );
      dialog.current?.close();
      onNotify({ add: 'Agent added.', edit: 'Agent updated.', delete: 'Agent deleted.' }[mode]);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function openPlans(agent) {
    setPlansAgent(agent);
    setPlansHistory(null);
    setPlansError('');
    setPlansLoading(true);
    try {
      const data = await onReadSubscription(agent.id);
      setPlansHistory({ payments: data.payments || [] });
    } catch (err) {
      setPlansError(err.message || 'Could not load membership');
    } finally {
      setPlansLoading(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-xl border border-[#e3ebf7] bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef2f8] p-3 sm:p-4">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-[#142a49] sm:text-base">Agents</h2>
          <p className="mt-0.5 text-xs text-[#52647b] sm:text-sm">
            Directory, membership, customer chats and coverage.
          </p>
        </div>
        <button
          type="button"
          className="btn-brand-blue inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold sm:text-sm"
          onClick={() => open('add')}
        >
          <Plus aria-hidden="true" className="size-3.5" /> Add agent
        </button>
      </header>

      <div className="flex flex-col gap-2 border-b border-[#eef2f8] p-2.5 sm:flex-row sm:flex-wrap sm:px-4">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-[#dce7f6] bg-[#f8fbff] px-2.5 focus-within:border-[#0847BA] sm:max-w-sm">
          <Search aria-hidden="true" className="size-3.5 shrink-0 text-[#0847BA]" />
          <input
            type="search"
            aria-label="Search agents"
            placeholder="Search name, email, agency, phone"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            className="min-h-9 w-full min-w-0 bg-transparent text-sm outline-none"
          />
        </label>
        <select
          aria-label="Specialist category"
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setPage(0);
          }}
          className="min-h-9 rounded-lg border border-[#dce7f6] bg-white px-2.5 text-xs font-semibold text-[#0847BA]"
        >
          <option value="">All categories</option>
          {Object.entries(types).map(([id, meta]) => (
            <option key={id} value={id}>
              {meta.label}
            </option>
          ))}
        </select>
        <select
          aria-label="Billing status"
          value={billing}
          onChange={(e) => {
            setBilling(e.target.value);
            setPage(0);
          }}
          className="min-h-9 rounded-lg border border-[#dce7f6] bg-white px-2.5 text-xs font-semibold text-[#0847BA]"
        >
          {BILLING_FILTERS.map((f) => (
            <option key={f.id || 'all'} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      {rows.length ? (
        <>
          <div className="space-y-2 p-2.5 md:hidden">
            {pageRows.map((agent) => {
              const key = billingKey(agent);
              return (
                <article key={agent.id} className="rounded-lg border border-[#eef2f8] bg-[#fafcff] p-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[13px] font-semibold text-[#142a49]">{agent.name}</p>
                    <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${billingClass(key)}`}>
                      {key === 'active' ? 'Active' : key === 'verifier' ? 'Verifier' : 'Inactive'}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-[#52647b]">
                    {agent.email}
                    {agent.whatsapp || agent.whatsappDisplay ? ` · ${agent.whatsapp || agent.whatsappDisplay}` : ''}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#465b76]">
                    {types[agent.agentType]?.label || agent.agentType}
                    {' · '}
                    {agent.agentType === 'visa' ? countryName(agent.countries?.[0]) : agent.agency || '—'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#0847BA]">{billingLabel(agent, now)}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button type="button" className={`${button} min-h-8`} onClick={() => setChatsAgent(agent)}>
                      <MessageCircle className="size-3.5" /> Chats
                    </button>
                    <button type="button" className={`${button} min-h-8`} onClick={() => openPlans(agent)}>
                      <CalendarClock className="size-3.5" /> Plans
                    </button>
                    <button type="button" className={`${button} min-h-8`} onClick={() => open('edit', agent)}>
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      className={`${button} min-h-8 text-rose-700 enabled:hover:bg-rose-50`}
                      onClick={() => open('delete', agent)}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div role="region" aria-label="Agents table" tabIndex={0} className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f4f8fd] text-[#465b76]">
                <tr>
                  {['Agent', 'Phone', 'Category', 'Coverage', 'Membership', 'Valid until', 'Actions'].map((h) => (
                    <th key={h} scope="col" className="whitespace-nowrap px-3 py-2.5 text-xs font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.map((agent) => {
                  const key = billingKey(agent);
                  return (
                    <tr key={agent.id} className="border-t border-[#eef2f8] hover:bg-[#f8fbff]">
                      <td className="min-w-48 px-3 py-2.5">
                        <p className="font-semibold text-[#142a49]">{agent.name}</p>
                        <p className="break-all text-xs text-[#52647b]">{agent.email}</p>
                        {agent.agency ? <p className="mt-0.5 text-[11px] text-[#7a8ba3]">{agent.agency}</p> : null}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-[#465b76]">
                        {agent.whatsapp || agent.whatsappDisplay || '—'}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        <span
                          className={`inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                            types[agent.agentType]?.color || 'bg-[#f0f4fa] text-[#52647b]'
                          }`}
                        >
                          {types[agent.agentType]?.label || agent.agentType}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-[#465b76]">
                        {agent.agentType === 'visa' ? countryName(agent.countries?.[0]) : '—'}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        <span className={`inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${billingClass(key)}`}>
                          {key === 'active' ? 'Active' : key === 'verifier' ? 'Per review' : 'Inactive'}
                        </span>
                        <p className="mt-0.5 text-[10px] text-[#9bb0c9]">{billingLabel(agent, now)}</p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-[#465b76]">
                        {agent.agentType === 'visa_verifier' ? '—' : membershipDate(agent.subscriptionExpiresAt)}
                        {agent.agentType !== 'visa_verifier' && agent.subscriptionStatus === 'active' ? (
                          <span className="block text-[10px] text-[#0847BA]">
                            {membershipDaysLeft(agent.subscriptionExpiresAt, now)} days left
                          </span>
                        ) : null}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex flex-wrap gap-1.5 whitespace-nowrap">
                          <button
                            type="button"
                            title="Customer Chats"
                            className={button}
                            onClick={() => setChatsAgent(agent)}
                          >
                            <MessageCircle className="size-3.5" /> Chats
                          </button>
                          <button type="button" title="Plans / Membership" className={button} onClick={() => openPlans(agent)}>
                            <CalendarClock className="size-3.5" /> Plans
                          </button>
                          <button type="button" title="Edit" className={button} onClick={() => open('edit', agent)}>
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Delete"
                            className={`${button} text-rose-700 enabled:hover:bg-rose-50`}
                            onClick={() => open('delete', agent)}
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p role="status" className="p-4 text-sm text-[#52647b]">
          {term || type || billing ? 'No agents match the current filters.' : 'No agents yet.'}
        </p>
      )}

      {rows.length > 0 && (
        <div className="flex items-center justify-between gap-2 border-t border-[#e0e9f7] px-4 py-3">
          <p role="status" className="text-sm text-[#52647b]">
            {start + 1}–{Math.min(start + pageSize, rows.length)} of {rows.length} agents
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
        aria-labelledby="agent-dialog-title"
        onCancel={(event) => {
          if (busy) event.preventDefault();
        }}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto rounded-2xl border border-[#dce7f6] bg-white p-0 shadow-2xl backdrop:bg-[#102647]/55"
      >
        {action && (
          <form onSubmit={submit}>
            <header className="flex items-center justify-between gap-2 border-b border-[#e0e9f7] p-4 sm:px-5">
              <h2 id="agent-dialog-title" className="text-lg font-semibold text-[#142a49]">
                {{ add: 'Add agent', edit: 'Edit agent', delete: 'Delete agent' }[action.mode]}
              </h2>
              <button
                type="button"
                aria-label="Close"
                disabled={busy}
                className={button}
                onClick={() => dialog.current?.close()}
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </header>
            <div className="space-y-3 p-4 text-sm text-[#344e70] sm:px-5">
              {action.mode === 'delete' ? (
                <p>
                  Permanently delete <strong>{action.agent.name}</strong> ({action.agent.email}) and remove their agent
                  panel access?
                </p>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block font-semibold">
                      Full name
                      <input
                        required
                        maxLength={120}
                        value={draft.name}
                        onChange={(e) => update('name', e.target.value)}
                        className={field}
                      />
                    </label>
                    <label className="block font-semibold">
                      Agency
                      <input
                        maxLength={160}
                        value={draft.agency}
                        onChange={(e) => update('agency', e.target.value)}
                        className={field}
                      />
                    </label>
                    <label className="block font-semibold sm:col-span-2">
                      Work email
                      <input
                        type="email"
                        required
                        maxLength={160}
                        value={draft.email}
                        onChange={(e) => update('email', e.target.value)}
                        className={field}
                      />
                    </label>
                    {draft.agentType !== 'visa_verifier' ? (
                      <div className="sm:col-span-2">
                        <p className="font-semibold">Contact number</p>
                        <PhoneInput
                          variant="field"
                          value={draft.whatsapp}
                          onChange={(next) => update('whatsapp', next)}
                          placeholder="98111 22334"
                          aria-label="Contact number"
                        />
                      </div>
                    ) : null}
                    <label className="block font-semibold">
                      Category
                      <select
                        value={draft.agentType}
                        onChange={(e) =>
                          setDraft((current) => ({
                            ...current,
                            agentType: e.target.value,
                            countries: e.target.value === 'visa' ? current.countries.slice(0, 1) : [],
                          }))
                        }
                        className={field}
                      >
                        {Object.entries(types).map(([id, meta]) => (
                          <option key={id} value={id}>
                            {meta.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block font-semibold">
                      {action.mode === 'add' ? 'Password' : (
                        <>
                          New password <span className="font-normal text-[#7a8ba3]">(optional)</span>
                        </>
                      )}
                      <input
                        type="password"
                        autoComplete="new-password"
                        required={action.mode === 'add'}
                        minLength={8}
                        maxLength={72}
                        value={draft.password}
                        onChange={(e) => update('password', e.target.value)}
                        className={field}
                      />
                    </label>
                  </div>
                  {draft.agentType === 'visa_verifier' ? (
                    <p className="rounded-xl bg-[#edf4ff] px-3 py-2 text-xs font-semibold text-[#0847BA]">
                      Flat fee: ₹{visaReviewFeeInr} per request. No membership plan.
                    </p>
                  ) : null}
                  {draft.agentType === 'visa' ? (
                    <label className="block font-semibold">
                      Assigned country
                      <select
                        required
                        value={draft.countries[0] || ''}
                        onChange={(e) => update('countries', e.target.value ? [e.target.value] : [])}
                        className={field}
                      >
                        <option value="">Select one country</option>
                        {countries.map(({ id, name }) => (
                          <option key={id} value={id}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : null}
                  {action.mode === 'add' && draft.agentType !== 'visa_verifier' ? (
                    <p className="rounded-xl bg-[#f4f8fd] px-3 py-2 text-xs text-[#52647b]">
                      Agent can sign in and purchase their membership from the agent panel.
                    </p>
                  ) : null}
                </>
              )}
              {error ? <p role="alert" className="rounded-lg bg-rose-50 p-2.5 text-sm text-rose-800">{error}</p> : null}
            </div>
            <footer className="flex justify-end gap-2 border-t border-[#e0e9f7] p-4 sm:px-5">
              <button type="button" disabled={busy} className={button} onClick={() => dialog.current?.close()}>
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
                  : { add: 'Create agent', edit: 'Save changes', delete: 'Delete agent' }[action.mode]}
              </button>
            </footer>
          </form>
        )}
      </dialog>

      {chatsAgent ? (
        <AdminAgentCustomerChats agent={chatsAgent} adminFetch={adminFetch} onClose={() => setChatsAgent(null)} />
      ) : null}

      {plansAgent ? (
        <PlansSheet
          agent={plansAgent}
          history={plansHistory}
          loading={plansLoading}
          error={plansError}
          now={now}
          types={types}
          onClose={() => setPlansAgent(null)}
        />
      ) : null}
    </section>
  );
}

function PlansSheet({ agent, history, loading, error, now, types, onClose }) {
  const isVerifier = agent.agentType === 'visa_verifier';
  const active = agent.subscriptionStatus === 'active';
  const metrics = isVerifier
    ? [
        ['Billing model', 'Per application'],
        ['Fee', `₹${agent.verificationFeeInr}`],
      ]
    : [
        ['Status', active ? 'Active' : 'Inactive'],
        ['Days remaining', active ? membershipDaysLeft(agent.subscriptionExpiresAt, now) : 0],
        ['Valid until', membershipDate(agent.subscriptionExpiresAt)],
        ['Last fee', agent.subscriptionFeeInr ? `₹${agent.subscriptionFeeInr.toLocaleString('en-IN')}` : '—'],
      ];

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-[#102647]/45 p-0 backdrop-blur-sm sm:place-items-center sm:p-4">
      <div className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl border border-[#dce7f6] bg-white shadow-2xl sm:max-h-[min(88dvh,760px)] sm:rounded-2xl">
        <header className="flex items-center justify-between gap-3 border-b border-[#e8eef8] px-4 py-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#FE9203]">Plans / Membership</p>
            <h2 className="truncate text-base font-semibold text-[#142a49]">{agent.name}</h2>
            <p className="truncate text-xs text-[#52647b]">{types[agent.agentType]?.label || agent.agentType}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-[#f5f7fb]"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-[#f6f9ff] p-4 sm:p-5">
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {metrics.map(([label, value]) => (
              <div key={label} className="rounded-xl border border-[#dce7f6] bg-white p-3">
                <dt className="text-[11px] text-[#52647b]">{label}</dt>
                <dd className="mt-1 text-sm font-semibold tabular-nums text-[#142a49]">{value}</dd>
              </div>
            ))}
          </dl>

          {!isVerifier ? (
            <section className="overflow-hidden rounded-xl border border-[#dce7f6] bg-white">
              <h3 className="border-b border-[#eef2f8] px-4 py-3 text-sm font-semibold text-[#142a49]">
                Membership payments
              </h3>
              {loading ? (
                <p role="status" className="px-4 py-4 text-sm text-[#52647b]">
                  Loading payments…
                </p>
              ) : error ? (
                <p role="alert" className="px-4 py-4 text-sm text-rose-700">
                  {error}
                </p>
              ) : history?.payments?.length ? (
                <div role="region" aria-label="Membership payments" tabIndex={0} className="overflow-x-auto">
                  <table className="w-full whitespace-nowrap text-left text-sm">
                    <thead className="bg-[#edf4ff] text-[#465b76]">
                      <tr>
                        {['Plan category', 'Plan', 'Paid on', 'Amount', 'Duration', 'Starts', 'Ends', 'Mode', 'Payment reference'].map(
                          (column) => (
                            <th scope="col" key={column} className="px-3 py-2.5 text-xs font-semibold">
                              {column}
                            </th>
                          ),
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {history.payments.map((payment) => (
                        <tr key={payment.payment_id} className="border-t border-[#e0e9f7] even:bg-[#f8fbff]">
                          {[
                            types[payment.plan_type]?.label || 'Partner membership',
                            agentMembershipTerms.find(({ id }) => id === payment.plan_term)?.label || 'Standard',
                            membershipDate(payment.fulfilled_at),
                            `₹${Number(payment.amount || 0).toLocaleString('en-IN')}`,
                            payment.duration_hours ? `${payment.duration_hours / 24} days` : '—',
                            membershipDate(payment.period_start_ms),
                            membershipDate(payment.period_end_ms),
                            String(payment.key_id || '').startsWith('rzp_live_') ? 'Live' : 'Test',
                            payment.payment_id,
                          ].map((cell, index) => (
                            <td key={index} className="px-3 py-2.5 tabular-nums text-[#344e70]">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="px-4 py-6 text-center text-sm text-[#7a8ba3]">No recorded membership payments.</p>
              )}
            </section>
          ) : (
            <p className="rounded-xl border border-dashed border-[#dce7f6] bg-white p-6 text-center text-sm text-[#7a8ba3]">
              Visa verifiers bill per application — no membership plan history.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
