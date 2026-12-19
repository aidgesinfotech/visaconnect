import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Search,
  Briefcase,
  ClipboardCheck,
  Download,
  Globe2,
  Users,
  Wallet,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import PortalBarChart from './PortalBarChart';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const number = new Intl.NumberFormat('en-IN');

const SERVICE_LABELS = {
  visa: 'Visa consultants',
  student_loan: 'Student loan',
  passport: 'Passport',
  flight_ticket: 'Flight tickets',
  visa_verifier: 'Visa verifiers',
  legal_advisor: 'Legal advisors',
};

const VIEWS = [
  { id: 'agents', label: 'Agents', icon: Briefcase },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'coverage', label: 'Coverage', icon: Globe2 },
  { id: 'payments', label: 'Payments', icon: Wallet, dated: true },
  { id: 'reviews', label: 'Visa reviews', icon: ClipboardCheck, dated: true },
  { id: 'audit', label: 'Audit activity', icon: Activity, dated: true },
];

const PERIODS = [
  { value: 'all', label: 'All time' },
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
];

const sum = (rows, key) => rows.reduce((total, row) => total + (Number(row[key]) || 0), 0);
const display = (value) => String(value || 'Unspecified').replaceAll('_', ' ').replace(/^./, (letter) => letter.toUpperCase());

