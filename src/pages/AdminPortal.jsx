import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Briefcase,
  Clock,
  CreditCard,
  Eye,
  EyeOff,
  Globe2,
  Landmark,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Plane,
  RefreshCw,
  Settings,
  ShieldCheck,
  Trash2,
  TrendingUp,
  UploadCloud,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import PortalSplitAuth from '../components/PortalSplitAuth';
import CountryFlag from '../components/CountryFlag';

const AGENT_TYPE_LABELS = {
  visa: { label: 'Visa Consultant', color: 'bg-[#eaf1ff] text-[#0847BA]', icon: Globe2 },
  student_loan: { label: 'Student Loan', color: 'bg-emerald-50 text-emerald-700', icon: Landmark },
  passport: { label: 'Passport Desk', color: 'bg-orange-50 text-[#FE9203]', icon: ShieldCheck },
  flight_ticket: { label: 'Flight Tickets', color: 'bg-purple-50 text-purple-700', icon: Plane },
};

export default function AdminPortal() {
  const {
    isAdminLoggedIn,
    loginAdminWithCredentials,
    logoutAdmin,
    refreshAdminOverview,
    agents,
    agentPlans,
    customers,
    countries,
    leads,
    logs,
    siteSettings,
    uploadFileToServer,
    updateLeadStatus,
    adminSetAgentVerification,
    adminSetCustomerVerification,
    adminUpdateAgentPlan,
    adminUpdateSiteSettings,
    listAdminFtpFiles,
    deleteAdminFtpFile,
    showToast,
  } = useDemo();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'agents' | 'plans' | 'customers' | 'countries' | 'settings'
  const [agentTypeFilter, setAgentTypeFilter] = useState('all');
  const [agentStatusFilter, setAgentStatusFilter] = useState('all');
  const [customerSearch, setCustomerSearch] = useState('');
  const [countrySearch, setCountrySearch] = useState('');
  const [countryAvailFilter, setCountryAvailFilter] = useState('all'); // 'all' | 'open' | 'locked'
  const [inspectAgent, setInspectAgent] = useState(null);

  // Site Brand, Logo, Business Details & Social Settings Draft
  const [settingsDraft, setSettingsDraft] = useState(null);
  const currentSettingsDraft = settingsDraft || siteSettings || {};
  const [logoUploading, setLogoUploading] = useState(false);

  // FTP File Browser state
  const [ftpFolder, setFtpFolder] = useState('branding');
  const [ftpFiles, setFtpFiles] = useState([]);
  const [ftpLoading, setFtpLoading] = useState(false);

  // Plan Fee Editor Drafts
  const [planDrafts, setPlanDrafts] = useState({});

  // Auth form
  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [adminPassInput, setAdminPassInput] = useState('');
  const [showAdminKey, setShowAdminKey] = useState(false);

  // Live Analytics
  const activeSubscribedAgents = agents.filter((a) => a.subscriptionStatus === 'active');
  const liveMRR = activeSubscribedAgents.reduce(
    (sum, a) => sum + (Number(a.subscriptionFeeInr) || 0),
    0
  );
  const customerPassRevenueInr = leads.reduce(
    (sum, l) => sum + (Number(l.passFeePaid) || 0),
    0
  );
  const pendingAgentsCount = agents.filter((a) => a.verificationStatus === 'pending').length;
  const pendingCustomersCount = customers.filter((c) => c.verificationStatus === 'pending').length;
  const openCountriesCount = countries.filter((c) => c.hasActiveAgents).length;

  // --- ADMIN LOGIN ---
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
        description="Verify 5-part agent KYC across Visa, Student Loan, Passport & Flight specialists, set monthly registration fees per category, and monitor 195 global countries."
        badges={['Super Admin CRM', '4 Agent Category Plans']}
        formTitle="Admin Console"
        formSubtitle="Sign in to manage plans, 5-part KYC, and 195 countries."
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await loginAdminWithCredentials(adminEmailInput, adminPassInput);
            } catch {
              // toast shown
            }
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
              Admin Email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d6270]" />
              <input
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
            <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
              Access Key
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d6270]" />
              <input
                type={showAdminKey ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={adminPassInput}
                onChange={(e) => setAdminPassInput(e.target.value)}
                className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] py-3 pl-10 pr-11 text-sm text-[#0a0a0b] outline-none transition focus:border-[#0847BA] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowAdminKey(!showAdminKey)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5d6270] hover:text-[#0a0a0b] cursor-pointer"
              >
                {showAdminKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-brand-blue w-full rounded-[15px] py-3 text-sm font-medium cursor-pointer">
            Sign in to Admin
          </button>
        </form>
      </PortalSplitAuth>
    );
  }

  const filteredAgents = agents.filter((a) => {
    const matchType = agentTypeFilter === 'all' || a.agentType === agentTypeFilter;
    const matchStatus = agentStatusFilter === 'all' || a.verificationStatus === agentStatusFilter;
    return matchType && matchStatus;
  });

  const filteredCustomers = customers.filter(
    (c) =>
      !customerSearch.trim() ||
      c.name?.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.email?.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.passportNumber?.toLowerCase().includes(customerSearch.toLowerCase())
  );

  const filteredCountries = countries
    .filter((c) => {
      const matchAvail =
        countryAvailFilter === 'all'
          ? true
          : countryAvailFilter === 'open'
          ? c.hasActiveAgents
          : !c.hasActiveAgents;
      const q = countrySearch.trim().toLowerCase();
      const matchQ = !q || c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q);
      return matchAvail && matchQ;
    })
    .slice(0, 60);

  const getDraft = (plan) =>
    planDrafts[plan.agentType] || {
      monthlyFeeInr: plan.monthlyFeeInr,
      planTitle: plan.planTitle,
      customerPassFeeInr: plan.customerPassFeeInr,
    };

  const tabs = [
    { id: 'overview', label: 'Overview & Activity', icon: LayoutDashboard },
    { id: 'agents', label: `All Agents (${agents.length})`, icon: Briefcase, badge: pendingAgentsCount },
    { id: 'plans', label: 'Agent Category Plans & Fees', icon: CreditCard },
    { id: 'customers', label: `Customers & Leads (${leads.length})`, icon: UserCheck, badge: pendingCustomersCount },
    { id: 'countries', label: `${countries.length || 195} Countries (${openCountriesCount} Open)`, icon: Globe2 },
    { id: 'settings', label: 'Brand, Logo, Social & FTP', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#f6f8fc] px-[15px] pb-20 pt-6 md:px-[30px] md:py-8">
      <div className="mx-auto w-full max-w-[1440px]">
        {/* Header Bar */}
        <div className="storsee-card mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[15px] p-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-[15px] bg-[#0847BA] text-white">
              <ShieldCheck className="h-5 w-5 text-[#FE9203]" />
            </div>
            <div>
              <h1 className="font-display text-lg font-medium text-[#0a0a0b] sm:text-xl">
                VISAIGO Operations &amp; Fee Control Center
              </h1>
              <p className="text-xs text-[#5d6270]">
                Manage 4 Specialist Categories • 5-Part Agent KYC • {countries.length || 195} Global Countries
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={refreshAdminOverview}
              className="inline-flex items-center gap-1.5 rounded-[15px] border border-[#e7e8ec] bg-white px-3.5 py-2 text-xs font-medium text-[#0847BA] hover:bg-[#eaf1ff] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Sync DB
            </button>
            <Link
              to="/"
              className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2 text-xs font-medium text-[#5d6270]"
            >
              Public Home
            </Link>
            <button
              onClick={logoutAdmin}
              className="inline-flex items-center gap-1.5 rounded-[15px] border border-[#e7e8ec] bg-white px-3.5 py-2 text-xs font-medium text-[#5d6270] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="mb-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          <div className="storsee-card rounded-[15px] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#5d6270]">Agent Subscription MRR</span>
              <Wallet className="h-4 w-4 text-[#0847BA]" />
            </div>
            <p className="font-display mt-2 text-2xl font-medium text-[#0a0a0b]">
              ₹{liveMRR.toLocaleString('en-IN')}
            </p>
            <span className="mt-1 block text-[11px] text-emerald-700">
              {activeSubscribedAgents.length} active partner(s) across 4 types
            </span>
          </div>

          <div className="storsee-card rounded-[15px] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#5d6270]">Visa ₹499 Pass Revenue</span>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="font-display mt-2 text-2xl font-medium text-emerald-700">
              ₹{customerPassRevenueInr.toLocaleString('en-IN')}
            </p>
            <span className="mt-1 block text-[11px] text-[#5d6270]">
              Student Loan / Passport / Flight = Free on Home
            </span>
          </div>

          <div className="storsee-card rounded-[15px] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#5d6270]">{countries.length || 195} Global Countries</span>
              <Globe2 className="h-4 w-4 text-[#0847BA]" />
            </div>
            <p className="font-display mt-2 text-2xl font-medium text-[#0847BA]">
              {openCountriesCount} / {countries.length} Open
            </p>
            <span className="mt-1 block text-[11px] text-[#5d6270]">
              {countries.length - openCountriesCount} locked until Visa agents join
            </span>
          </div>

          <div className="storsee-card rounded-[15px] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#5d6270]">Pending Reviews</span>
              <Clock className="h-4 w-4 text-[#FE9203]" />
            </div>
            <p className="font-display mt-2 text-2xl font-medium text-[#FE9203]">
              {pendingAgentsCount + pendingCustomersCount}
            </p>
            <span className="mt-1 block text-[11px] text-[#5d6270]">
              {pendingAgentsCount} Agent KYC • {pendingCustomersCount} Customer ID
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-[15px] px-4 py-2.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#0847BA] text-white shadow-sm'
                    : 'border border-[#e7e8ec] bg-white text-[#5d6270] hover:text-[#0a0a0b]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {tab.badge > 0 && (
                  <span className="rounded-full bg-[#FE9203] px-1.5 py-0.5 text-[10px] text-white">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-7">
              <h2 className="font-display text-lg font-medium text-[#0a0a0b]">
                4 Agent Categories Summary
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {agentPlans.map((plan) => {
                  const meta = AGENT_TYPE_LABELS[plan.agentType] || AGENT_TYPE_LABELS.visa;
                  const count = agents.filter((a) => a.agentType === plan.agentType).length;
                  const activeCount = agents.filter(
                    (a) => a.agentType === plan.agentType && a.subscriptionStatus === 'active'
                  ).length;
                  return (
                    <div key={plan.agentType} className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-4">
                      <div className="flex items-center justify-between">
                        <span className={`rounded-[15px] px-2.5 py-1 text-[11px] font-medium ${meta.color}`}>
                          {plan.displayName}
                        </span>
                        <span className="font-mono text-xs font-medium text-[#0a0a0b]">
                          ₹{plan.monthlyFeeInr.toLocaleString('en-IN')}/mo
                        </span>
                      </div>
                      <p className="mt-2.5 text-sm font-medium text-[#0a0a0b]">
                        {activeCount} Active • {count} Total Agents
                      </p>
                      <p className="mt-1 text-[11px] text-[#5d6270]">
                        Customer Access:{' '}
                        {plan.customerAccessType === 'free_home'
                          ? 'FREE on Home Page'
                          : `₹${plan.customerPassFeeInr} / 24h Country Pass`}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-medium text-[#0a0a0b]">
                  Live Audit Feed (MySQL)
                </h2>
                <Activity className="h-4 w-4 text-[#0847BA]" />
              </div>
              <div className="mt-4 max-h-80 space-y-2.5 overflow-y-auto">
                {logs.map((l) => (
                  <div key={l.id} className="rounded-[15px] bg-[#f9fafc] p-3 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="font-medium text-[#0a0a0b]">{l.title}</span>
                      <span className="text-[10px] text-[#5d6270]">{l.time}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#5d6270]">{l.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ALL AGENTS (4 TYPES + 5-PART KYC INSPECTION) */}
        {activeTab === 'agents' && (
          <div className="storsee-card rounded-[15px] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7e8ec] pb-4">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: 'All Types' },
                  { id: 'visa', label: 'Visa Consultants' },
                  { id: 'student_loan', label: 'Student Loan' },
                  { id: 'passport', label: 'Passport Desk' },
                  { id: 'flight_ticket', label: 'Flight Tickets' },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setAgentTypeFilter(f.id)}
                    className={`rounded-[15px] px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                      agentTypeFilter === f.id
                        ? 'bg-[#0847BA] text-white'
                        : 'border border-[#e7e8ec] bg-[#f9fafc] text-[#5d6270]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <select
                value={agentStatusFilter}
                onChange={(e) => setAgentStatusFilter(e.target.value)}
                className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-1.5 text-xs"
              >
                <option value="all">All KYC Statuses</option>
                <option value="pending">Pending Review</option>
                <option value="verified">Verified</option>
                <option value="not_submitted">Not Submitted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredAgents.map((ag) => {
                const meta = AGENT_TYPE_LABELS[ag.agentType] || AGENT_TYPE_LABELS.visa;
                return (
                  <div key={ag.id} className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img src={ag.avatar} alt={ag.name} className="h-12 w-12 rounded-[15px] object-cover" />
                        <div>
                          <p className="text-sm font-medium text-[#0a0a0b]">{ag.name}</p>
                          <p className="text-[11px] text-[#5d6270]">{ag.agency}</p>
                          <span className={`mt-1 inline-block rounded-[15px] px-2 py-0.5 text-[10px] font-medium ${meta.color}`}>
                            {meta.label}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`rounded-[15px] px-2.5 py-0.5 text-[10px] font-medium ${
                          ag.verificationStatus === 'verified'
                            ? 'bg-emerald-100 text-emerald-800'
                            : ag.verificationStatus === 'pending'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {ag.verificationStatus}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1 text-[11px] text-[#5d6270]">
                      <p>License: <span className="font-mono text-[#0a0a0b]">{ag.licenseNumber || '—'}</span></p>
                      <p>Passport: <span className="font-mono text-[#0a0a0b]">{ag.passportNumber || '—'}</span></p>
                      <p>Bank: <span className="text-[#0a0a0b]">{ag.bankName || '—'} ({ag.bankIfsc || '—'})</span></p>
                      <p>Work Videos: <span className="text-[#0847BA]">{(ag.workShowcaseVideos || []).length} video(s)</span></p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        onClick={() => setInspectAgent(ag)}
                        className="flex-1 rounded-[15px] border border-[#e7e8ec] bg-white py-2 text-xs font-medium text-[#0a0a0b] cursor-pointer"
                      >
                        Inspect 5-Part KYC
                      </button>
                      {ag.verificationStatus !== 'verified' && (
                        <button
                          onClick={() => adminSetAgentVerification(ag.id, 'verified')}
                          className="rounded-[15px] bg-emerald-600 px-3 py-2 text-xs font-medium text-white cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                      {ag.verificationStatus !== 'rejected' && (
                        <button
                          onClick={() => adminSetAgentVerification(ag.id, 'rejected')}
                          className="rounded-[15px] bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 cursor-pointer"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: CONFIGURABLE SUBSCRIPTION PLANS FOR EACH AGENT TYPE */}
        {activeTab === 'plans' && (
          <div className="grid gap-5 md:grid-cols-2">
            {agentPlans.map((plan) => {
              const draft = getDraft(plan);
              const meta = AGENT_TYPE_LABELS[plan.agentType] || AGENT_TYPE_LABELS.visa;
              return (
                <div key={plan.agentType} className="storsee-card rounded-[15px] p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`rounded-[15px] px-3 py-1 text-xs font-medium ${meta.color}`}>
                      {plan.displayName}
                    </span>
                    <span className="rounded-[15px] bg-[#f6f7f9] px-2.5 py-1 text-[11px] font-medium text-[#0a0a0b]">
                      {plan.customerAccessType === 'free_home'
                        ? 'Customer View: FREE on Home Page'
                        : `Customer Unlock: ₹${plan.customerPassFeeInr}/24h`}
                    </span>
                  </div>

                  <p className="mt-3 text-xs text-[#5d6270]">{plan.description}</p>

                  <div className="mt-4 space-y-3">
                    <div>
                      <label className="block text-[11px] font-medium text-[#5d6270]">Plan Name</label>
                      <input
                        type="text"
                        value={draft.planTitle}
                        onChange={(e) =>
                          setPlanDrafts((p) => ({
                            ...p,
                            [plan.agentType]: { ...draft, planTitle: e.target.value },
                          }))
                        }
                        className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs outline-none focus:border-[#0847BA]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-[#5d6270]">
                          Agent Monthly Fee (₹ INR)
                        </label>
                        <input
                          type="number"
                          value={draft.monthlyFeeInr}
                          onChange={(e) =>
                            setPlanDrafts((p) => ({
                              ...p,
                              [plan.agentType]: { ...draft, monthlyFeeInr: Number(e.target.value) },
                            }))
                          }
                          className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 font-mono text-sm font-medium outline-none focus:border-[#0847BA]"
                        />
                      </div>

                      {plan.agentType === 'visa' ? (
                        <div>
                          <label className="block text-[11px] font-medium text-[#5d6270]">
                            Customer 24h Pass Fee (₹)
                          </label>
                          <input
                            type="number"
                            value={draft.customerPassFeeInr}
                            onChange={(e) =>
                              setPlanDrafts((p) => ({
                                ...p,
                                [plan.agentType]: { ...draft, customerPassFeeInr: Number(e.target.value) },
                              }))
                            }
                            className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 font-mono text-sm font-medium outline-none focus:border-[#0847BA]"
                          />
                        </div>
                      ) : (
                        <div className="flex items-end">
                          <div className="w-full rounded-[15px] bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                            Customer Pay: ₹0 (Free on Home)
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => adminUpdateAgentPlan(plan.agentType, draft)}
                      className="btn-brand-blue w-full rounded-[15px] py-2.5 text-xs font-medium cursor-pointer"
                    >
                      Save {plan.displayName} Plan Fee to MySQL
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 4: CUSTOMERS & LEADS */}
        {activeTab === 'customers' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-medium text-[#0a0a0b]">
                  Customer Verifications ({customers.length})
                </h2>
                <input
                  type="text"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search customer..."
                  className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-1.5 text-xs outline-none"
                />
              </div>

              <div className="mt-4 space-y-3">
                {filteredCustomers.map((c) => (
                  <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-3.5 text-xs">
                    <div>
                      <p className="font-medium text-[#0a0a0b]">{c.name}</p>
                      <p className="text-[#5d6270]">{c.email} • {c.phone}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#0847BA]">
                        Passport: {c.passportNumber || 'Not submitted'} ({c.verificationStatus})
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      {c.verificationStatus !== 'verified' && (
                        <button
                          onClick={() => adminSetCustomerVerification(c.id, 'verified')}
                          className="rounded-[15px] bg-emerald-600 px-3 py-1.5 text-[11px] font-medium text-white cursor-pointer"
                        >
                          Verify ID
                        </button>
                      )}
                      {c.verificationStatus !== 'rejected' && (
                        <button
                          onClick={() => adminSetCustomerVerification(c.id, 'rejected')}
                          className="rounded-[15px] bg-rose-50 px-3 py-1.5 text-[11px] font-medium text-rose-700 cursor-pointer"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-6">
              <h2 className="font-display text-lg font-medium text-[#0a0a0b]">
                Captured Leads &amp; WhatsApp Connects ({leads.length})
              </h2>
              <div className="mt-4 max-h-[540px] space-y-2.5 overflow-y-auto">
                {leads.map((l) => (
                  <div key={l.id} className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-3.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium text-[#0a0a0b]">
                        {l.customerName} → {l.agentName}
                      </span>
                      <select
                        value={l.status}
                        onChange={(e) => updateLeadStatus(l.id, e.target.value)}
                        className="rounded-[15px] border border-[#e7e8ec] bg-white px-2.5 py-1 text-[11px]"
                      >
                        <option value={l.status}>{l.status}</option>
                        <option>In Consultation</option>
                        <option>Completed</option>
                      </select>
                    </div>
                    <p className="mt-1 text-[11px] text-[#5d6270]">
                      {l.packageTitle} • Pass Fee: ₹{l.passFeePaid || 0} ({l.agentType})
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: 197 COUNTRIES AVAILABILITY MONITOR */}
        {activeTab === 'countries' && (
          <div className="storsee-card rounded-[15px] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-medium text-[#0a0a0b]">
                  {countries.length || 195} Global Countries Status ({openCountriesCount} Unlocked, {countries.length - openCountriesCount} Locked)
                </h2>
                <p className="text-xs text-[#5d6270]">
                  Any country covered by at least 1 active verified Visa Agent automatically opens for customer selection.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={countryAvailFilter}
                  onChange={(e) => setCountryAvailFilter(e.target.value)}
                  className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-1.5 text-xs"
                >
                  <option value="all">All {countries.length || 195} Countries</option>
                  <option value="open">Open With Agents ({openCountriesCount})</option>
                  <option value="locked">Locked (No Agents)</option>
                </select>
                <input
                  type="text"
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  placeholder="Search country..."
                  className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-1.5 text-xs outline-none"
                />
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {filteredCountries.map((c) => (
                <div
                  key={c.id}
                  className={`flex items-center gap-3 rounded-[15px] border p-3 ${
                    c.hasActiveAgents
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-[#e7e8ec] bg-[#f9fafc]'
                  }`}
                >
                  <img src={c.image} alt={c.name} className="h-11 w-14 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-xs font-medium text-[#0a0a0b]">
                      <CountryFlag country={c} size="xs" />
                      <span className="truncate">{c.name}</span>
                    </p>
                    <p className="text-[10px] text-[#5d6270]">{c.region}</p>
                    <p className={`mt-0.5 text-[10px] font-medium ${c.hasActiveAgents ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {c.hasActiveAgents ? `${c.activeAgentCount} Active Visa Agents` : 'Locked (0 Agents)'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: ADMIN EDITABLE BRAND LOGO, BUSINESS DETAILS, SOCIAL MEDIA & HOSTINGER FTP */}
        {activeTab === 'settings' && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Site Brand, Logo, Business Contact & Social Links */}
            <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-7">
              <h2 className="font-display text-lg font-medium text-[#0a0a0b]">
                Logo, Business Details &amp; Social Media
              </h2>
              <p className="mt-1 text-xs text-[#5d6270]">
                Updates reflect live across Navbar, Footer, Contacts &amp; Branding across the site.
              </p>

              {/* Logo Upload to Hostinger FTP */}
              <div className="mt-4 flex flex-wrap items-center gap-4 rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-4">
                <img
                  src={currentSettingsDraft.logoUrl || '/logo.png'}
                  alt="Site Logo"
                  className="h-12 max-w-[160px] rounded-xl bg-white object-contain p-1.5 ring-1 ring-[#e7e8ec]"
                />
                <div className="flex flex-wrap gap-2">
                  <label className="btn-brand-blue inline-flex cursor-pointer items-center gap-1.5 rounded-[15px] px-3.5 py-2 text-xs font-medium">
                    <UploadCloud className="h-4 w-4" />
                    <span>{logoUploading ? 'Uploading to FTP...' : 'Upload Logo (Hostinger FTP)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setLogoUploading(true);
                        try {
                          const up = await uploadFileToServer(file, 'branding');
                          setSettingsDraft({ ...currentSettingsDraft, logoUrl: up.url });
                          showToast('Logo uploaded to Hostinger FTP! Click Save Settings to apply.');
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
                    className="rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2 text-xs outline-none"
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-medium text-[#5d6270]">Brand Name</label>
                  <input
                    type="text"
                    value={currentSettingsDraft.brandName || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...currentSettingsDraft, brandName: e.target.value })
                    }
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs outline-none focus:border-[#0847BA]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#5d6270]">Tagline</label>
                  <input
                    type="text"
                    value={currentSettingsDraft.tagline || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...currentSettingsDraft, tagline: e.target.value })
                    }
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs outline-none focus:border-[#0847BA]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#5d6270]">Support Email</label>
                  <input
                    type="email"
                    value={currentSettingsDraft.supportEmail || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...currentSettingsDraft, supportEmail: e.target.value })
                    }
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs outline-none focus:border-[#0847BA]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#5d6270]">Support Phone</label>
                  <input
                    type="text"
                    value={currentSettingsDraft.supportPhone || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...currentSettingsDraft, supportPhone: e.target.value })
                    }
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs outline-none focus:border-[#0847BA]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#5d6270]">WhatsApp Number</label>
                  <input
                    type="text"
                    value={currentSettingsDraft.whatsappNumber || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...currentSettingsDraft, whatsappNumber: e.target.value })
                    }
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs outline-none focus:border-[#0847BA]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#5d6270]">Office Address</label>
                  <input
                    type="text"
                    value={currentSettingsDraft.officeAddress || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...currentSettingsDraft, officeAddress: e.target.value })
                    }
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs outline-none focus:border-[#0847BA]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#5d6270]">Footer Description</label>
                  <textarea
                    rows={2}
                    value={currentSettingsDraft.footerDescription || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...currentSettingsDraft, footerDescription: e.target.value })
                    }
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs outline-none focus:border-[#0847BA]"
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-medium text-[#5d6270]">Instagram URL</label>
                  <input
                    type="text"
                    value={currentSettingsDraft.socialInstagram || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...currentSettingsDraft, socialInstagram: e.target.value })
                    }
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#5d6270]">LinkedIn URL</label>
                  <input
                    type="text"
                    value={currentSettingsDraft.socialLinkedin || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...currentSettingsDraft, socialLinkedin: e.target.value })
                    }
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#5d6270]">YouTube URL</label>
                  <input
                    type="text"
                    value={currentSettingsDraft.socialYoutube || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...currentSettingsDraft, socialYoutube: e.target.value })
                    }
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#5d6270]">Facebook / X URL</label>
                  <input
                    type="text"
                    value={currentSettingsDraft.socialFacebook || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...currentSettingsDraft, socialFacebook: e.target.value })
                    }
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs outline-none"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => adminUpdateSiteSettings(currentSettingsDraft)}
                className="btn-brand-orange mt-5 w-full rounded-[15px] py-3 text-xs font-medium cursor-pointer"
              >
                Save Site Logo, Business Details &amp; Social Media →
              </button>
            </div>

            {/* Right: Live Hostinger FTP File Explorer & Delete Control */}
            <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-medium text-[#0a0a0b]">
                    Hostinger FTP Asset Storage
                  </h3>
                  <p className="text-[11px] text-[#5d6270]">
                    asset.sunkarseekho.com • /public_html/visaigo
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    setFtpLoading(true);
                    try {
                      const res = await listAdminFtpFiles(ftpFolder);
                      setFtpFiles(res.files || []);
                    } finally {
                      setFtpLoading(false);
                    }
                  }}
                  className="rounded-[15px] bg-[#eaf1ff] px-3 py-1.5 text-xs font-medium text-[#0847BA] cursor-pointer"
                >
                  {ftpLoading ? 'Loading...' : 'Refresh FTP'}
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {['branding', 'uploads', 'kyc', 'videos'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={async () => {
                      setFtpFolder(f);
                      setFtpLoading(true);
                      try {
                        const res = await listAdminFtpFiles(f);
                        setFtpFiles(res.files || []);
                      } finally {
                        setFtpLoading(false);
                      }
                    }}
                    className={`rounded-[15px] px-3 py-1 text-[11px] font-medium cursor-pointer ${
                      ftpFolder === f ? 'bg-[#0847BA] text-white' : 'bg-[#f6f7f9] text-[#5d6270]'
                    }`}
                  >
                    /{f}
                  </button>
                ))}
              </div>

              <div className="mt-4 max-h-96 space-y-2 overflow-y-auto">
                {ftpFiles.length === 0 ? (
                  <p className="rounded-[15px] bg-[#f9fafc] p-4 text-center text-xs text-[#5d6270]">
                    Click a folder or Refresh FTP to browse uploaded media on Hostinger.
                  </p>
                ) : (
                  ftpFiles.map((file) => (
                    <div
                      key={file.url}
                      className="flex items-center justify-between gap-2 rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs"
                    >
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="truncate text-[#0847BA] hover:underline"
                      >
                        {file.name}
                      </a>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteAdminFtpFile(file.url);
                          setFtpFiles((prev) => prev.filter((x) => x.url !== file.url));
                        }}
                        className="shrink-0 text-rose-600 hover:text-rose-700 cursor-pointer"
                        title="Delete from Hostinger FTP"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 5-PART AGENT KYC INSPECTION MODAL */}
      {inspectAgent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[15px] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#e7e8ec] pb-3">
              <div>
                <h3 className="font-display text-lg font-medium text-[#0a0a0b]">
                  {inspectAgent.name} — 5-Part KYC &amp; Work Showcase Audit
                </h3>
                <p className="text-xs text-[#5d6270]">{inspectAgent.agency} ({inspectAgent.agentType})</p>
              </div>
              <button onClick={() => setInspectAgent(null)} className="text-[#5d6270] hover:text-[#0a0a0b] cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-[15px] bg-[#f9fafc] p-3">
                <p className="font-medium text-[#0847BA]">1. License &amp; Reg ID</p>
                <p className="mt-1 font-mono">{inspectAgent.licenseNumber || 'Not submitted'}</p>
              </div>
              <div className="rounded-[15px] bg-[#f9fafc] p-3">
                <p className="font-medium text-[#0847BA]">2. Face Verification Selfie</p>
                <img src={inspectAgent.faceSelfieUrl || inspectAgent.avatar} alt="Face" className="mt-1.5 h-16 w-16 rounded-lg object-cover" />
              </div>
              <div className="rounded-[15px] bg-[#f9fafc] p-3">
                <p className="font-medium text-[#0847BA]">3. Office Walkthrough Video</p>
                <p className="mt-1 truncate text-[#5d6270]">{inspectAgent.officeVideoUrl || 'Not uploaded'}</p>
              </div>
              <div className="rounded-[15px] bg-[#f9fafc] p-3">
                <p className="font-medium text-[#0847BA]">4. Bank Details</p>
                <p className="mt-1">{inspectAgent.bankAccountHolder || '—'}</p>
                <p className="font-mono text-[11px] text-[#5d6270]">
                  {inspectAgent.bankName} • {inspectAgent.bankAccountNumber} • {inspectAgent.bankIfsc}
                </p>
              </div>
              <div className="rounded-[15px] bg-[#f9fafc] p-3 sm:col-span-2">
                <p className="font-medium text-[#0847BA]">5. Passport Proof &amp; Branding</p>
                <p className="mt-1 font-mono">Passport: {inspectAgent.passportNumber || '—'}</p>
                <p className="mt-1 text-[#5d6270]">Office: {inspectAgent.officeAddress || '—'}</p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => {
                  adminSetAgentVerification(inspectAgent.id, 'rejected');
                  setInspectAgent(null);
                }}
                className="rounded-[15px] bg-rose-50 px-4 py-2 text-xs font-medium text-rose-700 cursor-pointer"
              >
                Reject KYC
              </button>
              <button
                onClick={() => {
                  adminSetAgentVerification(inspectAgent.id, 'verified');
                  setInspectAgent(null);
                }}
                className="rounded-[15px] bg-emerald-600 px-5 py-2 text-xs font-medium text-white cursor-pointer"
              >
                Approve 5-Part KYC ✓
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
