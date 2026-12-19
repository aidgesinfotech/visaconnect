import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdminReports from '../components/AdminReports';
import AdminAnalytics from '../components/AdminAnalytics';
import PortalWorkspace from '../components/PortalWorkspace';
import PanelLoader from '../components/PanelLoader';
import { AgentPlans, CustomerPlans, PaymentSettings } from '../components/AdminBilling';
import AdminAgentRequests from '../components/AdminAgentRequests';
import AdminGoogleLogin from '../components/AdminGoogleLogin';
import AdminAiConfig from '../components/AdminAiConfig';
import AdminVisaVerifyApi from '../components/AdminVisaVerifyApi';
import AdminCustomers from '../components/AdminCustomers';
import AdminAgents from '../components/AdminAgents';
import AdminCountries from '../components/AdminCountries';
import PortalBarChart from '../components/PortalBarChart';
import { PortalIntro, PortalMetrics } from '../components/PortalOverview';
import {
  Activity,
  BarChart3,
  Bot,
  Briefcase,
  Clock,
  CreditCard,
  ClipboardList,
  Eye,
  EyeOff,
  Globe2,
  Landmark,
  LayoutDashboard,
  LineChart,
  Lock,
  Mail,
  MessageSquare,
  Plane,
  RefreshCw,
  Settings,
  ShieldCheck,
  TrendingUp,
  UploadCloud,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import PortalSplitAuth from '../components/PortalSplitAuth';
import ChatShell from '../components/chat/ChatShell';

const AGENT_TYPE_LABELS = {
  visa: { label: 'Visa Consultant', color: 'bg-[#eaf1ff] text-[#0847BA]', icon: Globe2 },
  student_loan: { label: 'Student Loan', color: 'bg-emerald-50 text-emerald-700', icon: Landmark },
  passport: { label: 'Passport Desk', color: 'bg-orange-50 text-[#FE9203]', icon: ShieldCheck },
  flight_ticket: { label: 'Flight Tickets', color: 'bg-purple-50 text-purple-700', icon: Plane },
  visa_verifier: { label: 'Visa Verifier', color: 'bg-blue-50 text-blue-700', icon: ShieldCheck },
  legal_advisor: { label: 'Legal Advisor', color: 'bg-indigo-50 text-indigo-700', icon: Landmark },
};

export default function AdminPortal() {
  const {
    isAdminLoggedIn,
    adminLoading,
    loginAdminWithCredentials,
    logoutAdmin,
    refreshAdminOverview,
    adminOverview,
    uploadFileToServer,
    adminManageAgent,
    saveBilling,
    saveAgentPlan,
    readPaymentSettings,
    readGoogleSettings,
    saveGoogleSettings,
    readAiSettings,
    saveAiSettings,
    readVisaVerifySettings,
    saveVisaVerifySettings,
    savePaymentSettings,
    readAgentSubscription,
    readAgentRequests,
    reviewAgentRequest,
    adminManageCustomer,
    adminUpdateSiteSettings,
    adminFetch,
    billing,
    showToast,
  } = useDemo();

  const { agents = [], agentPlans = [], customers = [], countries = [], logs = [], siteSettings } = adminOverview ?? {};

  const [selectedTab, setSelectedTab] = useState('overview');
  const [params, setParams] = useSearchParams();
  const activeTab = params.has('report') ? 'reports' : selectedTab;

  function selectTab(tab) {
    if (tab === 'reports') {
      if (!params.has('report')) setParams({ report: 'agents' });
      return;
    }
    setSelectedTab(tab);
    if (params.has('report')) {
      const next = new URLSearchParams(params);
      next.delete('report');
      next.delete('period');
      setParams(next);
    }
  }
  // Site Brand, Logo, Business Details & Social Settings Draft
  const [settingsDraft, setSettingsDraft] = useState(null);
  const currentSettingsDraft = settingsDraft || siteSettings || {};
  const [logoUploading, setLogoUploading] = useState(false);



  // Auth form
  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [adminPassInput, setAdminPassInput] = useState('');
  const [showAdminKey, setShowAdminKey] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [signInError, setSignInError] = useState('');

  // Live Analytics
  const activeSubscribedAgents = agents.filter((a) => a.agentType !== 'visa_verifier' && a.subscriptionStatus === 'active');
  const liveMRR = activeSubscribedAgents.reduce(
    (sum, a) => sum + (Number(a.subscriptionFeeInr) || 0),
    0
  );
  const customerPassRevenueInr = (adminOverview?.passDays ?? []).reduce((total, row) => total + row.amount, 0);
  const unverifiedCustomersCount = customers.filter((c) => c.verificationStatus !== 'verified').length;
  const openCountriesCount = countries.filter((c) => c.hasActiveAgents).length;

  // --- ADMIN LOGIN ---
  if (adminLoading && !isAdminLoggedIn) {
    return <PanelLoader label="Loading admin workspace" />;
  }
  if (!isAdminLoggedIn) {
    return (
      <PortalSplitAuth
        eyebrow="YOUR PLATFORM. YOUR GOVERNANCE. YOUR ANALYTICS."
        heroImage="/images/login-admin.jpg"
        heroAlt="VISAIGO Operations Console"
        headline={
          <>
            Control operations.
            <br />
            Manage <span className="text-[#FE9203]">every category.</span>
          </>
        }
        description="Manage agents, customer accounts, billing and destination coverage."
        badges={['Platform management']}
        formTitle="Admin Console"
        formSubtitle="Sign in to manage the VISAIGO platform."
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (signingIn) return;
            setSigningIn(true);
            setSignInError('');
            try {
              await loginAdminWithCredentials(adminEmailInput, adminPassInput);
              setAdminPassInput('');
              setShowAdminKey(false);
            } catch (error) {
              setSignInError(error.message);
            } finally {
              setSigningIn(false);
            }
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="admin-email" className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
              Admin Email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d6270]" />
              <input
                id="admin-email"
                autoComplete="username"
                type="email"
                required
                placeholder="admin@visaigo.com"
                value={adminEmailInput}
                onChange={(e) => setAdminEmailInput(e.target.value)}
                className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] py-3 pl-10 pr-4 text-sm text-[#0a0a0b] outline-none transition focus:border-[#0847BA] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d6270]" />
              <input
                id="admin-password"
                autoComplete="current-password"
                type={showAdminKey ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={adminPassInput}
                onChange={(e) => setAdminPassInput(e.target.value)}
                className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] py-3 pl-10 pr-11 text-sm text-[#0a0a0b] outline-none transition focus:border-[#0847BA] focus:bg-white"
              />
              <button
                type="button"
                aria-label={showAdminKey ? 'Hide password' : 'Show password'}
                onClick={() => setShowAdminKey(!showAdminKey)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5d6270] hover:text-[#0a0a0b] cursor-pointer"
              >
                {showAdminKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {signInError && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">{signInError}</p>}
          <button type="submit" disabled={signingIn} className="btn-brand-blue w-full rounded-[15px] py-3 text-sm font-medium cursor-pointer disabled:opacity-60">
            {signingIn ? 'Signing in…' : 'Sign in to Admin'}
          </button>
        </form>
      </PortalSplitAuth>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, section: 'Monitor' },
    { id: 'analytics', label: 'Analytics', icon: LineChart, section: 'Monitor' },
    { id: 'reports', label: 'Reports', icon: BarChart3, section: 'Monitor' },
    { id: 'activity', label: 'Activity', icon: Activity, section: 'Monitor' },
    { id: 'chats', label: 'Chats', icon: MessageSquare, section: 'Monitor' },
    { id: 'agent-requests', label: 'Agent Applications', shortLabel: 'Applications', icon: ClipboardList, badge: adminOverview?.pendingAgentRequests, section: 'People' },
    { id: 'agents', label: 'Agents', icon: Briefcase, section: 'People' },
    { id: 'customers', label: 'Customers', icon: UserCheck, badge: unverifiedCustomersCount || undefined, section: 'People' },
    { id: 'countries', label: 'Countries', icon: Globe2, section: 'Coverage' },
    { id: 'plans', label: 'Customer Plans', shortLabel: 'Plans', icon: CreditCard, section: 'Billing' },
    { id: 'agent-plans', label: 'Agent Plans', shortLabel: 'Agent $', icon: Briefcase, section: 'Billing' },
    { id: 'payment-settings', label: 'Payments', icon: Wallet, section: 'Billing' },
    { id: 'google-login', label: 'Google Login', shortLabel: 'Google', icon: Lock, section: 'Billing' },
    { id: 'ai-config', label: 'AI Config', shortLabel: 'AI', icon: Bot, section: 'Billing' },
    { id: 'visa-verify-api', label: 'Visa Verify API', shortLabel: 'Verify API', icon: ShieldCheck, section: 'Billing' },
    { id: 'settings', label: 'Settings', icon: Settings, section: 'System' },
  ];

  return (
    <PortalWorkspace
      title=""
      items={tabs}
      mobileItems={['overview', 'agents', 'customers', 'chats']}
      active={activeTab}
      onSelect={selectTab}
      onLogout={logoutAdmin}
      action={
        <button type="button" onClick={() => refreshAdminOverview().catch((error) => showToast(error.message, 'error'))} className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#d6e5fa] bg-[#edf4ff] px-2.5 text-xs font-semibold text-[#0847BA] hover:bg-[#e1edff] focus-visible:outline-2 focus-visible:outline-[#0847BA]" aria-label="Sync admin data">
          <RefreshCw aria-hidden="true" className="size-3.5" /> Sync
        </button>
      }
    >
        {activeTab === 'overview' && (
          <div className="space-y-3">
            <PortalIntro
              eyebrow="VISAIGO Operations"
              title="Platform at a glance"
              description="Subscriptions, destination coverage, and verification queues in one slim workspace."
              action={<button type="button" className="btn-brand-blue inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-semibold" onClick={() => selectTab('agents')}>Manage agents</button>}
              statLabel="Pending verification"
              statValue={unverifiedCustomersCount}
              statDetail="Awaiting auto passport verify"
              icon={Clock}
            />
            <PortalMetrics items={[
              { label: 'Agent MRR', value: `₹${liveMRR.toLocaleString('en-IN')}`, detail: `${activeSubscribedAgents.length} active memberships`, icon: Wallet },
              { label: 'Country passes', value: `₹${customerPassRevenueInr.toLocaleString('en-IN')}`, detail: 'Recorded pass purchases', icon: TrendingUp },
              { label: 'Coverage', value: `${openCountriesCount} / ${countries.length}`, detail: 'Open destinations', icon: Globe2 },
              { label: 'Customers', value: customers.length, detail: 'Registered accounts', icon: Users },
            ]} />
            <div className="grid gap-3 xl:grid-cols-2">
              <PortalBarChart
                title="Agent activity by category"
                description="Active subscriptions out of registered agents."
                rows={agentPlans.filter((plan) => plan.agentType !== 'visa_verifier').map((plan) => ({
                  label: plan.displayName,
                  value: activeSubscribedAgents.filter((agent) => agent.agentType === plan.agentType).length,
                  total: agents.filter((agent) => agent.agentType === plan.agentType).length,
                }))}
              />
              <PortalBarChart
                title="Destination coverage"
                rows={[
                  { label: 'Open destinations', value: openCountriesCount, total: countries.length },
                  { label: 'Awaiting consultants', value: countries.length - openCountriesCount, total: countries.length },
                ]}
              />
            </div>
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <div className="rounded-xl border border-[#e3ebf7] bg-white p-4 shadow-sm">
                <h2 className="text-sm font-semibold text-[#142a49]">Agent categories</h2>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {agentPlans.map((plan) => {
                    const meta = AGENT_TYPE_LABELS[plan.agentType] || AGENT_TYPE_LABELS.visa;
                    const count = agents.filter((a) => a.agentType === plan.agentType).length;
                    const activeCount = agents.filter((a) => a.agentType === plan.agentType && a.subscriptionStatus === 'active').length;
                    return (
                      <div key={plan.agentType} className="rounded-lg border border-[#e8eef8] bg-[#f8fbff] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${meta.color}`}>{plan.displayName}</span>
                          <span className="text-[11px] font-medium tabular-nums text-[#52647b]">
                            {plan.agentType === 'visa_verifier' ? 'Per app' : `₹${plan.monthlyFeeInr.toLocaleString('en-IN')}`}
                          </span>
                        </div>
                        <p className="mt-2 text-sm font-semibold text-[#142a49]">
                          {plan.agentType === 'visa_verifier' ? `${count} verifiers` : `${activeCount} / ${count} active`}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="rounded-xl border border-[#e3ebf7] bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#142a49]">Latest activity</h2>
                  <button type="button" onClick={() => selectTab('activity')} className="cursor-pointer text-xs font-semibold text-[#0847BA]">View all</button>
                </div>
                <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
                  {logs.length === 0 && <p className="rounded-lg bg-[#f5f8fd] p-3 text-sm text-[#52647b]">No recent activity.</p>}
                  {logs.slice(0, 8).map((l) => (
                    <div key={l.id} className="rounded-lg bg-[#f8fbff] px-3 py-2.5 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="font-semibold text-[#142a49]">{l.title}</span>
                        <span className="shrink-0 text-[10px] text-[#8a97ab]">{l.time}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#52647b]">{l.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && <AdminAnalytics data={adminOverview ?? {}} />}
        {activeTab === 'reports' && <AdminReports data={adminOverview ?? {}} />}

        {activeTab === 'chats' && (
          <div className="space-y-3">
            <PortalIntro
              eyebrow="Monitor"
              title="Chat history"
              description="Read-only transcripts across customers, agents, and destinations."
              icon={MessageSquare}
            />
            <ChatShell
              role="admin"
              listUrl="/api/admin/chat/threads"
              messagesUrl={(id) => `/api/admin/chat/threads/${id}/messages`}
              readOnly
              onNotify={showToast}
            />
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="rounded-xl border border-[#e3ebf7] bg-white p-3 shadow-sm sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-[#142a49] sm:text-base">Audit activity</h2>
                <p className="mt-0.5 text-xs text-[#52647b] sm:text-sm">Latest admin and platform events.</p>
              </div>
              <span className="shrink-0 rounded-md bg-[#edf4ff] px-2 py-1 text-[11px] font-semibold tabular-nums text-[#0847BA]">{logs.length}</span>
            </div>
            <div className="mt-3 space-y-1.5">
              {logs.length === 0 && <p className="rounded-lg bg-[#f5f8fd] p-3 text-sm text-[#52647b]">No activity yet.</p>}
              {logs.map((l) => (
                <div key={l.id} className="rounded-lg border border-[#eef2f8] bg-[#fafcff] px-2.5 py-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 text-[13px] font-semibold text-[#142a49]">{l.title}</p>
                    <span className="shrink-0 text-[10px] text-[#8a97ab]">{l.time}</span>
                  </div>
                  {l.detail ? <p className="mt-0.5 text-[11px] leading-relaxed text-[#52647b]">{l.detail}</p> : null}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'agent-requests' && <AdminAgentRequests
          types={AGENT_TYPE_LABELS} readRequests={readAgentRequests} reviewRequest={reviewAgentRequest} onNotify={showToast} />}

        {activeTab === 'agents' && (
          <AdminAgents
            agents={agents}
            countries={countries}
            types={AGENT_TYPE_LABELS}
            adminFetch={adminFetch}
            onManage={adminManageAgent}
            onNotify={showToast}
            onReadSubscription={readAgentSubscription}
          />
        )}

        {activeTab === 'plans' && (
          <CustomerPlans
            settings={{
              passFeeInr: adminOverview.billing?.passFeeInr ?? billing?.passFeeInr ?? 99,
              passDays:
                adminOverview.billing?.passDays
                ?? billing?.passDays
                ?? Math.max(1, Math.round(Number(adminOverview.billing?.passHours || billing?.passHours || 24) / 24)),
            }}
            onSave={saveBilling}
            onNotify={showToast}
          />
        )}
        {activeTab === 'agent-plans' && <AgentPlans plans={agentPlans} types={AGENT_TYPE_LABELS} onSave={saveAgentPlan} onNotify={showToast} />}
        {activeTab === 'payment-settings' && <PaymentSettings onRead={readPaymentSettings} onSave={savePaymentSettings} onNotify={showToast} />}
        {activeTab === 'google-login' && <AdminGoogleLogin onRead={readGoogleSettings} onSave={saveGoogleSettings} onNotify={showToast} />}
        {activeTab === 'ai-config' && <AdminAiConfig onRead={readAiSettings} onSave={saveAiSettings} onNotify={showToast} />}
        {activeTab === 'visa-verify-api' && (
          <AdminVisaVerifyApi onRead={readVisaVerifySettings} onSave={saveVisaVerifySettings} onNotify={showToast} />
        )}

        {activeTab === 'customers' && (
          <AdminCustomers
            customers={customers}
            countries={countries}
            adminFetch={adminFetch}
            onManage={adminManageCustomer}
            onNotify={showToast}
          />
        )}

        {activeTab === 'countries' && <AdminCountries countries={countries} agents={agents} />}

        {activeTab === 'settings' && (
          <div className="rounded-xl border border-[#e3ebf7] bg-white p-3 shadow-sm sm:p-4">
              <h2 className="text-sm font-semibold text-[#142a49] sm:text-base">
                Logo, business details & social
              </h2>
              <p className="mt-0.5 text-xs text-[#52647b] sm:text-sm">
                Updates reflect live across navbar, footer and contact surfaces.
              </p>

              <div className="mt-3 flex flex-col gap-3 rounded-xl border border-[#e7e8ec] bg-[#f9fafc] p-3 sm:flex-row sm:items-center">
                <img
                  src={currentSettingsDraft.logoUrl || '/logo.png'}
                  alt="Site Logo"
                  className="h-11 max-w-[140px] rounded-lg bg-white object-contain p-1.5 ring-1 ring-[#e7e8ec]"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap">
                  <label className="btn-brand-blue inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium">
                    <UploadCloud className="h-4 w-4" />
                    <span>{logoUploading ? 'Uploading…' : 'Upload logo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setLogoUploading(true);
                        try {
                          const up = await uploadFileToServer(file, 'branding', 'admin');
                          setSettingsDraft({ ...currentSettingsDraft, logoUrl: up.url });
                          showToast('Logo uploaded to storage! Click Save Settings to apply.');
                        } catch (err) {
                          showToast(err.message, 'error');
                        } finally {
                          setLogoUploading(false);
                        }
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    value={currentSettingsDraft.logoUrl || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...currentSettingsDraft, logoUrl: e.target.value })
                    }
                    placeholder="https://asset.sunkarseekho.com/..."
                    className="min-h-9 w-full min-w-0 flex-1 rounded-lg border border-[#e7e8ec] bg-white px-3 py-2 text-xs outline-none"
                  />
                </div>
              </div>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {[
                  ['brandName', 'Brand Name', 'text'],
                  ['tagline', 'Tagline', 'text'],
                  ['supportEmail', 'Support Email', 'email'],
                  ['supportPhone', 'Support Phone', 'text'],
                  ['whatsappNumber', 'Support phone / WhatsApp', 'text'],
                  ['officeAddress', 'Office Address', 'text'],
                ].map(([key, label, type]) => (
                  <div key={key}>
                    <label className="block text-[11px] font-medium text-[#5d6270]">{label}</label>
                    <input
                      type={type}
                      value={currentSettingsDraft[key] || ''}
                      onChange={(e) => setSettingsDraft({ ...currentSettingsDraft, [key]: e.target.value })}
                      className="mt-1 min-h-9 w-full rounded-lg border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs outline-none focus:border-[#0847BA]"
                    />
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#5d6270]">Footer Description</label>
                  <textarea
                    rows={2}
                    value={currentSettingsDraft.footerDescription || ''}
                    onChange={(e) => setSettingsDraft({ ...currentSettingsDraft, footerDescription: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs outline-none focus:border-[#0847BA]"
                  />
                </div>
              </div>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {[
                  ['socialInstagram', 'Instagram URL'],
                  ['socialLinkedin', 'LinkedIn URL'],
                  ['socialYoutube', 'YouTube URL'],
                  ['socialFacebook', 'Facebook / X URL'],
                ].map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-[11px] font-medium text-[#5d6270]">{label}</label>
                    <input
                      type="text"
                      value={currentSettingsDraft[key] || ''}
                      onChange={(e) => setSettingsDraft({ ...currentSettingsDraft, [key]: e.target.value })}
                      className="mt-1 min-h-9 w-full rounded-lg border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs outline-none"
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => adminUpdateSiteSettings(currentSettingsDraft)}
                className="btn-brand-blue mt-4 min-h-10 w-full cursor-pointer rounded-lg py-2.5 text-sm font-semibold"
              >
                Save site settings
              </button>
          </div>
        )}
    </PortalWorkspace>
  );
}