function formatStamp(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function group(rows, getKey) {
  const groups = new Map();
  for (const row of rows) {
    const key = getKey(row) || 'Unspecified';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  return [...groups].sort(([left], [right]) => left.localeCompare(right));
}

function distribution(rows, getKey) {
  return group(rows, getKey)
    .map(([label, items]) => ({ label, value: items.length }))
    .sort((left, right) => right.value - left.value);
}

function inPeriod(stamp, days) {
  if (!days) return true;
  if (!stamp) return false;
  const parsed = Date.parse(stamp);
  if (Number.isNaN(parsed)) return false;
  const dayLength = 86_400_000;
  const today = Math.floor(Date.now() / dayLength);
  const firstDay = today - days + 1;
  return Math.floor(parsed / dayLength) >= firstDay;
}

function makeReport(id, data, days) {
  const {
    agents = [],
    customers = [],
    countries = [],
    logs = [],
    captures = [],
    visaReviews = [],
    passDays = [],
  } = data || {};

  const countryNames = new Map(countries.map((country) => [country.id, country.name]));
  const countryName = (row) => countryNames.get(row.countryId) || row.countryId || 'Unspecified';
  const snapshot = 'Live snapshot from the current admin database.';

  if (id === 'agents') {
    const categories = Object.entries(SERVICE_LABELS).map(([type, label]) => {
      const members = agents.filter((agent) => agent.agentType === type);
      const active = members.filter((agent) => agent.agentType !== 'visa_verifier' && agent.subscriptionStatus === 'active').length;
      return {
        label,
        registered: members.length,
        billing: type === 'visa_verifier' ? 'Per application' : 'Monthly',
        active,
      };
    });
    const activeSubs = agents.filter((a) => a.agentType !== 'visa_verifier' && a.subscriptionStatus === 'active').length;
    return {
      description: snapshot,
      metrics: [
        { label: 'Registered agents', value: agents.length },
        { label: 'Active memberships', value: activeSubs },
        { label: 'Visa verifiers', value: agents.filter((a) => a.agentType === 'visa_verifier').length },
      ],
      charts: [
        ['Agents by service', categories.map(({ label, registered }) => ({ label, value: registered }))],
        ['Active memberships by service', categories
          .filter(({ billing }) => billing === 'Monthly')
          .map(({ label, active, registered }) => ({ label, value: active, total: registered }))],
      ],
      table: {
        title: 'Service breakdown',
        columns: ['Service', 'Registered', 'Billing', 'Active memberships'],
        rows: categories.map(({ label, registered, billing, active }) => [label, registered, billing, active]),
      },
    };
  }

  if (id === 'customers') {
    const statuses = distribution(customers, (customer) => display(customer.verificationStatus));
    const destinations = distribution(
      customers,
      (customer) => customer.selectedCountryId && countryName({ countryId: customer.selectedCountryId }),
    ).filter(({ label }) => label !== 'Unspecified');
    return {
      description: snapshot,
      metrics: [
        { label: 'Registered customers', value: customers.length },
        { label: 'Verified', value: customers.filter((c) => c.verificationStatus === 'verified').length },
        { label: 'Pending review', value: customers.filter((c) => c.verificationStatus === 'pending').length },
      ],
      charts: [
        ['Verification status', statuses],
        ['Top selected destinations', destinations.slice(0, 8)],
      ],
      table: {
        title: 'Customer verification',
        columns: ['Status', 'Customers'],
        rows: statuses.map(({ label, value }) => [label, value]),
      },
    };
  }

  if (id === 'coverage') {
    const open = countries.filter((country) => country.hasActiveAgents).length;
    return {
      description: snapshot,
      metrics: [
        { label: 'Countries listed', value: countries.length },
        { label: 'Open destinations', value: open },
        { label: 'Locked destinations', value: Math.max(0, countries.length - open) },
      ],
      charts: [
        [
          'Open destinations by region',
          group(countries, (c) => c.region || 'Other').map(([label, items]) => ({
            label,
            value: items.filter((c) => c.hasActiveAgents).length,
            total: items.length,
          })),
        ],
      ],
      table: {
        title: 'Country availability',
        columns: ['Country', 'Region', 'Access', 'Active visa agents'],
        rows: countries.map((c) => [
          c.name,
          c.region || '—',
          c.hasActiveAgents ? 'Open' : 'Locked',
          Number(c.activeAgentCount) || 0,
        ]),
      },
    };
  }

  if (id === 'payments') {
    const rows = captures.filter((row) => inPeriod(row.paidOn, days));
    const live = rows.filter((row) => row.mode === 'Live');
    const test = rows.filter((row) => row.mode === 'Test');
    const products = {
      pass: 'Customer passes',
      membership: 'Agent memberships',
      verification: 'Visa reviews',
    };
    const breakdown = Object.entries(products).map(([purpose, label]) => {
      const captured = live.filter((row) => row.purpose === purpose);
      const testing = test.filter((row) => row.purpose === purpose);
      return {
        label,
        livePayments: sum(captured, 'payments'),
        liveAmount: sum(captured, 'amount'),
        testPayments: sum(testing, 'payments'),
        testAmount: sum(testing, 'amount'),
      };
    });
    const passRevenue = passDays
      .filter((row) => {
        if (!days) return true;
        const firstDay = Math.floor(Date.now() / 86_400_000) - days + 1;
        return Number(row.dayUtc) >= firstDay;
      })
      .reduce((total, row) => total + (Number(row.amount) || 0), 0);

    return {
      description: 'Razorpay captures split by live vs test mode for the selected period.',
      metrics: [
        { label: 'Live payments', value: sum(live, 'payments') },
        { label: 'Live captured', value: money.format(sum(live, 'amount')) },
        { label: 'Pass ledger (INR)', value: money.format(passRevenue) },
      ],
      charts: [
        ['Live payments by product', breakdown.map(({ label, livePayments }) => ({ label, value: livePayments }))],
        ['Live amount by product', breakdown.map(({ label, liveAmount }) => ({ label, value: liveAmount }))],
      ],
      table: {
        title: 'Payment breakdown',
        columns: ['Product', 'Live payments', 'Live amount', 'Test payments', 'Test amount'],
        rows: breakdown.map(({ label, livePayments, liveAmount, testPayments, testAmount }) => [
          label,
          livePayments,
          money.format(liveAmount),
          testPayments,
          money.format(testAmount),
        ]),
      },
    };
  }

  if (id === 'reviews') {
    const rows = visaReviews.filter((row) => inPeriod(row.createdAt, days));
    const reviewed = rows.filter((row) => row.reviewed).length;
    const awaiting = rows.length - reviewed;
    const revenue = sum(rows, 'amount');
    return {
      description: 'Visa verification applications submitted in the selected period.',
      metrics: [
        { label: 'Applications', value: rows.length },
        { label: 'Reviewed', value: reviewed },
        { label: 'Awaiting review', value: awaiting },
      ],
      charts: [
        ['Review status', [
          { label: 'Reviewed', value: reviewed },
          { label: 'Awaiting review', value: awaiting },
        ]],
        ['Fee captured by destination', group(rows, countryName)
          .map(([label, items]) => ({ label, value: sum(items, 'amount') }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 8)],
      ],
      table: {
        title: 'Applications by destination',
        columns: ['Destination', 'Submitted', 'Reviewed', 'Awaiting', 'Fees (INR)'],
        rows: group(rows, countryName).map(([label, items]) => {
          const complete = items.filter((row) => row.reviewed).length;
          return [label, items.length, complete, items.length - complete, money.format(sum(items, 'amount'))];
        }),
        footnote: revenue ? `Period fee total: ${money.format(revenue)}` : null,
      },
    };
  }

  const rows = logs.filter((log) => inPeriod(log.createdAtUtc, days));
  const types = distribution(rows, (log) => display(log.type));
  return {
    description: 'Recent platform activity events for the selected period (latest 80 stored).',
    metrics: [
      { label: 'Events shown', value: rows.length },
      { label: 'Event types', value: types.length },
      { label: 'Most common', value: types[0]?.label || '—' },
    ],
    charts: [['Events by type', types]],
    table: {
      title: 'Recorded events',
      columns: ['Time', 'Category', 'Event', 'Detail'],
      rows: rows.map((log) => [
        formatStamp(log.createdAtUtc),
        display(log.type),
        log.title || '—',
        log.detail || '—',
      ]),
    },
  };
}

function exportCsv(id, period, columns, rows) {
  const csv = [columns, ...rows]
    .map((row) =>
      row
        .map((value) => {
          let cell = String(value ?? '');
          if (typeof value === 'string' && /^[\s\uFEFF]*[=+@-]/.test(cell)) cell = `'${cell}`;
          return `"${cell.replaceAll('"', '""')}"`;
        })
        .join(','),
    )
    .join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `visaigo-${id}-${period}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function AdminReports({ data }) {
  const [params, setParams] = useSearchParams();
  const view = VIEWS.find(({ id }) => id === params.get('report')) || VIEWS[0];
  const period = PERIODS.some(({ value }) => value === params.get('period')) ? params.get('period') : 'all';
  const days = period === 'all' ? null : Number(period);
  const report = useMemo(() => makeReport(view.id, data, days), [view.id, data, days]);
  const Icon = view.icon;
  const periodLabel = PERIODS.find(({ value }) => value === period)?.label || 'All time';

  function setReport(nextView, nextPeriod = period) {
    setParams({ report: nextView, period: nextPeriod });
  }

  return (
    <div className="space-y-3">
      <section className="overflow-hidden rounded-xl border border-[#e3ebf7] bg-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 p-3.5 sm:p-4">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#0847BA] text-white">
              <Icon aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#FE9203] uppercase">Reports</p>
              <h2 className="text-lg font-semibold tracking-tight text-[#142a49] sm:text-xl">{view.label}</h2>
              <p className="mt-0.5 text-sm leading-relaxed text-[#52647b]">{report.description}</p>
              {view.dated ? (
                <p className="mt-1 text-[11px] font-medium text-[#7a8ba3]">Period: {periodLabel}</p>
              ) : (
                <p className="mt-1 text-[11px] font-medium text-[#7a8ba3]">Scope: current live snapshot</p>
              )}
            </div>
          </div>

          {view.dated ? (
            <label className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#d4e2f5] bg-[#f8fbff] px-3 text-sm font-semibold text-[#344e70]">
              <CalendarDays aria-hidden="true" className="size-3.5 text-[#0847BA]" />
              <span className="sr-only">Reporting period</span>
              <select
                value={period}
                onChange={(event) => setReport(view.id, event.target.value)}
                className="min-h-8 cursor-pointer bg-transparent text-sm outline-none"
              >
                {PERIODS.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
          ) : null}
        </div>

        <nav aria-label="Report views" className="flex gap-1 overflow-x-auto border-t border-[#e8eef8] bg-[#f8fbff] p-2">
          {VIEWS.map(({ id, label, icon: ViewIcon }) => (
            <button
              key={id}
              type="button"
              aria-current={view.id === id ? 'page' : undefined}
              onClick={() => setReport(id)}
              className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold text-[#465b76] transition hover:bg-white aria-[current=page]:bg-[#0847BA] aria-[current=page]:text-white"
            >
              <ViewIcon aria-hidden="true" className="size-3.5 shrink-0" />
              {label}
            </button>
          ))}
        </nav>
      </section>

      <dl className="grid gap-2 sm:grid-cols-3">
        {report.metrics.map(({ label, value }) => (
          <div key={label} className="rounded-xl border border-[#e3ebf7] bg-white p-3.5 shadow-sm">
            <dt className="text-[11px] font-semibold tracking-wide text-[#7a8ba3] uppercase">{label}</dt>
            <dd className="mt-1.5 text-2xl font-semibold tracking-tight text-[#142a49] tabular-nums">
              {typeof value === 'number' ? number.format(value) : value}
            </dd>
          </div>
        ))}
      </dl>

      <div className={`grid gap-3 ${report.charts.length > 1 ? 'xl:grid-cols-2' : ''}`}>
        {report.charts.map(([title, chartRows]) => (
          <PortalBarChart key={title} title={title} rows={chartRows} emptyText="No data in this period." />
        ))}
      </div>

      <ReportTable
        key={`${view.id}:${period}`}
        view={view}
        period={period}
        table={report.table}
      />
    </div>
  );
}

const pageSize = 15;
const tableButton =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#dce7f6] bg-white px-3 text-sm font-semibold text-[#0847BA] enabled:cursor-pointer enabled:hover:bg-[#edf4ff] disabled:opacity-45';
const compare = new Intl.Collator('en-IN', { numeric: true, sensitivity: 'base' }).compare;

function ReportTable({ view, period, table }) {
  const { title, columns, rows, footnote } = table;
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(0);
  const term = query.trim().toLowerCase();

  const matches = useMemo(() => {
    const filtered = rows.filter((row) => !term || row.some((cell) => String(cell ?? '').toLowerCase().includes(term)));
    if (!sort) return filtered;
    return [...filtered].sort(
      (left, right) => compare(String(left[sort.column] ?? ''), String(right[sort.column] ?? '')) * sort.direction,
    );
  }, [rows, term, sort]);

  const lastPage = Math.max(0, Math.ceil(matches.length / pageSize) - 1);
  const currentPage = Math.min(page, lastPage);
  const start = currentPage * pageSize;
  const end = Math.min(start + pageSize, matches.length);
  const exportPeriod = view.dated ? period : 'snapshot';

  return (
    <section aria-labelledby="report-table-title" className="overflow-hidden rounded-xl border border-[#e3ebf7] bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef2f8] px-4 py-3.5">
        <div className="min-w-0">
          <h3 id="report-table-title" className="font-semibold text-[#142a49]">{title}</h3>
          {footnote ? <p className="mt-0.5 text-xs text-[#7a8ba3]">{footnote}</p> : null}
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <label className="flex min-w-[11rem] flex-1 items-center gap-2 rounded-lg border border-[#dce7f6] bg-[#f7faff] px-3 focus-within:border-[#0847BA] sm:flex-none">
            <Search aria-hidden="true" className="size-4 shrink-0 text-[#0847BA]" />
            <input
              type="search"
              aria-label="Search report table"
              placeholder="Search table"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(0);
              }}
              className="min-h-10 w-full min-w-0 bg-transparent text-sm outline-none"
            />
          </label>
          <button
            type="button"
            disabled={!matches.length}
            onClick={() => exportCsv(view.id, exportPeriod, columns, matches)}
            className={tableButton}
          >
            <Download aria-hidden="true" className="size-4" /> Export CSV
          </button>
        </div>
      </div>

      {matches.length > 0 ? (
        <div tabIndex={0} role="region" aria-label={title} className="overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0847BA]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead className="bg-[#f4f8fd] text-[#344e70]">
              <tr>
                {columns.map((column, index) => {
                  const direction = sort?.column === index ? sort.direction : 0;
                  const SortIcon = direction === 1 ? ArrowUp : direction === -1 ? ArrowDown : ArrowUpDown;
                  return (
                    <th key={column} scope="col" aria-sort={direction === 1 ? 'ascending' : direction === -1 ? 'descending' : undefined}>
                      <button
                        type="button"
                        onClick={() => {
                          setSort({ column: index, direction: direction === 1 ? -1 : 1 });
                          setPage(0);
                        }}
                        className="flex min-h-11 w-full cursor-pointer items-center gap-2 whitespace-nowrap px-4 font-semibold hover:bg-[#e8f0fb]"
                      >
                        {column}
                        <SortIcon aria-hidden="true" className="size-3.5 shrink-0 opacity-70" />
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {matches.slice(start, start + pageSize).map((row, index) => (
                <tr key={`${start + index}-${row[0]}`} className="border-t border-[#eef2f8] even:bg-[#fafcff] hover:bg-[#f3f8ff]">
                  {row.map((cell, column) => (
                    <td key={`${columns[column]}-${column}`} className="max-w-[18rem] truncate px-4 py-2.5 text-[#344e70] tabular-nums">
                      {cell ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="px-4 py-8 text-center text-sm text-[#52647b]">
          {term ? 'No rows match your search.' : 'No records for this report yet.'}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eef2f8] px-4 py-3">
        <p role="status" className="text-sm tabular-nums text-[#52647b]">
          {matches.length ? `${start + 1}–${end} of ${number.format(matches.length)} rows` : '0 rows'}
        </p>
        {lastPage > 0 ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage === 0}
              onClick={() => setPage(currentPage - 1)}
              className={tableButton}
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>
            <span className="min-w-14 text-center text-xs font-semibold tabular-nums text-[#52647b]">
              {currentPage + 1} / {lastPage + 1}
            </span>
            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage === lastPage}
              onClick={() => setPage(currentPage + 1)}
              className={tableButton}
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
