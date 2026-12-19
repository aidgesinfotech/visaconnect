import { Activity, CreditCard, Globe2, Users, Wallet } from 'lucide-react';
import PortalBarChart from './PortalBarChart';
import { PortalMetrics } from './PortalOverview';

const labels = {
  visa: 'Visa',
  student_loan: 'Student loan',
  passport: 'Passport',
  flight_ticket: 'Flight',
  visa_verifier: 'Verifier',
  legal_advisor: 'Legal',
};

function Ring({ label, value, total, tone = '#0847BA' }) {
  const safeTotal = Math.max(total, 1);
  const pct = Math.min(100, Math.round((value / safeTotal) * 100));
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#e3ebf7] bg-white p-3.5">
      <div
        aria-hidden="true"
        className="grid size-14 shrink-0 place-items-center rounded-full"
        style={{ background: `conic-gradient(${tone} ${pct}%, #e8eef8 0)` }}
      >
        <span className="grid size-10 place-items-center rounded-full bg-white text-xs font-semibold tabular-nums text-[#142a49]">{pct}%</span>
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-[#52647b]">{label}</p>
        <p className="mt-0.5 text-lg font-semibold tabular-nums text-[#142a49]">{value.toLocaleString('en-IN')} <span className="text-xs font-medium text-[#8a97ab]">/ {total.toLocaleString('en-IN')}</span></p>
      </div>
    </div>
  );
}

export default function AdminAnalytics({ data }) {
  const { agents = [], agentPlans = [], customers = [], countries = [], logs = [], captures = [], visaReviews = [], billing } = data || {};
  const activeSubs = agents.filter((a) => a.agentType !== 'visa_verifier' && a.subscriptionStatus === 'active');
  const openCountries = countries.filter((c) => c.hasActiveAgents).length;
  const verified = customers.filter((c) => c.verificationStatus === 'verified').length;
  const pending = customers.filter((c) => c.verificationStatus === 'pending').length;
  const liveCaptures = captures.filter((c) => c.mode === 'Live');
  const liveAmount = liveCaptures.reduce((sum, row) => sum + (row.amount || 0), 0);
  const reviewed = visaReviews.filter((r) => r.reviewed).length;
  const byType = Object.entries(labels).map(([type, label]) => ({
    label,
    value: activeSubs.filter((a) => a.agentType === type).length,
    total: agents.filter((a) => a.agentType === type).length,
  }));
  const regions = [...new Map(countries.map((c) => [c.region, true])).keys()].map((region) => {
    const items = countries.filter((c) => c.region === region);
    return { label: region || 'Other', value: items.filter((c) => c.hasActiveAgents).length, total: items.length };
  }).sort((a, b) => b.value - a.value).slice(0, 8);
  const eventTypes = [...logs.reduce((map, log) => {
    const key = String(log.type || 'other').replaceAll('_', ' ');
    map.set(key, (map.get(key) || 0) + 1);
    return map;
  }, new Map())].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 8);

  return (
    <div className="space-y-3">
      <PortalMetrics items={[
        { label: 'Active memberships', value: activeSubs.length, detail: `${agents.length} total agents`, icon: Users },
        { label: 'Live captured', value: `₹${liveAmount.toLocaleString('en-IN')}`, detail: `${liveCaptures.length} live payments`, icon: Wallet },
        { label: 'Open destinations', value: `${openCountries} / ${countries.length}`, detail: 'With active visa consultants', icon: Globe2 },
        { label: 'Customer pass', value: `₹${billing?.passFeeInr?.toLocaleString('en-IN') || 0}`, detail: `${Math.max(1, Number(billing?.passDays) || 1)} day access window`, icon: CreditCard },
      ]} />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Ring label="Verified customers" value={verified} total={customers.length || 1} />
        <Ring label="Pending KYC" value={pending} total={customers.length || 1} tone="#FE9203" />
        <Ring label="Visa reviews done" value={reviewed} total={visaReviews.length || 1} tone="#0f7a3f" />
        <Ring label="Destination coverage" value={openCountries} total={countries.length || 1} tone="#5b6cff" />
      </div>

      <div className="grid gap-3 xl:grid-cols-2">
        <PortalBarChart title="Active agents by category" description="Active memberships versus registered agents." rows={byType.filter((row) => row.total > 0)} />
        <PortalBarChart title="Open destinations by region" description="Countries with at least one active visa consultant." rows={regions} />
        <PortalBarChart title="Recent audit mix" description="Latest recorded admin and system events." rows={eventTypes} emptyText="No audit events yet." />
        <PortalBarChart
          title="Customer verification"
          description="Identity review status across registered customers."
          rows={[
            { label: 'Verified', value: verified },
            { label: 'Pending', value: pending },
            { label: 'Other', value: Math.max(0, customers.length - verified - pending) },
          ]}
          emptyText="No customers yet."
        />
      </div>

      <section className="rounded-xl border border-[#e3ebf7] bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Activity aria-hidden="true" className="size-4 text-[#0847BA]" />
          <h2 className="text-sm font-semibold text-[#142a49]">Plan catalogue snapshot</h2>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {agentPlans.map((plan) => (
            <div key={plan.agentType} className="rounded-lg border border-[#e8eef8] bg-[#f8fbff] px-3 py-2.5">
              <p className="text-xs font-semibold text-[#0847BA]">{plan.displayName}</p>
              <p className="mt-1 text-sm font-semibold tabular-nums text-[#142a49]">
                {plan.agentType === 'visa_verifier'
                  ? 'Per-application fee'
                  : `From ₹${Math.min(...(plan.terms || [{ feeInr: plan.monthlyFeeInr || 0 }]).map((t) => t.feeInr)).toLocaleString('en-IN')}`}
              </p>
              <p className="mt-0.5 text-[11px] text-[#52647b]">
                {agents.filter((a) => a.agentType === plan.agentType).length} registered
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
