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
  FileText,
  Globe2,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import { SUBSCRIPTION_PLANS } from '../data/mockData';
import PassportPreviewCard from '../components/PassportPreviewCard';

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
    adminSetAgentVerification,
    adminSetCustomerVerification,
    adminToggleCountryPackagePrice,
    resetDemo,
    showToast,
  } = useDemo();

  const [activeTab, setActiveTab] = useState('overview');
  const [reportRange, setReportRange] = useState('30D');
  const [agentFilter, setAgentFilter] = useState('all');
  const [inspectAgent, setInspectAgent] = useState(null);
  const [inspectCustomer, setInspectCustomer] = useState(null);
  const [editingCountryId, setEditingCountryId] = useState(null);
  const [priceDraft, setPriceDraft] = useState('');

  // Calculate live MRR from active subscribed agents
  const activeSubscribedAgents = agents.filter((a) => a.subscriptionStatus === 'active');
  const liveMRR = activeSubscribedAgents.reduce((sum, ag) => {
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === ag.subscriptionPlan);
    return sum + (plan?.monthlyPrice || 0);
  }, 0);

  const pendingAgentsCount = agents.filter((a) => a.verificationStatus === 'pending').length;
  const pendingCustomersCount = customers.filter(
    (c) => c.verificationStatus === 'pending'
  ).length;
  const verifiedPassportsCount = customers.filter(
    (c) => c.verificationStatus === 'verified'
  ).length;

  // --- ADMIN LOGIN SCREEN ---
  if (!isAdminLoggedIn) {
    return (
      <div className="bg-royal-navy flex min-h-screen w-full flex-col items-center justify-center px-[15px] py-12 text-white md:px-[30px]">
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-slate-200 backdrop-blur-sm transition hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to VisaConnect Website
          </Link>
        </div>
        <div className="w-full max-w-md rounded-3xl border border-white/15 bg-slate-900/90 p-8 shadow-2xl backdrop-blur-xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-400 ring-1 ring-indigo-500/40">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold">VisaConnect Admin Console</h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            Manage agent KYC approvals, customer passport verifications, subscription revenue, country packages, and live WhatsApp connection logs.
          </p>

          <div className="mt-6 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-indigo-300">Demo Super Admin</span>
              <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-200">
                Vikram Patel
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-300">
              {pendingAgentsCount} Agent(s) & {pendingCustomersCount} Passport(s) awaiting review
            </p>
            <button
              onClick={loginAdmin}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 py-3 text-xs font-extrabold text-white shadow-lg transition hover:bg-indigo-400 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>Enter Demo Admin Console →</span>
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loginAdmin();
            }}
            className="mt-5 space-y-3 border-t border-slate-800 pt-5"
          >
            <div>
              <label className="block text-[11px] font-semibold text-slate-400">
                Admin Email
              </label>
              <input
                type="email"
                defaultValue="admin@visaconnect.demo"
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400">
                Access Key
              </label>
              <input
                type="password"
                defaultValue="AdminDemo@2026"
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white outline-none focus:border-indigo-500"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl border border-slate-700 bg-slate-800 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    {
      id: 'agents',
      label: 'Agent Approvals',
      icon: Briefcase,
      badge: pendingAgentsCount > 0 ? pendingAgentsCount : null,
    },
    {
      id: 'customers',
      label: 'Passport Checks',
      icon: UserCheck,
      badge: pendingCustomersCount > 0 ? pendingCustomersCount : null,
    },
    { id: 'subscriptions', label: 'Subscriptions & MRR', icon: CreditCard },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'countries', label: 'Countries & Fees', icon: Globe2 },
    { id: 'logs', label: 'WhatsApp & Audit Logs', icon: MessageCircle },
  ];

  const rangeMultiplier =
    reportRange === '7D' ? 0.35 : reportRange === '30D' ? 1 : reportRange === 'Q4' ? 2.6 : 4.2;

  const totalPipelineValue = leads.reduce((sum, l) => sum + (Number(l.packagePrice) || 0), 0);

  const handleExportCsv = () => {
    const rows = [
      ['Type', 'Name', 'Country/Plan', 'Status', 'Value/Time'],
      ...agents.map((a) => [
        'Agent',
        a.name,
        a.subscriptionPlan || 'None',
        a.verificationStatus,
        a.agency,
      ]),
      ...customers.map((c) => [
        'Customer',
        c.name,
        c.nationality,
        c.verificationStatus,
        c.passportNumber,
      ]),
      ...leads.map((l) => [
        'WhatsApp Lead',
        l.customerName,
        `${l.countryName} (${l.packageTitle})`,
        l.status,
        `$${l.packagePrice}`,
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `visaconnect-report-${reportRange.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${reportRange} Admin Report CSV!`);
  };

  const filteredAgents =
    agentFilter === 'all'
      ? agents
      : agents.filter((a) => a.verificationStatus === agentFilter);

  const activeNavTitle =
    navItems.find((n) => n.id === activeTab)?.label || 'Dashboard Overview';

  return (
    <div className="min-h-screen w-full bg-[#f4f7fb]">
      <div className="flex min-h-screen w-full flex-col lg:flex-row">
        {/* LEFT SIDEBAR (Desktop) / TOP APP BAR (Mobile) */}
        <aside className="bg-royal-navy border-b border-blue-900/30 text-slate-300 lg:min-h-screen lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="flex h-full flex-col justify-between px-[15px] py-4 lg:p-5">
            <div>
              {/* Admin Brand Mark */}
              <div className="mb-4 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950">
                    <Globe2 className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-sm font-medium tracking-tight text-white">
                      Visa<span className="text-amber-400">Connect</span>
                    </span>
                    <span className="block text-[10px] uppercase tracking-widest text-slate-400">
                      Admin Console
                    </span>
                  </div>
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-2.5 py-1.5 text-[11px] text-slate-200 hover:bg-white/20 lg:hidden"
                >
                  <ArrowLeft className="h-3 w-3" /> Site
                </Link>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/10 p-3 ring-1 ring-white/15 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950">
                    VP
                  </div>
                  <div>
                    <p className="text-xs text-white">Vikram Patel</p>
                    <p className="text-[11px] text-amber-300">Super Admin • Live</p>
                  </div>
                </div>

                {/* Mobile quick actions */}
                <div className="flex items-center gap-1.5 lg:hidden">
                  <button
                    onClick={resetDemo}
                    className="rounded-xl bg-white/10 p-2 text-slate-200 hover:bg-white/20 cursor-pointer"
                    title="Reset Demo"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={logoutAdmin}
                    className="rounded-xl bg-white/10 p-2 text-slate-200 hover:bg-white/20 cursor-pointer"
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
                      className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs transition cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-sm'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <item.icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </span>
                      {item.badge && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                            active ? 'bg-slate-950 text-amber-300' : 'bg-amber-500 text-slate-950'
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

            <div className="mt-6 hidden space-y-1.5 border-t border-white/10 pt-4 lg:block">
              <Link
                to="/"
                className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Website
              </Link>
              <button
                onClick={resetDemo}
                className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs text-slate-300 hover:bg-white/10 hover:text-amber-300 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Demo State
              </button>
              <button
                onClick={logoutAdmin}
                className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out Admin
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN CONSOLE WORKSPACE (100% Width) */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Dedicated Compact Admin Workspace Topbar (No public website navbar) */}
          <div className="hidden items-center justify-between border-b border-slate-200 bg-white px-[30px] py-3.5 lg:flex">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1 text-[11px] text-emerald-700 ring-1 ring-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live Operations
              </span>
              <span className="text-xs text-slate-400">/</span>
              <span className="text-sm text-slate-900">{activeNavTitle}</span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/customer"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
              >
                Customer Portal
              </Link>
              <Link
                to="/agent"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
              >
                Agent Portal
              </Link>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-xl bg-royal-navy px-3.5 py-1.5 text-xs text-white hover:opacity-95"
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
                  <h1 className="text-2xl font-extrabold text-slate-900">
                    Platform Operations Overview
                  </h1>
                  <p className="text-xs text-slate-500">
                    Real-time state synced across Customer, Agent, and Admin demo portals.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setActiveTab('reports')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-100 cursor-pointer"
                  >
                    <BarChart3 className="h-3.5 w-3.5" /> Reports & Analytics
                  </button>
                  {(pendingAgentsCount > 0 || pendingCustomersCount > 0) && (
                    <button
                      onClick={() =>
                        setActiveTab(pendingAgentsCount > 0 ? 'agents' : 'customers')
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-sm hover:bg-amber-400 cursor-pointer"
                    >
                      <Clock className="h-3.5 w-3.5" />
                      <span>
                        Review {pendingAgentsCount + pendingCustomersCount} Pending
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* KPI Strip (2x2 native grid on mobile, 4-col on desktop) */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500 sm:text-xs">
                      Subscription MRR
                    </span>
                    <TrendingUp className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">${liveMRR}</p>
                  <p className="mt-1 text-[10px] font-semibold text-emerald-600 sm:text-[11px]">
                    {activeSubscribedAgents.length} active plans
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500 sm:text-xs">
                      Verified Agents
                    </span>
                    <Briefcase className="h-4 w-4 text-amber-600" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    {agents.filter((a) => a.verificationStatus === 'verified').length} /{' '}
                    {agents.length}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold text-amber-700 sm:text-[11px]">
                    {pendingAgentsCount} pending
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500 sm:text-xs">
                      Verified Passports
                    </span>
                    <UserCheck className="h-4 w-4 text-indigo-600" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    {verifiedPassportsCount} / {customers.length}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500 sm:text-[11px]">
                    {pendingCustomersCount} awaiting review
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500 sm:text-xs">
                      WhatsApp Chats
                    </span>
                    <MessageCircle className="h-4 w-4 text-[#128C7E]" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">{leads.length}</p>
                  <p className="mt-1 text-[10px] font-semibold text-[#128C7E] sm:text-[11px]">
                    Live Handoffs
                  </p>
                </div>
              </div>

              {/* Charts + Live Feed */}
              <div className="grid gap-6 lg:grid-cols-12">
                {/* Bar Chart */}
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Monthly Consultations & Agent Subscriptions (Demo)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Simulated platform traction across top destinations
                  </p>

                  <div className="mt-6 flex h-52 items-end gap-3 border-b border-slate-100 pb-3">
                    {[
                      { m: 'Jul', v: 38 },
                      { m: 'Aug', v: 52 },
                      { m: 'Sep', v: 64 },
                      { m: 'Oct', v: 75 },
                      { m: 'Nov', v: 88 },
                      { m: 'Dec', v: 96 },
                    ].map((bar) => (
                      <div key={bar.m} className="flex flex-1 flex-col items-center gap-2">
                        <div className="relative flex w-full items-end justify-center rounded-t-xl bg-slate-100 h-40">
                          <div
                            className="w-full rounded-t-xl bg-gradient-to-t from-indigo-600 to-amber-400 transition-all duration-500"
                            style={{ height: `${bar.v}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-bold text-slate-600">{bar.m}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Live Platform Activity Feed */}
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-slate-900">
                      Live Activity Feed
                    </h2>
                    <Activity className="h-4 w-4 text-indigo-600" />
                  </div>
                  <div className="mt-4 max-h-60 space-y-3 overflow-y-auto pr-1">
                    {logs.map((log) => (
                      <div
                        key={log.id}
                        className="rounded-2xl border border-slate-100 bg-slate-50 p-3 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{log.title}</span>
                          <span className="text-[10px] text-slate-400">{log.time}</span>
                        </div>
                        <p className="mt-0.5 text-slate-600">{log.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AGENT APPROVALS TAB */}
          {activeTab === 'agents' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-900">
                    Agent KYC & License Approvals
                  </h1>
                  <p className="text-xs text-slate-500">
                    Inspect uploaded documents and approve or reject agents. Changes reflect immediately in the Agent Panel!
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['all', 'pending', 'verified', 'not_submitted'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setAgentFilter(f)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize cursor-pointer ${
                        agentFilter === f
                          ? 'bg-slate-900 text-white'
                          : 'bg-white text-slate-600 ring-1 ring-slate-200'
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
                    className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={ag.avatar}
                        alt={ag.name}
                        className="h-14 w-14 rounded-2xl object-cover"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-extrabold text-slate-900">{ag.name}</h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              ag.verificationStatus === 'verified'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ag.verificationStatus === 'pending'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {ag.verificationStatus.replace('_', ' ')}
                          </span>
                          {ag.subscriptionStatus === 'active' && (
                            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-bold text-indigo-800">
                              Plan: {ag.subscriptionPlan}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          {ag.agency} • License: <strong>{ag.licenseNumber}</strong> •{' '}
                          {ag.documents.length} doc(s)
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => setInspectAgent(ag)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" /> Inspect Docs
                      </button>

                      {ag.verificationStatus !== 'verified' && (
                        <button
                          onClick={() => adminSetAgentVerification(ag.id, 'verified')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve Agent
                        </button>
                      )}

                      {ag.verificationStatus !== 'rejected' && (
                        <button
                          onClick={() => adminSetAgentVerification(ag.id, 'rejected')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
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

          {/* CUSTOMER PASSPORT CHECKS TAB */}
          {activeTab === 'customers' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  Customer Passport Verifications
                </h1>
                <p className="text-xs text-slate-500">
                  Review submitted demo passports and approve or reset customer verification status.
                </p>
              </div>

              <div className="space-y-4">
                {customers.map((cust) => (
                  <div
                    key={cust.id}
                    className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-extrabold text-slate-900">{cust.name}</h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            cust.verificationStatus === 'verified'
                              ? 'bg-emerald-100 text-emerald-800'
                              : cust.verificationStatus === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {cust.verificationStatus.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {cust.email} • Passport: <strong className="font-mono">{cust.passportNumber}</strong> •{' '}
                        {cust.nationality}
                      </p>
                      {cust.uploadedFile && (
                        <p className="mt-1 text-[11px] font-medium text-indigo-700">
                          File: {cust.uploadedFile}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => setInspectCustomer(cust)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" /> View Passport Card
                      </button>

                      {cust.verificationStatus !== 'verified' ? (
                        <button
                          onClick={() => adminSetCustomerVerification(cust.id, 'verified')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 cursor-pointer"
                        >
                          <BadgeCheck className="h-3.5 w-3.5" /> Verify Passport
                        </button>
                      ) : (
                        <button
                          onClick={() => adminSetCustomerVerification(cust.id, 'pending')}
                          className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 cursor-pointer"
                        >
                          Set Pending
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SUBSCRIPTIONS TAB */}
          {activeTab === 'subscriptions' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  Agent Subscriptions & Revenue
                </h1>
                <p className="text-xs text-slate-500">
                  Total Monthly Recurring Revenue (MRR): <strong className="text-emerald-700">${liveMRR}/mo</strong>
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {SUBSCRIPTION_PLANS.map((plan) => {
                  const count = agents.filter(
                    (a) => a.subscriptionStatus === 'active' && a.subscriptionPlan === plan.id
                  ).length;
                  return (
                    <div
                      key={plan.id}
                      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <span className="text-xs font-bold text-amber-600">{plan.name}</span>
                      <p className="mt-1 text-2xl font-extrabold text-slate-900">
                        {count} Agent(s)
                      </p>
                      <p className="text-xs text-slate-500">
                        ${count * plan.monthlyPrice}/mo revenue (${plan.monthlyPrice}/seat)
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
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={ag.avatar}
                          alt={ag.name}
                          className="h-10 w-10 rounded-xl object-cover"
                        />
                        <div>
                          <p className="text-xs font-extrabold text-slate-900">{ag.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {plan ? `${plan.name} • $${plan.monthlyPrice}/mo` : 'Not Subscribed'}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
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
              <div className="hidden overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm md:block">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5">Agent / Agency</th>
                      <th className="px-5 py-3.5">Plan</th>
                      <th className="px-5 py-3.5">Monthly Fee</th>
                      <th className="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {agents.map((ag) => {
                      const plan = SUBSCRIPTION_PLANS.find((p) => p.id === ag.subscriptionPlan);
                      return (
                        <tr key={ag.id}>
                          <td className="px-5 py-3.5 font-bold text-slate-900">
                            {ag.name}{' '}
                            <span className="block font-normal text-slate-500">{ag.agency}</span>
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-slate-700">
                            {plan ? plan.name : 'Not Subscribed'}
                          </td>
                          <td className="px-5 py-3.5 font-bold text-slate-900">
                            {plan ? `$${plan.monthlyPrice}/mo` : '—'}
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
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
                <h1 className="text-2xl font-extrabold text-slate-900">
                  Destinations & Package Pricing
                </h1>
                <p className="text-xs text-slate-500">
                  Adjust demo starting prices across all 12 countries.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {countries.map((c) => {
                  const isEditing = editingCountryId === c.id;
                  return (
                    <div
                      key={c.id}
                      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={c.image}
                            alt={c.name}
                            className="h-10 w-10 rounded-xl object-cover ring-1 ring-slate-200"
                          />
                          <div>
                            <h3 className="text-sm font-extrabold text-slate-900">
                              {c.flag} {c.name}
                            </h3>
                            <p className="text-[11px] text-slate-500">
                              {c.packages.length} packages • {c.avgProcessing}
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                          {c.approvalRate}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                        {isEditing ? (
                          <div className="flex w-full items-center gap-2">
                            <input
                              type="number"
                              value={priceDraft}
                              onChange={(e) => setPriceDraft(e.target.value)}
                              className="w-24 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-bold"
                            />
                            <button
                              onClick={() => {
                                adminToggleCountryPackagePrice(c.id, priceDraft);
                                setEditingCountryId(null);
                              }}
                              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <>
                            <span className="text-sm font-extrabold text-slate-900">
                              From ${c.startingPrice}
                            </span>
                            <button
                              onClick={() => {
                                setEditingCountryId(c.id);
                                setPriceDraft(String(c.startingPrice));
                              }}
                              className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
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

          {/* WHATSAPP & AUDIT LOGS TAB */}
          {activeTab === 'logs' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  WhatsApp Connection Logs
                </h1>
                <p className="text-xs text-slate-500">
                  Every Customer ↔ Agent WhatsApp handoff initiated on VisaConnect.
                </p>
              </div>

              {/* Mobile WhatsApp Logs Card List */}
              <div className="space-y-3 md:hidden">
                {leads.map((l) => (
                  <div
                    key={l.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-slate-900">
                        {l.customerName}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        {l.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-amber-700">
                      {l.countryName} • {l.packageTitle} (${l.packagePrice})
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Agent: {l.agentName}</span>
                      <span>{l.createdAt}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop WhatsApp Logs Table */}
              <div className="hidden overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm md:block">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5">Traveler</th>
                      <th className="px-5 py-3.5">Destination & Package</th>
                      <th className="px-5 py-3.5">Assigned Agent</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leads.map((l) => (
                      <tr key={l.id}>
                        <td className="px-5 py-3.5 font-bold text-slate-900">
                          {l.customerName}
                          <span className="block font-normal text-slate-500">
                            {l.customerPhone}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="font-semibold text-slate-800">{l.countryName}</span>
                          <span className="block text-slate-500">
                            {l.packageTitle} (${l.packagePrice})
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-slate-800">
                          {l.agentName}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                            {l.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-500">{l.createdAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REPORTS & ANALYTICS TAB */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              {/* Top Controls */}
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-900">
                    Executive Reports & Analytics
                  </h1>
                  <p className="text-xs text-slate-500">
                    Conversion funnel, country demand, subscription ARR, and advisor SLA metrics.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex rounded-xl border border-slate-200 bg-white p-1">
                    {['7D', '30D', 'Q4', 'ALL'].map((rng) => (
                      <button
                        key={rng}
                        onClick={() => setReportRange(rng)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                          reportRange === rng
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {rng}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-sm hover:brightness-105 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" /> Export CSV
                  </button>
                </div>
              </div>

              {/* Executive 2x2 / 4-col Report Metrics */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <span className="text-[11px] font-semibold text-slate-500">Annual Run Rate (ARR)</span>
                  <p className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    ${(liveMRR * 12).toLocaleString()}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-600">
                    <ArrowUpRight className="h-3.5 w-3.5" /> +18.4% vs last period
                  </span>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <span className="text-[11px] font-semibold text-slate-500">Consultations Pipeline</span>
                  <p className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    ${Math.round(totalPipelineValue * rangeMultiplier + 4200).toLocaleString()}
                  </p>
                  <span className="mt-1 block text-[11px] font-semibold text-indigo-700">
                    {Math.round((leads.length + 14) * rangeMultiplier)} qualified files
                  </span>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <span className="text-[11px] font-semibold text-slate-500">Passport Verify Rate</span>
                  <p className="mt-1.5 text-2xl font-extrabold text-emerald-700 sm:text-3xl">
                    {customers.length
                      ? `${Math.round((verifiedPassportsCount / customers.length) * 100)}%`
                      : '94%'}
                  </p>
                  <span className="mt-1 block text-[11px] text-slate-500">Avg check: 42 secs</span>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <span className="text-[11px] font-semibold text-slate-500">Avg WhatsApp SLA</span>
                  <p className="mt-1.5 text-2xl font-extrabold text-amber-600 sm:text-3xl">
                    6.2 min
                  </p>
                  <span className="mt-1 block text-[11px] font-semibold text-emerald-600">
                    97% within 15 mins
                  </span>
                </div>
              </div>

              {/* Conversion Funnel + Country Demand Breakdown */}
              <div className="grid gap-6 lg:grid-cols-12">
                {/* Funnel */}
                <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-6">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Applicant-to-WhatsApp Conversion Funnel ({reportRange})
                  </h2>
                  <p className="text-xs text-slate-500">
                    End-to-end drop-off tracking across onboarding steps
                  </p>

                  <div className="mt-5 space-y-3.5">
                    {[
                      {
                        stage: '1. Applicant Portal Logins',
                        count: Math.round(420 * rangeMultiplier),
                        pct: 100,
                        color: 'from-slate-800 to-slate-700',
                      },
                      {
                        stage: '2. Passports Uploaded & Verified',
                        count: Math.round(356 * rangeMultiplier),
                        pct: 85,
                        color: 'from-indigo-600 to-blue-500',
                      },
                      {
                        stage: '3. Country Visa Package Inspected',
                        count: Math.round(298 * rangeMultiplier),
                        pct: 71,
                        color: 'from-amber-500 to-orange-500',
                      },
                      {
                        stage: '4. Connected with Agent on WhatsApp',
                        count: Math.round(241 * rangeMultiplier),
                        pct: 57,
                        color: 'from-emerald-600 to-emerald-500',
                      },
                    ].map((row) => (
                      <div key={row.stage}>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800">{row.stage}</span>
                          <span className="font-mono font-bold text-slate-600">
                            {row.count} ({row.pct}%)
                          </span>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${row.color} transition-all duration-500`}
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top Destinations & Visa Streams */}
                <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-6">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Demand by Destination & Visa Category
                  </h2>
                  <p className="text-xs text-slate-500">
                    Share of verified traveler inquiries by jurisdiction
                  </p>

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
                          className="h-8 w-8 shrink-0 rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <div className="mb-1 flex justify-between text-xs">
                            <span className="font-bold text-slate-800">{d.name}</span>
                            <span className="font-mono font-bold text-amber-700">{d.share}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#0B1D3D] to-amber-500"
                              style={{ width: `${d.share * 2.5}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Agent Performance & SLA Leaderboard */}
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Agent Performance & SLA Leaderboard
                    </h2>
                    <p className="text-xs text-slate-500">
                      Live verification status, active subscription tier, and client response scores
                    </p>
                  </div>
                </div>

                {/* Mobile Agent Cards */}
                <div className="space-y-3 md:hidden">
                  {agents.map((ag) => (
                    <div
                      key={ag.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={ag.avatar}
                            alt={ag.name}
                            className="h-10 w-10 rounded-xl object-cover"
                          />
                          <div>
                            <p className="text-xs font-extrabold text-slate-900">{ag.name}</p>
                            <p className="text-[11px] text-slate-500">{ag.agency}</p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                          <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> {ag.rating}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-600">
                        <span>{ag.clientsHelped}+ files</span>
                        <span>Plan: {ag.subscriptionPlan || 'None'}</span>
                        <span className="font-bold text-emerald-700">
                          {ag.verificationStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Agent Table */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Advisor</th>
                        <th className="px-4 py-3">License ID</th>
                        <th className="px-4 py-3">Plan</th>
                        <th className="px-4 py-3">Cases Cleared</th>
                        <th className="px-4 py-3">Client Rating</th>
                        <th className="px-4 py-3">KYC Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {agents.map((ag) => (
                        <tr key={ag.id}>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={ag.avatar}
                                alt={ag.name}
                                className="h-9 w-9 rounded-xl object-cover"
                              />
                              <div>
                                <p className="font-bold text-slate-900">{ag.name}</p>
                                <p className="text-[11px] text-slate-500">{ag.agency}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono font-semibold text-indigo-700">
                            {ag.licenseNumber}
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-700">
                            {ag.subscriptionPlan || 'Not Subscribed'}
                          </td>
                          <td className="px-4 py-3 font-bold text-slate-900">
                            {ag.clientsHelped}+
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              {ag.rating}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                ag.verificationStatus === 'verified'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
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
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <img
                  src={inspectAgent.avatar}
                  alt={inspectAgent.name}
                  className="h-12 w-12 rounded-2xl object-cover"
                />
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {inspectAgent.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {inspectAgent.agency} • {inspectAgent.licenseNumber}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInspectAgent(null)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Uploaded Verification Documents
              </h4>
              {inspectAgent.documents.length === 0 ? (
                <p className="text-xs text-slate-500">No documents uploaded yet.</p>
              ) : (
                inspectAgent.documents.map((doc) => (
                  <div
                    key={doc.name}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="h-4 w-4 text-indigo-600" />
                      <div>
                        <p className="font-bold text-slate-900">{doc.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {doc.type} • {doc.size}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      Valid Demo Scan
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setInspectAgent(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  adminSetAgentVerification(inspectAgent.id, 'verified');
                  setInspectAgent(null);
                }}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 cursor-pointer"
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
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                Passport Inspection — {inspectCustomer.name}
              </h3>
              <button
                onClick={() => setInspectCustomer(null)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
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
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  adminSetCustomerVerification(inspectCustomer.id, 'verified');
                  setInspectCustomer(null);
                }}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 cursor-pointer"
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
