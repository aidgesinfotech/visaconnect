import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import PanelLoader from './PanelLoader';

const statuses = [
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
];

const documentLabels = {
  businessProof: 'Business proof',
  authorizationProof: 'Professional authorization',
  gstProof: 'GST registration',
};

const button =
  'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[#dce7f6] bg-white px-2.5 text-xs font-semibold text-[#0847BA] enabled:cursor-pointer enabled:hover:bg-[#edf4ff] disabled:opacity-50';

function statusClass(status) {
  if (status === 'approved') return 'bg-emerald-50 text-emerald-700';
  if (status === 'rejected') return 'bg-rose-50 text-rose-700';
  if (status === 'pending') return 'bg-amber-50 text-amber-700';
  return 'bg-[#f0f4fa] text-[#52647b]';
}

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' });
}

function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
}

export default function AdminAgentRequests({ types, readRequests, reviewRequest, onNotify }) {
  const dialog = useRef(null);
  const [status, setStatus] = useState('pending');
  const [type, setType] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const resultKey = `${status}:${page}:${revision}`;
  const current = result?.key === resultKey ? result : null;
  const term = query.trim().toLowerCase();

  useEffect(() => {
    let mounted = true;
    readRequests(status, page).then(
      (data) => {
        if (mounted) setResult({ key: resultKey, ...data });
      },
      (error) => {
        if (mounted) setResult({ key: resultKey, error: error.message });
      },
    );
    return () => {
      mounted = false;
    };
  }, [status, page, resultKey, readRequests]);

  const rows = useMemo(() => {
    const list = current?.requests || [];
    return list.filter((request) => {
      if (type && request.agent_type !== type) return false;
      if (!term) return true;
      return [request.name, request.email, request.agency, request.whatsapp, request.license_number, request.country]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term));
    });
  }, [current?.requests, type, term]);

  function open(request) {
    flushSync(() => {
      setSelected(request);
      setNote('');
      setReviewError('');
    });
    dialog.current?.showModal();
  }

  async function decide(decision) {
    if (busy || !selected) return;
    setBusy(true);
    setReviewError('');
    try {
      await reviewRequest(selected.id, { decision, note });
      dialog.current?.close();
      setPage(1);
      setRevision((value) => value + 1);
      onNotify(
        decision === 'approve'
          ? 'Agent approved. The account is available in Agents.'
          : 'Application rejected.',
      );
    } catch (error) {
      setReviewError(error.message);
    } finally {
      setBusy(false);
    }
  }

  const totalPages = current?.total ? Math.ceil(current.total / 20) : 1;

  return (
    <section className="overflow-hidden rounded-xl border border-[#e3ebf7] bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef2f8] p-3 sm:p-4">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-[#142a49] sm:text-base">Agent Applications</h2>
          <p className="mt-0.5 text-xs text-[#52647b] sm:text-sm">
            Review applicant details, documents, and approve or reject.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRevision((value) => value + 1)}
          className={button}
          title="Refresh"
        >
          <RefreshCw aria-hidden="true" className="size-3.5" /> Refresh
        </button>
      </header>

      <div className="flex flex-col gap-2 border-b border-[#eef2f8] p-2.5 sm:flex-row sm:flex-wrap sm:px-4">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-[#dce7f6] bg-[#f8fbff] px-2.5 focus-within:border-[#0847BA] sm:max-w-sm">
          <Search aria-hidden="true" className="size-3.5 shrink-0 text-[#0847BA]" />
          <input
            type="search"
            aria-label="Search applications"
            placeholder="Search name, email, agency, phone"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-h-9 w-full min-w-0 bg-transparent text-sm outline-none"
          />
        </label>
        <select
          aria-label="Application status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="min-h-9 rounded-lg border border-[#dce7f6] bg-white px-2.5 text-xs font-semibold text-[#0847BA]"
        >
          {statuses.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
        <select
          aria-label="Specialist category"
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="min-h-9 rounded-lg border border-[#dce7f6] bg-white px-2.5 text-xs font-semibold text-[#0847BA]"
        >
          <option value="">All categories</option>
          {Object.entries(types).map(([id, meta]) => (
            <option key={id} value={id}>
              {meta.label}
            </option>
          ))}
        </select>
      </div>

      {!current ? (
        <PanelLoader fullScreen={false} label="Loading agent applications" />
      ) : current.error ? (
        <p role="alert" className="p-4 text-sm text-rose-800">
          {current.error}
        </p>
      ) : rows.length ? (
        <>
          <div className="space-y-2 p-2.5 md:hidden">
            {rows.map((request) => (
              <article key={request.id} className="rounded-lg border border-[#eef2f8] bg-[#fafcff] p-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[13px] font-semibold text-[#142a49]">{request.name}</p>
                  <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold capitalize ${statusClass(request.status)}`}>
                    {request.status}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-[#52647b]">
                  {request.email}
                  {request.whatsapp ? ` · ${request.whatsapp}` : ''}
                </p>
                <p className="mt-0.5 text-[11px] text-[#465b76]">
                  {types[request.agent_type]?.label || request.agent_type}
                  {request.agency ? ` · ${request.agency}` : ''}
                </p>
                <p className="mt-0.5 text-[11px] text-[#7a8ba3]">
                  {formatDate(request.created_at)} · {request.documents?.length || 0} docs
                  {request.country ? ` · ${request.country}` : ''}
                </p>
                <div className="mt-2">
                  <button type="button" className={`${button} min-h-8`} onClick={() => open(request)}>
                    <Eye className="size-3.5" />
                    {request.status === 'pending' ? 'Review' : 'View'}
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div role="region" aria-label="Agent applications table" tabIndex={0} className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f4f8fd] text-[#465b76]">
                <tr>
                  {['Applicant', 'Phone', 'Category', 'Coverage', 'Submitted', 'Docs', 'Status', 'Action'].map((h) => (
                    <th key={h} scope="col" className="whitespace-nowrap px-3 py-2.5 text-xs font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((request) => (
                  <tr key={request.id} className="border-t border-[#eef2f8] hover:bg-[#f8fbff]">
                    <td className="min-w-48 px-3 py-2.5">
                      <p className="font-semibold text-[#142a49]">{request.name}</p>
                      <p className="break-all text-xs text-[#52647b]">{request.email}</p>
                      {request.agency ? <p className="mt-0.5 text-[11px] text-[#7a8ba3]">{request.agency}</p> : null}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-[#465b76]">{request.whatsapp || '—'}</td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      <span
                        className={`inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                          types[request.agent_type]?.color || 'bg-[#f0f4fa] text-[#52647b]'
                        }`}
                      >
                        {types[request.agent_type]?.label || request.agent_type}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-[#465b76]">{request.country || '—'}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-[#465b76]">{formatDate(request.created_at)}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-[#465b76]">{request.documents?.length || 0}</td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      <span className={`inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-semibold capitalize ${statusClass(request.status)}`}>
                        {request.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <button type="button" className={button} onClick={() => open(request)}>
                        <Eye className="size-3.5" />
                        {request.status === 'pending' ? 'Review' : 'View'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p role="status" className="p-4 text-sm text-[#52647b]">
          {term || type
            ? 'No applications match the current filters.'
            : `No ${status} applications.`}
        </p>
      )}

      {current && !current.error && current.total > 0 ? (
        <div className="flex items-center justify-between gap-2 border-t border-[#e0e9f7] px-4 py-3">
          <p role="status" className="text-sm text-[#52647b]">
            {current.total} {status} · Page {page} of {totalPages}
            {term || type ? ` · showing ${rows.length} on this page` : ''}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Previous page"
              className={button}
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Next page"
              className={button}
              disabled={page * 20 >= current.total}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      ) : null}

      <dialog
        ref={dialog}
        aria-labelledby="application-title"
        onCancel={(event) => {
          if (busy) event.preventDefault();
        }}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-3xl overflow-auto rounded-2xl border border-[#dce7f6] bg-white p-0 shadow-2xl backdrop:bg-[#102647]/55"
      >
        {selected ? (
          <>
            <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#e0e9f7] bg-white p-4 sm:px-5">
              <div className="min-w-0">
                <h2 id="application-title" className="truncate text-lg font-semibold text-[#142a49]">
                  {selected.name}
                </h2>
                <p className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-[#52647b]">
                  <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold capitalize ${statusClass(selected.status)}`}>
                    {selected.status}
                  </span>
                  <span>{types[selected.agent_type]?.label || selected.agent_type}</span>
                  <span className="text-[#9bb0c9]">·</span>
                  <span>{formatDateTime(selected.created_at)}</span>
                </p>
              </div>
              <button
                type="button"
                autoFocus
                aria-label="Close application"
                disabled={busy}
                className={button}
                onClick={() => dialog.current?.close()}
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </header>

            <div className="space-y-5 p-4 sm:p-5">
              <dl className="grid gap-2 sm:grid-cols-2">
                {[
                  ['Business', selected.agency],
                  ['Email', selected.email],
                  ['Contact number', selected.whatsapp],
                  ['Destination', selected.country],
                  ['Issuing authority', selected.authority],
                  ['Licence or reference', selected.license_number],
                  ['GSTIN', selected.gstin],
                  ['Notes from applicant', selected.notes],
                  ['Decision note', selected.decision_note],
                  ['Agent ID', selected.approved_agent_id],
                  ['Reviewed', selected.reviewed_at ? formatDateTime(selected.reviewed_at) : ''],
                ]
                  .filter(([, value]) => value)
                  .map(([label, value]) => (
                    <div key={label} className="min-w-0 rounded-xl border border-[#eef2f8] bg-[#fafcff] p-3">
                      <dt className="text-[11px] text-[#52647b]">{label}</dt>
                      <dd className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold text-[#142a49]">
                        {value}
                      </dd>
                    </div>
                  ))}
              </dl>

              <section>
                <h3 className="mb-2 text-sm font-semibold text-[#142a49]">Supporting documents</h3>
                {selected.documents?.length ? (
                  <div className="grid gap-3 sm:grid-cols-3">
                    {selected.documents.map(({ kind, mime_type: mime }) => {
                      const href = `/api/admin/agent-requests/${encodeURIComponent(selected.id)}/documents/${encodeURIComponent(kind)}`;
                      const label = documentLabels[kind] || kind;
                      return (
                        <a
                          key={kind}
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          className="overflow-hidden rounded-xl border border-[#dce7f6] bg-white text-sm font-semibold text-[#0847BA] hover:border-[#0847BA]"
                        >
                          {String(mime || '').startsWith('image/') ? (
                            <img src={href} alt={label} className="h-28 w-full bg-[#f3f7fd] object-contain" />
                          ) : (
                            <span className="grid h-28 place-items-center bg-[#f3f7fd]">
                              <FileText aria-hidden="true" className="size-7" />
                            </span>
                          )}
                          <span className="flex items-center justify-between gap-1 p-2.5">
                            {label}
                            <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                          </span>
                        </a>
                      );
                    })}
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-[#dce7f6] bg-[#fafcff] p-4 text-sm text-[#7a8ba3]">
                    No documents uploaded.
                  </p>
                )}
              </section>

              {selected.status === 'pending' ? (
                <>
                  <label className="block text-sm font-semibold text-[#344e70]">
                    Review note <span className="font-normal text-[#7a8ba3]">(optional)</span>
                    <textarea
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      maxLength={500}
                      rows={2}
                      className="mt-1 w-full rounded-xl border border-[#dce7f6] bg-[#f8fbff] px-3 py-2 text-sm focus:border-[#0847BA] focus:outline-none"
                    />
                  </label>
                  {reviewError ? (
                    <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">
                      {reviewError}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap justify-end gap-2 border-t border-[#eef2f8] pt-4">
                    <button
                      type="button"
                      disabled={busy}
                      className={`${button} min-h-10 px-3 text-rose-700 enabled:hover:bg-rose-50`}
                      onClick={() => decide('reject')}
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      className="btn-brand-blue inline-flex min-h-10 cursor-pointer items-center rounded-xl px-4 text-sm font-semibold text-white disabled:opacity-50"
                      onClick={() => decide('approve')}
                    >
                      {busy ? 'Saving…' : 'Approve & create agent'}
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          </>
        ) : null}
      </dialog>
    </section>
  );
}
