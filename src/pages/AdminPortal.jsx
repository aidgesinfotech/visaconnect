import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileText,
  Globe2,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  RotateCcw,
  Search,
  Star,
  TrendingUp,
  Unlock,
  UserCheck,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import { CUSTOMER_COUNTRY_PASS_INR, SUBSCRIPTION_PLANS } from '../data/mockData';
import PassportPreviewCard from '../components/PassportPreviewCard';
import PortalSplitAuth from '../components/PortalSplitAuth';

export default function AdminPortal() {
  const {
    isAdminLoggedIn,
    loginAdmin,
    logoutAdmin,
    agents,
    customers,
    countries,
    leads,
    logs,
    transactions = [],
    updateLeadStatus,
    activateAgentSubscription,
    adminSetAgentVerification,
    adminSetCustomerVerification,
    adminToggleCountryPackagePrice,
    resetDemo,
    showToast,
  } = useDemo();

  const [activeTab, setActiveTab] = useState('overview');
  const [reportRange, setReportRange] = useState('30D');
  const [agentFilter, setAgentFilter] = useState('all');
  const [customerSearch, setCustomerSearch] = useState('');
  const [leadSearch, setLeadSearch] = useState('');
  const [leadCountryFilter, setLeadCountryFilter] = useState('All');
  const [leadStatusFilter, setLeadStatusFilter] = useState('All');
  const [txnRoleFilter, setTxnRoleFilter] = useState('all');
  const [inspectAgent, setInspectAgent] = useState(null);
  const [inspectCustomer, setInspectCustomer] = useState(null);
  const [editingCountryId, setEditingCountryId] = useState(null);
  const [priceDraft, setPriceDraft] = useState('');
  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [adminPassInput, setAdminPassInput] = useState('');
  const [showAdminKey, setShowAdminKey] = useState(false);

  // Live revenue calculations
  const activeSubscribedAgents = agents.filter((a) => a.subscriptionStatus === 'active');
  const liveMRR = activeSubscribedAgents.reduce((sum, ag) => {
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === ag.subscriptionPlan);
    return sum + (plan?.monthlyPrice || 0);
  }, 0);

  const totalTransactionsInr = transactions.reduce(
    (sum, t) => sum + (Number(t.amountInr) || 0),
    0
  );
  const customerPassRevenueInr = transactions
    .filter((t) => t.role === 'customer')
    .reduce((sum, t) => sum + (Number(t.amountInr) || 0), 0);

  const pendingAgentsCount = agents.filter((a) => a.verificationStatus === 'pending').length;
  const pendingCustomersCount = customers.filter(
    (c) => c.verificationStatus === 'pending'
  ).length;
  const verifiedPassportsCount = customers.filter(
    (c) => c.verificationStatus === 'verified'
  ).length;
  const paidLeadsCount = leads.filter((l) => (Number(l.passFeePaid) || 0) > 0).length;

  // --- ADMIN LOGIN SCREEN ---
  if (!isAdminLoggedIn) {
    return (
      <PortalSplitAuth
        eyebrow="YOUR PLATFORM. YOUR GOVERNANCE. YOUR ANALYTICS."
        heroImage="/images/login-admin.jpg"
        heroAlt="VISAIGO Operations and Admin Console"
        headline={
          <>
            Control operations.
            <br />
            Scale{' '}
            <span className="text-[#FE9203]">globally.</span>
          </>
        }
        description="Approve advisor licenses, oversee ₹499 24h customer country passes, audit every captured lead, and track ₹5,000/mo partner revenue."
        badges={['Super Admin CRM', 'KYC & Revenue Ledger']}
        formTitle="Admin Console"
        formSubtitle="Sign in to access platform approvals, leads & billing."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loginAdmin();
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
                aria-label={showAdminKey ? 'Hide access key' : 'Show access key'}
              >
                {showAdminKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn-brand-blue w-full rounded-[15px] py-3 text-sm font-medium cursor-pointer"
          >
            Sign in
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-[11px] text-[#5d6270]">
          <span className="h-px flex-1 bg-[#e7e8ec]" />
          <span>OR</span>
          <span className="h-px flex-1 bg-[#e7e8ec]" />
        </div>

        <button
          type="button"
          onClick={() => {
            setAdminEmailInput('admin@visaigo.com');
            setAdminPassInput('Admin@2026');
            showToast('Demo credentials filled! Click Sign in.');
          }}
          className="flex w-full items-center justify-center rounded-[15px] bg-emerald-600 py-3 text-xs font-medium tracking-wider text-white shadow-sm transition hover:bg-emerald-500 cursor-pointer"
        >
          USE DEMO CREDENTIALS
        </button>
      </PortalSplitAuth>
    );
  }

  const navItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    {
      id: 'logs',
      label: 'All Leads & Payments CRM',
      icon: MessageCircle,
      badge: leads.length,
    },
    {
      id: 'agents',
      label: 'Agent Approvals',
      icon: Briefcase,
      badge: pendingAgentsCount > 0 ? pendingAgentsCount : null,
    },
    {
      id: 'customers',
      label: 'Customers & 24h Passes',
      icon: UserCheck,
      badge: pendingCustomersCount > 0 ? pendingCustomersCount : null,
    },
    { id: 'subscriptions', label: 'Subscriptions & MRR', icon: CreditCard },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'countries', label: 'Countries & Fees', icon: Globe2 },
  ];

  const rangeMultiplier =
    reportRange === '7D' ? 0.35 : reportRange === '30D' ? 1 : reportRange === 'Q4' ? 2.6 : 4.2;

  const totalPipelineValue = leads.reduce((sum, l) => sum + (Number(l.packagePrice) || 0), 0);

  const handleExportCsv = () => {
    const rows = [
      ['Type', 'Name', 'Contact / Passport', 'Country / Plan', 'Status / Revenue'],
      ...leads.map((l) => [
        'Lead',
        l.customerName,
        `${l.customerEmail} | ${l.customerPhone} | Passport: ${l.passportNumber || 'N/A'}`,
        `${l.countryName} (${l.packageTitle})`,
        `${l.status} • Pass ₹${l.passFeePaid || 0}`,
      ]),
      ...agents.map((a) => [
        'Agent',
        a.name,
        `${a.email} | ${a.whatsappDisplay}`,
        a.subscriptionPlan || 'None',
        `${a.verificationStatus} (${a.subscriptionStatus})`,
      ]),
      ...customers.map((c) => [
        'Customer',
        c.name,
        `${c.email} | ${c.phone} | ${c.passportNumber}`,
        c.nationality,
        c.verificationStatus,
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `visaigo-admin-crm-${reportRange.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${leads.length} leads + full CRM CSV!`);
  };

  const filteredAgents =
    agentFilter === 'all'
      ? agents
      : agents.filter((a) => a.verificationStatus === agentFilter);

  const activeNavTitle =
    navItems.find((n) => n.id === activeTab)?.label || 'Dashboard Overview';

  return (
    <div className="min-h-screen w-full bg-[#f6f8fc]">
      <div className="flex min-h-screen w-full flex-col lg:flex-row">
        {/* LEFT SIDEBAR (Desktop) / TOP APP BAR (Mobile) */}
        <aside className="bg-royal-navy border-b border-blue-900/30 text-blue-100 lg:min-h-screen lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="flex h-full flex-col justify-between px-[15px] py-4 lg:p-5">
            <div>
              {/* Admin Brand Mark */}
              <div className="mb-4 flex items-center justify-between">
                <Link
                  to="/"
                  className="inline-flex items-center rounded-[15px] bg-white px-3 py-1.5 shadow-sm"
                >
                  <img
                    src="/logo.png"
                    alt="VISAIGO Admin"
                    className="h-7 w-auto object-contain"
                  />
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1 rounded-[15px] bg-white/10 px-2.5 py-1.5 text-[11px] text-white hover:bg-white/20 lg:hidden"
                >
                  <ArrowLeft className="h-3 w-3" /> Site
                </Link>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-[15px] bg-white/10 p-3 ring-1 ring-white/15 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] bg-[#FE9203] text-sm font-medium text-white">
                    VP
                  </div>
                  <div>
                    <p className="text-xs font-medium text-white">Vikram Patel</p>
                    <p className="text-[11px] text-[#FE9203]">Super Admin • Live</p>
                  </div>
                </div>

                {/* Mobile quick actions */}
                <div className="flex items-center gap-1.5 lg:hidden">
                  <button
                    onClick={resetDemo}
                    className="rounded-[15px] bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
                    title="Reset Demo"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={logoutAdmin}
                    className="rounded-[15px] bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
                    title="Sign Out Admin"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <nav className="mt-4 flex flex-row gap-1.5 overflow-x-auto pb-1 lg:mt-5 lg:flex-col lg:pb-0">
                {navItems.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`flex shrink-0 items-center justify-between gap-2 rounded-[15px] px-3.5 py-2.5 text-xs font-medium transition cursor-pointer ${
                        active
                          ? 'bg-[#FE9203] text-white shadow-sm'
                          : 'text-blue-100 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <item.icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </span>
                      {item.badge !== null && item.badge !== undefined && (
                        <span
                          className={`rounded-[15px] px-2 py-0.5 text-[10px] font-medium ${
                            active ? 'bg-white text-[#0847BA]' : 'bg-[#FE9203] text-white'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="mt-6 hidden space-y-1.5 border-t border-white/15 pt-4 lg:block">
              <Link
                to="/"
                className="flex w-full items-center gap-2 rounded-[15px] px-3.5 py-2 text-xs text-blue-100 hover:bg-white/10 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Website
              </Link>
              <button
                onClick={resetDemo}
                className="flex w-full items-center gap-2 rounded-[15px] px-3.5 py-2 text-xs text-blue-100 hover:bg-white/10 hover:text-[#FE9203] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Demo State
              </button>
              <button
                onClick={logoutAdmin}
                className="flex w-full items-center gap-2 rounded-[15px] px-3.5 py-2 text-xs text-blue-100 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out Admin
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN CONSOLE WORKSPACE (100% Width) */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Dedicated Compact Admin Workspace Topbar */}
          <div className="sticky top-0 z-20 hidden items-center justify-between border-b border-[#e7e8ec] bg-white/95 px-[30px] py-3.5 backdrop-blur-md lg:flex">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-[15px] bg-emerald-50 px-3 py-1 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200">
                <span className="h-1.5 w-1.5 rounded-[15px] bg-emerald-500" />
                Live Operations Sync
              </span>
              <span className="text-xs text-[#5d6270]">/</span>
              <span className="font-display text-sm font-medium text-[#0a0a0b]">
                {activeNavTitle}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-1.5 text-xs font-medium text-[#0a0a0b] hover:bg-[#eaf1ff] hover:text-[#0847BA] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Export CRM CSV
              </button>
              <Link
                to="/customer"
                className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-1.5 text-xs font-medium text-[#5d6270] hover:text-[#0a0a0b]"
              >
                Customer Panel
              </Link>
              <Link
                to="/agent"
                className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-1.5 text-xs font-medium text-[#5d6270] hover:text-[#0a0a0b]"
              >
                Agent Panel
              </Link>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-[15px] bg-[#0847BA] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#06358E]"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Public Site
              </Link>
            </div>
          </div>

          <main className="flex-1 px-[15px] py-6 md:px-[30px] md:py-8">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="font-display text-2xl font-medium text-[#0a0a0b] sm:text-3xl">
                      Platform Operations Overview
                    </h1>
                    <p className="mt-0.5 text-xs text-[#5d6270]">
                      Real-time command center tracking every customer lead, ₹{CUSTOMER_COUNTRY_PASS_INR} 24h unlock, and ₹5,000/mo agent subscription.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setActiveTab('logs')}
                      className="inline-flex items-center gap-1.5 rounded-[15px] border border-[#0847BA]/25 bg-[#eaf1ff] px-3.5 py-2 text-xs font-medium text-[#0847BA] hover:bg-blue-100 cursor-pointer"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> Open Full Leads CRM ({leads.length})
                    </button>
                    {(pendingAgentsCount > 0 || pendingCustomersCount > 0) && (
                      <button
                        onClick={() =>
                          setActiveTab(pendingAgentsCount > 0 ? 'agents' : 'customers')
                        }
                        className="btn-brand-orange inline-flex items-center gap-1.5 rounded-[15px] px-4 py-2 text-xs font-medium cursor-pointer"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span>
                          Review {pendingAgentsCount + pendingCustomersCount} Pending
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 4-Card Executive KPI Strip */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                  <div className="storsee-card rounded-[15px] p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-[#5d6270] sm:text-xs">
                        Agent Subscription MRR
                      </span>
                      <TrendingUp className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="font-display mt-2 text-2xl font-medium text-[#0a0a0b] sm:text-3xl">
                      ₹{liveMRR.toLocaleString('en-IN')}
                    </p>
                    <p className="mt-1 text-[10px] font-medium text-emerald-700 sm:text-[11px]">
                      {activeSubscribedAgents.length} active (₹5,000/mo base)
                    </p>
                  </div>

                  <div className="storsee-card rounded-[15px] p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-[#5d6270] sm:text-xs">
                        Total Captured Revenue
                      </span>
                      <Wallet className="h-4 w-4 text-[#0847BA]" />
                    </div>
                    <p className="font-display mt-2 text-2xl font-medium text-[#0847BA] sm:text-3xl">
                      ₹{totalTransactionsInr.toLocaleString('en-IN')}
                    </p>
                    <p className="mt-1 text-[10px] font-medium text-[#5d6270] sm:text-[11px]">
                      ₹{customerPassRevenueInr.toLocaleString('en-IN')} from ₹{CUSTOMER_COUNTRY_PASS_INR} passes
                    </p>
                  </div>

                  <div className="storsee-card rounded-[15px] p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-[#5d6270] sm:text-xs">
                        Verified Agents
                      </span>
                      <Briefcase className="h-4 w-4 text-[#FE9203]" />
                    </div>
                    <p className="font-display mt-2 text-2xl font-medium text-[#0a0a0b] sm:text-3xl">
                      {agents.filter((a) => a.verificationStatus === 'verified').length} /{' '}
                      {agents.length}
                    </p>
                    <p className="mt-1 text-[10px] font-medium text-[#FE9203] sm:text-[11px]">
                      {pendingAgentsCount} awaiting KYC approval
                    </p>
                  </div>

                  <div className="storsee-card rounded-[15px] p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-[#5d6270] sm:text-xs">
                        Captured Leads
                      </span>
                      <MessageCircle className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="font-display mt-2 text-2xl font-medium text-[#0a0a0b] sm:text-3xl">
                      {leads.length}
                    </p>
                    <p className="mt-1 text-[10px] font-medium text-emerald-700 sm:text-[11px]">
                      {paidLeadsCount} paid ₹{CUSTOMER_COUNTRY_PASS_INR} pass • 100% logged
                    </p>
                  </div>
                </div>

                {/* Charts + Live Feed */}
                <div className="grid gap-6 lg:grid-cols-12">
                  {/* Bar Chart */}
                  <div className="storsee-card rounded-[15px] p-6 lg:col-span-7">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h2 className="font-display text-base font-medium text-[#0a0a0b]">
                          Monthly 24h Country Passes & Agent Plans
                        </h2>
                        <p className="text-xs text-[#5d6270]">
                          Growth trajectory across active immigration corridors
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab('reports')}
                        className="text-xs font-medium text-[#0847BA] hover:underline cursor-pointer"
                      >
                        Full Analytics →
                      </button>
                    </div>

                    <div className="mt-6 flex h-52 items-end gap-3 border-b border-[#e7e8ec] pb-3">
                      {[
                        { m: 'Jul', v: 38 },
                        { m: 'Aug', v: 52 },
                        { m: 'Sep', v: 64 },
                        { m: 'Oct', v: 75 },
                        { m: 'Nov', v: 88 },
                        { m: 'Dec', v: 96 },
                      ].map((bar) => (
                        <div key={bar.m} className="flex flex-1 flex-col items-center gap-2">
                          <div className="relative flex h-40 w-full items-end justify-center rounded-t-[15px] bg-[#f1f4fa]">
                            <div
                              className="w-full rounded-t-[15px] bg-gradient-to-t from-[#0847BA] to-[#FE9203] transition-all duration-500"
                              style={{ height: `${bar.v}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-medium text-[#5d6270]">{bar.m}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Live Platform Activity Feed */}
                  <div className="storsee-card rounded-[15px] p-6 lg:col-span-5">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-base font-medium text-[#0a0a0b]">
                        Live Activity Feed
                      </h2>
                      <Activity className="h-4 w-4 text-[#0847BA]" />
                    </div>
                    <div className="mt-4 max-h-60 space-y-2.5 overflow-y-auto pr-1">
                      {logs.map((log) => (
                        <div
                          key={log.id}
                          className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-[#0a0a0b]">{log.title}</span>
                            <span className="shrink-0 text-[10px] text-[#5d6270]">{log.time}</span>
                          </div>
                          <p className="mt-0.5 text-[#5d6270]">{log.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Recent Leads Quick Table right on Overview */}
                <div className="storsee-card rounded-[15px] p-5 sm:p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-lg font-medium text-[#0a0a0b]">
                        Latest Customer Leads Snapshot
                      </h2>
                      <p className="text-xs text-[#5d6270]">
                        Every customer registration, country selection, and WhatsApp connection captured automatically.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('logs')}
                      className="btn-brand-blue rounded-[15px] px-4 py-2 text-xs font-medium cursor-pointer"
                    >
                      Manage All {leads.length} Leads →
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#f9fafc] text-[11px] font-medium uppercase text-[#5d6270]">
                        <tr>
                          <th className="px-4 py-3">Customer</th>
                          <th className="px-4 py-3">Phone & Email</th>
                          <th className="px-4 py-3">Country</th>
                          <th className="px-4 py-3">Pass Paid</th>
                          <th className="px-4 py-3">Advisor</th>
                          <th className="px-4 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e7e8ec]">
                        {leads.slice(0, 5).map((l) => (
                          <tr key={l.id} className="hover:bg-[#f9fafc]">
                            <td className="px-4 py-3 font-medium text-[#0a0a0b]">
                              {l.customerName}
                            </td>
                            <td className="px-4 py-3 text-[#5d6270]">
                              <span className="block font-mono text-[#0847BA]">{l.customerPhone}</span>
                              <span className="text-[11px]">{l.customerEmail}</span>
                            </td>
                            <td className="px-4 py-3 font-medium text-[#0a0a0b]">
                              {l.countryName}
                            </td>
                            <td className="px-4 py-3 font-medium text-emerald-700">
                              {l.passFeePaid ? `₹${l.passFeePaid}` : 'Pending'}
                            </td>
                            <td className="px-4 py-3 text-[#5d6270]">{l.agentName}</td>
                            <td className="px-4 py-3">
                              <span className="rounded-[15px] bg-emerald-50 px-2.5 py-0.5 text-[10px] font-medium text-emerald-700">
                                {l.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* AGENT APPROVALS TAB */}
            {activeTab === 'agents' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-medium text-[#0a0a0b]">
                      Agent KYC & ₹5,000/mo Plan Approvals
                    </h1>
                    <p className="text-xs text-[#5d6270]">
                      Verify advisor licenses, inspect uploaded KYC docs, and activate mandatory ₹5,000/mo partner memberships.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['all', 'pending', 'verified', 'not_submitted'].map((f) => (
                      <button
                        key={f}
                        onClick={() => setAgentFilter(f)}
                        className={`rounded-[15px] px-3.5 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                          agentFilter === f
                            ? 'bg-[#0847BA] text-white'
                            : 'border border-[#e7e8ec] bg-white text-[#5d6270] hover:text-[#0a0a0b]'
                        }`}
                      >
                        {f.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {filteredAgents.map((ag) => (
                    <div
                      key={ag.id}
                      className="storsee-card flex flex-col justify-between gap-4 rounded-[15px] p-5 lg:flex-row lg:items-center"
                    >
                      <div className="flex items-start gap-4">
                        <img
                          src={ag.avatar}
                          alt={ag.name}
                          className="h-14 w-14 shrink-0 rounded-[15px] object-cover ring-2 ring-[#0847BA]/15"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-medium text-[#0a0a0b]">
                              {ag.name}
                            </h3>
                            <span
                              className={`rounded-[15px] px-2.5 py-0.5 text-[10px] font-medium uppercase ${
                                ag.verificationStatus === 'verified'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : ag.verificationStatus === 'pending'
                                  ? 'bg-orange-100 text-orange-800'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {ag.verificationStatus.replace('_', ' ')}
                            </span>
                            {ag.subscriptionStatus === 'active' ? (
                              <span className="rounded-[15px] bg-[#eaf1ff] px-2.5 py-0.5 text-[10px] font-medium text-[#0847BA]">
                                Active: ₹5,000/mo Partner
                              </span>
                            ) : (
                              <span className="rounded-[15px] bg-rose-50 px-2.5 py-0.5 text-[10px] font-medium text-rose-700">
                                Plan Unpaid
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-[#5d6270]">
                            {ag.agency} • License:{' '}
                            <span className="font-mono text-[#0a0a0b]">{ag.licenseNumber}</span> •{' '}
                            {ag.documents.length} doc(s)
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {ag.countries.map((cid) => {
                              const c = countries.find((x) => x.id === cid);
                              return (
                                <span
                                  key={cid}
                                  className="rounded-[15px] bg-[#f9fafc] px-2 py-0.5 text-[10px] font-medium text-[#0a0a0b] ring-1 ring-[#e7e8ec]"
                                >
                                  {c?.flag} {c?.name || cid}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => setInspectAgent(ag)}
                          className="inline-flex items-center gap-1.5 rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2 text-xs font-medium text-[#0a0a0b] hover:bg-white cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" /> Inspect Docs
                        </button>

                        {ag.verificationStatus !== 'verified' && (
                          <button
                            onClick={() => adminSetAgentVerification(ag.id, 'verified')}
                            className="inline-flex items-center gap-1.5 rounded-[15px] bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-500 cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Approve KYC
                          </button>
                        )}

                        {ag.verificationStatus === 'verified' &&
                          ag.subscriptionStatus !== 'active' && (
                            <button
                              onClick={() =>
                                activateAgentSubscription(ag.id, 'verified-agent-5k')
                              }
                              className="btn-brand-orange inline-flex items-center gap-1.5 rounded-[15px] px-3.5 py-2 text-xs font-medium cursor-pointer"
                            >
                              Activate ₹5,000/mo Plan
                            </button>
                          )}

                        {ag.verificationStatus !== 'rejected' && (
                          <button
                            onClick={() => adminSetAgentVerification(ag.id, 'rejected')}
                            className="inline-flex items-center gap-1.5 rounded-[15px] border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Reject
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CUSTOMERS & 24H PASSES TAB */}
            {activeTab === 'customers' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-medium text-[#0a0a0b]">
                      Customers, Passports & 24h Passes
                    </h1>
                    <p className="text-xs text-[#5d6270]">
                      Track every customer account, selected country, active 24h ₹{CUSTOMER_COUNTRY_PASS_INR} passes, and passport verification status.
                    </p>
                  </div>
                  <div className="flex w-full max-w-xs items-center gap-2 rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2">
                    <Search className="h-4 w-4 text-[#5d6270]" />
                    <input
                      type="text"
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      placeholder="Search customer, phone, passport..."
                      className="w-full bg-transparent text-xs text-[#0a0a0b] outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  {customers
                    .filter((cust) => {
                      const q = customerSearch.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        cust.name?.toLowerCase().includes(q) ||
                        cust.email?.toLowerCase().includes(q) ||
                        cust.phone?.toLowerCase().includes(q) ||
                        cust.passportNumber?.toLowerCase().includes(q)
                      );
                    })
                    .map((cust) => {
                      const passKeys = Object.keys(cust.countryPasses || {});
                      return (
                        <div
                          key={cust.id}
                          className="storsee-card flex flex-col justify-between gap-4 rounded-[15px] p-5 lg:flex-row lg:items-center"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-display text-base font-medium text-[#0a0a0b]">
                                {cust.name}
                              </h3>
                              <span
                                className={`rounded-[15px] px-2.5 py-0.5 text-[10px] font-medium uppercase ${
                                  cust.verificationStatus === 'verified'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : cust.verificationStatus === 'pending'
                                    ? 'bg-orange-100 text-orange-800'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {cust.verificationStatus.replace('_', ' ')}
                              </span>
                              {cust.selectedCountryId && (
                                <span className="rounded-[15px] bg-[#eaf1ff] px-2.5 py-0.5 text-[10px] font-medium text-[#0847BA]">
                                  Selected:{' '}
                                  {countries.find((c) => c.id === cust.selectedCountryId)?.name ||
                                    cust.selectedCountryId}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-[#5d6270]">
                              {cust.email} • {cust.phone} • Passport:{' '}
                              <span className="font-mono text-[#0a0a0b]">{cust.passportNumber}</span>
                            </p>
                            {passKeys.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {passKeys.map((cid) => {
                                  const p = cust.countryPasses[cid];
                                  return (
                                    <span
                                      key={cid}
                                      className="inline-flex items-center gap-1 rounded-[15px] bg-emerald-50 px-2.5 py-0.5 text-[10px] font-medium text-emerald-800 ring-1 ring-emerald-200"
                                    >
                                      <Unlock className="h-3 w-3" /> {cid} (₹{p.amountPaid} •{' '}
                                      {p.paymentRef})
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              onClick={() => setInspectCustomer(cust)}
                              className="inline-flex items-center gap-1.5 rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2 text-xs font-medium text-[#0a0a0b] hover:bg-white cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" /> View Passport Card
                            </button>

                            {cust.verificationStatus !== 'verified' ? (
                              <button
                                onClick={() => adminSetCustomerVerification(cust.id, 'verified')}
                                className="inline-flex items-center gap-1.5 rounded-[15px] bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-500 cursor-pointer"
                              >
                                <BadgeCheck className="h-3.5 w-3.5" /> Verify Passport
                              </button>
                            ) : (
                              <button
                                onClick={() => adminSetCustomerVerification(cust.id, 'pending')}
                                className="rounded-[15px] border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs font-medium text-orange-800 hover:bg-orange-100 cursor-pointer"
                              >
                                Set Pending
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* SUBSCRIPTIONS TAB */}
            {activeTab === 'subscriptions' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display text-2xl font-medium text-[#0a0a0b]">
                    Agent Subscriptions & Revenue
                  </h1>
                  <p className="text-xs text-[#5d6270]">
                    Total Monthly Recurring Revenue (MRR):{' '}
                    <strong className="text-emerald-700">
                      ₹{liveMRR.toLocaleString('en-IN')}/mo
                    </strong>
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  {SUBSCRIPTION_PLANS.map((plan) => {
                    const count = agents.filter(
                      (a) => a.subscriptionStatus === 'active' && a.subscriptionPlan === plan.id
                    ).length;
                    return (
                      <div key={plan.id} className="storsee-card rounded-[15px] p-5">
                        <span className="text-xs font-medium text-[#FE9203]">{plan.name}</span>
                        <p className="font-display mt-1 text-2xl font-medium text-[#0a0a0b]">
                          {count} Agent(s)
                        </p>
                        <p className="text-xs text-[#5d6270]">
                          ₹{(count * plan.monthlyPrice).toLocaleString('en-IN')}/mo revenue (₹
                          {plan.monthlyPrice.toLocaleString('en-IN')}/seat)
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Mobile Subscriptions Card List */}
                <div className="space-y-3 md:hidden">
                  {agents.map((ag) => {
                    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === ag.subscriptionPlan);
                    return (
                      <div
                        key={ag.id}
                        className="storsee-card flex items-center justify-between gap-3 rounded-[15px] p-4"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={ag.avatar}
                            alt={ag.name}
                            className="h-10 w-10 rounded-[15px] object-cover"
                          />
                          <div>
                            <p className="text-xs font-medium text-[#0a0a0b]">{ag.name}</p>
                            <p className="text-[11px] text-[#5d6270]">
                              {plan
                                ? `${plan.name} • ₹${plan.monthlyPrice.toLocaleString('en-IN')}/mo`
                                : 'Not Subscribed'}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`rounded-[15px] px-2.5 py-0.5 text-[10px] font-medium uppercase ${
                            ag.subscriptionStatus === 'active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {ag.subscriptionStatus}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Subscriptions Table */}
                <div className="storsee-card hidden overflow-hidden rounded-[15px] md:block">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#f9fafc] text-[11px] font-medium uppercase text-[#5d6270]">
                      <tr>
                        <th className="px-5 py-3.5">Agent / Agency</th>
                        <th className="px-5 py-3.5">Plan</th>
                        <th className="px-5 py-3.5">Monthly Fee</th>
                        <th className="px-5 py-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e7e8ec]">
                      {agents.map((ag) => {
                        const plan = SUBSCRIPTION_PLANS.find((p) => p.id === ag.subscriptionPlan);
                        return (
                          <tr key={ag.id} className="hover:bg-[#f9fafc]">
                            <td className="px-5 py-3.5 font-medium text-[#0a0a0b]">
                              {ag.name}{' '}
                              <span className="block font-normal text-[#5d6270]">{ag.agency}</span>
                            </td>
                            <td className="px-5 py-3.5 text-[#0a0a0b]">
                              {plan ? plan.name : 'Not Subscribed'}
                            </td>
                            <td className="px-5 py-3.5 font-medium text-[#0a0a0b]">
                              {plan ? `₹${plan.monthlyPrice.toLocaleString('en-IN')}/mo` : '—'}
                            </td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`rounded-[15px] px-2.5 py-0.5 text-[10px] font-medium uppercase ${
                                  ag.subscriptionStatus === 'active'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                {ag.subscriptionStatus}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* COUNTRIES & PACKAGES TAB */}
            {activeTab === 'countries' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display text-2xl font-medium text-[#0a0a0b]">
                    Destinations & Package Pricing
                  </h1>
                  <p className="text-xs text-[#5d6270]">
                    Adjust consultation starting prices across all 12 countries.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {countries.map((c) => {
                    const isEditing = editingCountryId === c.id;
                    return (
                      <div key={c.id} className="storsee-card rounded-[15px] p-5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={c.image}
                              alt={c.name}
                              className="h-10 w-10 rounded-[15px] object-cover ring-1 ring-[#e7e8ec]"
                            />
                            <div>
                              <h3 className="font-display text-sm font-medium text-[#0a0a0b]">
                                {c.flag} {c.name}
                              </h3>
                              <p className="text-[11px] text-[#5d6270]">
                                {c.packages.length} packages • {c.avgProcessing}
                              </p>
                            </div>
                          </div>
                          <span className="rounded-[15px] bg-emerald-50 px-2.5 py-0.5 text-[10px] font-medium text-emerald-700">
                            {c.approvalRate}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-[#e7e8ec] pt-3">
                          {isEditing ? (
                            <div className="flex w-full items-center gap-2">
                              <input
                                type="number"
                                value={priceDraft}
                                onChange={(e) => setPriceDraft(e.target.value)}
                                className="w-24 rounded-[15px] border border-[#e7e8ec] px-2.5 py-1 text-xs font-medium"
                              />
                              <button
                                onClick={() => {
                                  adminToggleCountryPackagePrice(c.id, priceDraft);
                                  setEditingCountryId(null);
                                }}
                                className="btn-brand-blue rounded-[15px] px-3 py-1.5 text-xs font-medium cursor-pointer"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <>
                              <span className="font-display text-sm font-medium text-[#0a0a0b]">
                                From ${c.startingPrice}
                              </span>
                              <button
                                onClick={() => {
                                  setEditingCountryId(c.id);
                                  setPriceDraft(String(c.startingPrice));
                                }}
                                className="text-xs font-medium text-[#0847BA] hover:underline cursor-pointer"
                              >
                                Edit Price
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ALL LEADS & PAYMENTS CRM TAB */}
            {activeTab === 'logs' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-medium text-[#0a0a0b]">
                      Complete Lead CRM & Payment Vault
                    </h1>
                    <p className="text-xs text-[#5d6270]">
                      Every customer lead, phone, email, country selection, ₹{CUSTOMER_COUNTRY_PASS_INR} 24h pass & renewal, and ₹5,000/mo agent payment.
                    </p>
                  </div>
                  <button
                    onClick={handleExportCsv}
                    className="btn-brand-blue inline-flex items-center gap-1.5 rounded-[15px] px-4 py-2.5 text-xs font-medium cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" /> Export All Leads CSV
                  </button>
                </div>

                {/* CRM Filters Row */}
                <div className="storsee-card grid gap-3 rounded-[15px] p-4 sm:grid-cols-3">
                  <div className="flex items-center gap-2 rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2">
                    <Search className="h-4 w-4 text-[#5d6270]" />
                    <input
                      type="text"
                      value={leadSearch}
                      onChange={(e) => setLeadSearch(e.target.value)}
                      placeholder="Search name, phone, email, passport..."
                      className="w-full bg-transparent text-xs text-[#0a0a0b] outline-none"
                    />
                  </div>
                  <select
                    value={leadCountryFilter}
                    onChange={(e) => setLeadCountryFilter(e.target.value)}
                    className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs text-[#0a0a0b] outline-none"
                  >
                    <option value="All">All Countries</option>
                    {countries.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={leadStatusFilter}
                    onChange={(e) => setLeadStatusFilter(e.target.value)}
                    className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs text-[#0a0a0b] outline-none"
                  >
                    <option value="All">All Lead Statuses</option>
                    {[
                      'Registered • Pass Pending',
                      '24h Pass Paid',
                      '24h Pass Renewed',
                      'Connected via WhatsApp',
                      'New Request',
                      'In Consultation',
                      'Visa Filed',
                    ].map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                {(() => {
                  const q = leadSearch.trim().toLowerCase();
                  const filteredLeads = leads.filter((l) => {
                    const matchCountry =
                      leadCountryFilter === 'All' || l.countryId === leadCountryFilter;
                    const matchStatus =
                      leadStatusFilter === 'All' || l.status === leadStatusFilter;
                    const matchQ =
                      !q ||
                      l.customerName?.toLowerCase().includes(q) ||
                      l.customerEmail?.toLowerCase().includes(q) ||
                      l.customerPhone?.toLowerCase().includes(q) ||
                      l.countryName?.toLowerCase().includes(q) ||
                      l.agentName?.toLowerCase().includes(q) ||
                      l.passportNumber?.toLowerCase().includes(q);
                    return matchCountry && matchStatus && matchQ;
                  });

                  const filteredTxns =
                    txnRoleFilter === 'all'
                      ? transactions
                      : transactions.filter((t) => t.role === txnRoleFilter);

                  return (
                    <>
                      {/* Mobile Leads Cards */}
                      <div className="space-y-3 md:hidden">
                        {filteredLeads.map((l) => (
                          <div key={l.id} className="storsee-card rounded-[15px] p-4">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display text-sm font-medium text-[#0a0a0b]">
                                {l.customerName}
                              </span>
                              <span className="rounded-[15px] bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-800">
                                {l.status}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] text-[#5d6270]">
                              {l.customerEmail} • {l.customerPhone}
                            </p>
                            <p className="mt-1 text-xs font-medium text-[#0847BA]">
                              {l.countryName} • {l.packageTitle} • Pass: ₹{l.passFeePaid || 0}
                            </p>
                            {l.messagePreview && (
                              <p className="mt-2 rounded-[15px] bg-[#f9fafc] p-2.5 text-[11px] text-[#5d6270]">
                                “{l.messagePreview}”
                              </p>
                            )}
                            <div className="mt-2 flex items-center justify-between text-[11px] text-[#5d6270]">
                              <span>Agent: {l.agentName}</span>
                              <span>{l.createdAt}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Desktop Complete Leads Table */}
                      <div className="storsee-card hidden overflow-x-auto rounded-[15px] md:block">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#f9fafc] text-[11px] font-medium uppercase text-[#5d6270]">
                            <tr>
                              <th className="px-4 py-3.5">Customer & Contact</th>
                              <th className="px-4 py-3.5">Passport</th>
                              <th className="px-4 py-3.5">Country & Activity</th>
                              <th className="px-4 py-3.5">Pass Fee</th>
                              <th className="px-4 py-3.5">Advisor</th>
                              <th className="px-4 py-3.5">Lead Status</th>
                              <th className="px-4 py-3.5">Time</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#e7e8ec]">
                            {filteredLeads.map((l) => (
                              <tr key={l.id} className="hover:bg-[#f9fafc]">
                                <td className="px-4 py-3.5">
                                  <span className="font-medium text-[#0a0a0b]">
                                    {l.customerName}
                                  </span>
                                  <span className="block text-[11px] text-[#5d6270]">
                                    {l.customerEmail}
                                  </span>
                                  <span className="block font-mono text-[11px] text-[#0847BA]">
                                    {l.customerPhone}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5 font-mono text-[11px] text-[#5d6270]">
                                  {l.passportNumber || 'DEMO'}
                                </td>
                                <td className="max-w-xs px-4 py-3.5">
                                  <span className="font-medium text-[#0a0a0b]">
                                    {l.countryName} — {l.packageTitle}
                                  </span>
                                  {l.messagePreview && (
                                    <span className="mt-0.5 block truncate text-[11px] text-[#5d6270]">
                                      {l.messagePreview}
                                    </span>
                                  )}
                                </td>
                                <td className="px-4 py-3.5 font-medium text-emerald-700">
                                  {l.passFeePaid ? `₹${l.passFeePaid}` : 'Pending'}
                                </td>
                                <td className="px-4 py-3.5 text-[#0a0a0b]">{l.agentName}</td>
                                <td className="px-4 py-3.5">
                                  <select
                                    value={l.status}
                                    onChange={(e) => updateLeadStatus?.(l.id, e.target.value)}
                                    className="rounded-[15px] border border-[#e7e8ec] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0a0a0b] outline-none"
                                  >
                                    <option value={l.status}>{l.status}</option>
                                    <option>24h Pass Paid</option>
                                    <option>24h Pass Renewed</option>
                                    <option>Connected via WhatsApp</option>
                                    <option>In Consultation</option>
                                    <option>Visa Filed</option>
                                  </select>
                                </td>
                                <td className="px-4 py-3.5 text-[#5d6270]">{l.createdAt}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Transactions Ledger */}
                      <div className="storsee-card rounded-[15px] p-5 sm:p-6">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h2 className="font-display text-base font-medium text-[#0a0a0b]">
                              Payment Transactions Ledger (Total: ₹
                              {totalTransactionsInr.toLocaleString('en-IN')})
                            </h2>
                            <p className="text-xs text-[#5d6270]">
                              All customer ₹{CUSTOMER_COUNTRY_PASS_INR} country passes & agent ₹5,000/mo plans.
                            </p>
                          </div>
                          <div className="flex gap-1.5">
                            {[
                              { id: 'all', label: 'All' },
                              { id: 'customer', label: `Customer Passes (₹${CUSTOMER_COUNTRY_PASS_INR})` },
                              { id: 'agent', label: 'Agent Plans (₹5,000/mo)' },
                            ].map((r) => (
                              <button
                                key={r.id}
                                onClick={() => setTxnRoleFilter(r.id)}
                                className={`rounded-[15px] px-3 py-1.5 text-xs font-medium cursor-pointer ${
                                  txnRoleFilter === r.id
                                    ? 'bg-[#0847BA] text-white'
                                    : 'border border-[#e7e8ec] bg-[#f9fafc] text-[#5d6270]'
                                }`}
                              >
                                {r.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-[#f9fafc] text-[11px] font-medium uppercase text-[#5d6270]">
                              <tr>
                                <th className="px-4 py-3">Role</th>
                                <th className="px-4 py-3">Name & Contact</th>
                                <th className="px-4 py-3">Plan / Pass</th>
                                <th className="px-4 py-3">Ref ID</th>
                                <th className="px-4 py-3">Amount</th>
                                <th className="px-4 py-3">Time</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#e7e8ec]">
                              {filteredTxns.map((t) => (
                                <tr key={t.id} className="hover:bg-[#f9fafc]">
                                  <td className="px-4 py-3">
                                    <span
                                      className={`rounded-[15px] px-2.5 py-0.5 text-[10px] font-medium uppercase ${
                                        t.role === 'agent'
                                          ? 'bg-[#eaf1ff] text-[#0847BA]'
                                          : 'bg-orange-50 text-[#FE9203]'
                                      }`}
                                    >
                                      {t.role}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className="font-medium text-[#0a0a0b]">
                                      {t.partyName}
                                    </span>
                                    <span className="block text-[11px] text-[#5d6270]">
                                      {t.partyPhone || t.partyEmail}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-[#5d6270]">{t.item}</td>
                                  <td className="px-4 py-3 font-mono text-[11px] text-[#5d6270]">
                                    {t.ref}
                                  </td>
                                  <td className="px-4 py-3 font-medium text-emerald-700">
                                    ₹{Number(t.amountInr).toLocaleString('en-IN')}
                                  </td>
                                  <td className="px-4 py-3 text-[#5d6270]">{t.createdAt}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}

            {/* REPORTS & ANALYTICS TAB */}
            {activeTab === 'reports' && (
              <div className="space-y-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <h1 className="font-display text-2xl font-medium text-[#0a0a0b]">
                      Executive Reports & Analytics
                    </h1>
                    <p className="text-xs text-[#5d6270]">
                      Conversion funnel, country demand, ₹5,000/mo ARR, and SLA metrics.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex rounded-[15px] border border-[#e7e8ec] bg-white p-1">
                      {['7D', '30D', 'Q4', 'ALL'].map((rng) => (
                        <button
                          key={rng}
                          onClick={() => setReportRange(rng)}
                          className={`rounded-[15px] px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                            reportRange === rng
                              ? 'bg-[#0847BA] text-white'
                              : 'text-[#5d6270] hover:bg-[#f9fafc]'
                          }`}
                        >
                          {rng}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={handleExportCsv}
                      className="btn-brand-orange inline-flex items-center gap-1.5 rounded-[15px] px-4 py-2 text-xs font-medium cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" /> Export CSV
                    </button>
                  </div>
                </div>

                {/* Executive Report Metrics */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                  <div className="storsee-card rounded-[15px] p-4 sm:p-5">
                    <span className="text-[11px] font-medium text-[#5d6270]">
                      Annual Run Rate (ARR)
                    </span>
                    <p className="font-display mt-1.5 text-2xl font-medium text-[#0a0a0b] sm:text-3xl">
                      ₹{(liveMRR * 12).toLocaleString('en-IN')}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-0.5 text-[11px] font-medium text-emerald-600">
                      <ArrowUpRight className="h-3.5 w-3.5" /> +18.4% vs last period
                    </span>
                  </div>

                  <div className="storsee-card rounded-[15px] p-4 sm:p-5">
                    <span className="text-[11px] font-medium text-[#5d6270]">
                      Consultations Pipeline
                    </span>
                    <p className="font-display mt-1.5 text-2xl font-medium text-[#0847BA] sm:text-3xl">
                      ${Math.round(totalPipelineValue * rangeMultiplier + 4200).toLocaleString()}
                    </p>
                    <span className="mt-1 block text-[11px] font-medium text-[#5d6270]">
                      {Math.round((leads.length + 14) * rangeMultiplier)} qualified files
                    </span>
                  </div>

                  <div className="storsee-card rounded-[15px] p-4 sm:p-5">
                    <span className="text-[11px] font-medium text-[#5d6270]">
                      Passport Verify Rate
                    </span>
                    <p className="font-display mt-1.5 text-2xl font-medium text-emerald-700 sm:text-3xl">
                      {customers.length
                        ? `${Math.round((verifiedPassportsCount / customers.length) * 100)}%`
                        : '94%'}
                    </p>
                    <span className="mt-1 block text-[11px] text-[#5d6270]">Avg check: 42 secs</span>
                  </div>

                  <div className="storsee-card rounded-[15px] p-4 sm:p-5">
                    <span className="text-[11px] font-medium text-[#5d6270]">
                      Avg WhatsApp SLA
                    </span>
                    <p className="font-display mt-1.5 text-2xl font-medium text-[#FE9203] sm:text-3xl">
                      6.2 min
                    </p>
                    <span className="mt-1 block text-[11px] font-medium text-emerald-600">
                      97% within 15 mins
                    </span>
                  </div>
                </div>

                {/* Funnel + Country Demand */}
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-6">
                    <h2 className="font-display text-base font-medium text-[#0a0a0b]">
                      Applicant-to-WhatsApp Conversion Funnel ({reportRange})
                    </h2>
                    <div className="mt-5 space-y-3.5">
                      {[
                        {
                          stage: '1. Traveler Registrations + Country Select',
                          count: Math.round(420 * rangeMultiplier),
                          pct: 100,
                          color: 'from-[#0847BA] to-blue-500',
                        },
                        {
                          stage: `2. Paid ₹${CUSTOMER_COUNTRY_PASS_INR} 24h Pass`,
                          count: Math.round(356 * rangeMultiplier),
                          pct: 85,
                          color: 'from-[#0847BA] to-[#FE9203]',
                        },
                        {
                          stage: '3. Viewed Selected Country Agents',
                          count: Math.round(298 * rangeMultiplier),
                          pct: 71,
                          color: 'from-[#FE9203] to-orange-400',
                        },
                        {
                          stage: '4. Connected with Advisor on WhatsApp',
                          count: Math.round(241 * rangeMultiplier),
                          pct: 57,
                          color: 'from-emerald-600 to-emerald-500',
                        },
                      ].map((row) => (
                        <div key={row.stage}>
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="font-medium text-[#0a0a0b]">{row.stage}</span>
                            <span className="font-mono text-[#5d6270]">
                              {row.count} ({row.pct}%)
                            </span>
                          </div>
                          <div className="h-3 w-full overflow-hidden rounded-[15px] bg-[#f1f3f7]">
                            <div
                              className={`h-full rounded-[15px] bg-gradient-to-r ${row.color}`}
                              style={{ width: `${row.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-6">
                    <h2 className="font-display text-base font-medium text-[#0a0a0b]">
                      Demand by Destination Corridor
                    </h2>
                    <div className="mt-5 space-y-3">
                      {[
                        { name: '🇨🇦 Canada (Study & PR)', share: 34, img: '/images/dest-canada.jpg' },
                        { name: '🇬🇧 United Kingdom (Skilled Worker)', share: 24, img: '/images/dest-uk.jpg' },
                        { name: '🇦🇺 Australia (Subclass 500/190)', share: 17, img: '/images/dest-australia.jpg' },
                        { name: '🇩🇪 Germany (Opportunity Card)', share: 14, img: '/images/dest-germany.jpg' },
                        { name: '🇦🇪 UAE & Schengen', share: 11, img: '/images/dest-uae.jpg' },
                      ].map((d) => (
                        <div key={d.name} className="flex items-center gap-3">
                          <img
                            src={d.img}
                            alt={d.name}
                            className="h-8 w-8 shrink-0 rounded-[15px] object-cover"
                          />
                          <div className="flex-1">
                            <div className="mb-1 flex justify-between text-xs">
                              <span className="font-medium text-[#0a0a0b]">{d.name}</span>
                              <span className="font-mono font-medium text-[#0847BA]">
                                {d.share}%
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-[15px] bg-[#f1f3f7]">
                              <div
                                className="h-full rounded-[15px] bg-gradient-to-r from-[#0847BA] to-[#FE9203]"
                                style={{ width: `${d.share * 2.5}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Agent Leaderboard */}
                <div className="storsee-card rounded-[15px] p-5 sm:p-6">
                  <h2 className="font-display mb-4 text-base font-medium text-[#0a0a0b]">
                    Agent Performance & SLA Leaderboard
                  </h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#f9fafc] text-[11px] font-medium uppercase text-[#5d6270]">
                        <tr>
                          <th className="px-4 py-3">Advisor</th>
                          <th className="px-4 py-3">License ID</th>
                          <th className="px-4 py-3">Plan</th>
                          <th className="px-4 py-3">Cases</th>
                          <th className="px-4 py-3">Rating</th>
                          <th className="px-4 py-3">KYC Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e7e8ec]">
                        {agents.map((ag) => (
                          <tr key={ag.id} className="hover:bg-[#f9fafc]">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={ag.avatar}
                                  alt={ag.name}
                                  className="h-9 w-9 rounded-[15px] object-cover"
                                />
                                <div>
                                  <p className="font-medium text-[#0a0a0b]">{ag.name}</p>
                                  <p className="text-[11px] text-[#5d6270]">{ag.agency}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 font-mono text-[#0847BA]">
                              {ag.licenseNumber}
                            </td>
                            <td className="px-4 py-3 text-[#5d6270]">
                              {ag.subscriptionStatus === 'active' ? '₹5,000/mo Active' : 'Unpaid'}
                            </td>
                            <td className="px-4 py-3 font-medium text-[#0a0a0b]">
                              {ag.clientsHelped}+
                            </td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center gap-1 font-medium text-[#FE9203]">
                                <Star className="h-3.5 w-3.5 fill-[#FE9203] text-[#FE9203]" />
                                {ag.rating}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`rounded-[15px] px-2.5 py-0.5 text-[10px] font-medium uppercase ${
                                  ag.verificationStatus === 'verified'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-orange-100 text-orange-800'
                                }`}
                              >
                                {ag.verificationStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* INSPECT AGENT DOCS MODAL */}
      {inspectAgent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[15px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e7e8ec] pb-4">
              <div className="flex items-center gap-3">
                <img
                  src={inspectAgent.avatar}
                  alt={inspectAgent.name}
                  className="h-12 w-12 rounded-[15px] object-cover"
                />
                <div>
                  <h3 className="font-display text-base font-medium text-[#0a0a0b]">
                    {inspectAgent.name}
                  </h3>
                  <p className="text-xs text-[#5d6270]">
                    {inspectAgent.agency} • {inspectAgent.licenseNumber}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInspectAgent(null)}
                className="rounded-[15px] p-1.5 text-[#5d6270] hover:bg-[#f6f7f9] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              <h4 className="text-xs font-medium uppercase tracking-wider text-[#5d6270]">
                Uploaded Verification Documents
              </h4>
              {inspectAgent.documents.length === 0 ? (
                <p className="text-xs text-[#5d6270]">No documents uploaded yet.</p>
              ) : (
                inspectAgent.documents.map((doc) => (
                  <div
                    key={doc.name}
                    className="flex items-center justify-between rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-3.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="h-4 w-4 text-[#0847BA]" />
                      <div>
                        <p className="font-medium text-[#0a0a0b]">{doc.name}</p>
                        <p className="text-[11px] text-[#5d6270]">
                          {doc.type} • {doc.size}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-[15px] bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-800">
                      Valid Demo Scan
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setInspectAgent(null)}
                className="rounded-[15px] border border-[#e7e8ec] px-4 py-2 text-xs font-medium text-[#5d6270] cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  adminSetAgentVerification(inspectAgent.id, 'verified');
                  setInspectAgent(null);
                }}
                className="btn-brand-blue rounded-[15px] px-4 py-2 text-xs font-medium cursor-pointer"
              >
                Approve Agent
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INSPECT CUSTOMER PASSPORT MODAL */}
      {inspectCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[15px] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-base font-medium text-[#0a0a0b]">
                Passport Inspection — {inspectCustomer.name}
              </h3>
              <button
                onClick={() => setInspectCustomer(null)}
                className="rounded-[15px] p-1.5 text-[#5d6270] hover:bg-[#f6f7f9] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <PassportPreviewCard
              fullName={inspectCustomer.name}
              passportNumber={inspectCustomer.passportNumber}
              nationality={inspectCustomer.nationality}
              dob={inspectCustomer.dob}
              expiry={inspectCustomer.passportExpiry}
              status={inspectCustomer.verificationStatus}
            />

            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setInspectCustomer(null)}
                className="rounded-[15px] border border-[#e7e8ec] px-4 py-2 text-xs font-medium text-[#5d6270] cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  adminSetCustomerVerification(inspectCustomer.id, 'verified');
                  setInspectCustomer(null);
                }}
                className="btn-brand-blue rounded-[15px] px-4 py-2 text-xs font-medium cursor-pointer"
              >
                Mark Passport Verified
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
