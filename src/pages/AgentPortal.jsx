import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  FileCheck2,
  FileText,
  Globe2,
  LogOut,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Users,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import { SUBSCRIPTION_PLANS } from '../data/mockData';

function AgentStepper({ currentStep }) {
  const steps = [
    { id: 1, label: 'Agent Login' },
    { id: 2, label: 'Upload Docs' },
    { id: 3, label: 'Verification' },
    { id: 4, label: 'Subscription' },
    { id: 5, label: 'Connect Clients' },
  ];
  return (
    <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {steps.map((s) => {
          const done = currentStep > s.id;
          const active = currentStep === s.id;
          return (
            <div
              key={s.id}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                active
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : done
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-slate-50 text-slate-400'
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                  active
                    ? 'bg-slate-950 text-amber-400'
                    : done
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 text-slate-500'
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : s.id}
              </span>
              <span className="truncate">{s.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AgentTopBar({ activeAgent, onLogout }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
      <div className="flex items-center gap-3.5">
        <img
          src={activeAgent.avatar}
          alt={activeAgent.name}
          className="h-12 w-12 rounded-2xl object-cover ring-2 ring-amber-400/50"
        />
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-extrabold text-slate-900">{activeAgent.name}</h1>
            {activeAgent.verificationStatus === 'verified' ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                <BadgeCheck className="h-3.5 w-3.5" /> Verified Specialist
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                <Clock className="h-3.5 w-3.5" /> {activeAgent.verificationStatus.replace('_', ' ')}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            {activeAgent.agency} • WhatsApp: {activeAgent.whatsappDisplay}
          </p>
        </div>
      </div>

      <button
        onClick={onLogout}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
      >
        <LogOut className="h-3.5 w-3.5" /> Switch / Sign Out
      </button>
    </div>
  );
}

export default function AgentPortal() {
  const {
    agents,
    activeAgent,
    countries,
    leads,
    customers,
    loginAgent,
    createNewDemoAgent,
    logoutAgent,
    submitAgentDocuments,
    verifyAgentDemo,
    activateAgentSubscription,
    updateLeadStatus,
    initiateWhatsAppConnection,
    showToast,
  } = useDemo();

  // Auth form state
  const [authMode, setAuthMode] = useState('login');
  const [regName, setRegName] = useState('');
  const [regAgency, setRegAgency] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regWhatsapp, setRegWhatsapp] = useState('');

  // Doc upload state
  const [docForm, setDocForm] = useState({
    agency: '',
    licenseNumber: 'RCIC-R709412',
    whatsapp: '+91 98200 11223',
    selectedCountries: ['canada', 'united-kingdom', 'germany'],
    files: [],
  });

  // Subscription state
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [selectedPlan, setSelectedPlan] = useState('growth-pro');

  // Workspace tab
  const [workspaceTab, setWorkspaceTab] = useState('leads'); // 'leads' | 'subscription'
  const [leadFilter, setLeadFilter] = useState('All');

  // Helper: Progress Stepper
  const currentStep = !activeAgent
    ? 1
    : activeAgent.verificationStatus === 'not_submitted'
    ? 2
    : activeAgent.verificationStatus === 'pending' || activeAgent.verificationStatus === 'rejected'
    ? 3
    : activeAgent.subscriptionStatus !== 'active'
    ? 4
    : 5;

  // --- STAGE 1: AGENT LOGIN / ONBOARDING ---
  if (!activeAgent) {
    const handleStartFreshDemo = () => {
      createNewDemoAgent({
        name: 'Priya Nair',
        email: 'priya@globalvisahub.demo',
        agency: 'GlobalVisa Hub Advisory',
        whatsapp: '+91 98200 11223',
        countries: ['canada', 'united-kingdom', 'germany'],
        startAtStage: 'fresh',
      });
    };

    const handleRegSubmit = (e) => {
      e.preventDefault();
      createNewDemoAgent({
        name: regName || 'Priya Nair',
        email: regEmail || 'priya@globalvisahub.demo',
        agency: regAgency || 'GlobalVisa Hub Advisory',
        whatsapp: regWhatsapp || '+91 98200 11223',
        countries: ['canada', 'united-kingdom'],
        startAtStage: 'fresh',
      });
    };

    return (
      <div className="min-h-[calc(100vh-110px)] bg-[#f4f7fb] px-[15px] py-10 md:px-[30px]">
        <div className="mx-auto w-full max-w-[1440px]">
          <AgentStepper currentStep={currentStep} />

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left Info & Quick Demo Presets */}
            <div className="space-y-6 lg:col-span-5">
              <div className="bg-royal-navy rounded-3xl p-7 text-white shadow-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300 ring-1 ring-amber-400/30">
                  <Briefcase className="h-3.5 w-3.5" /> Agent Partner Portal
                </span>
                <h1 className="mt-4 text-3xl font-extrabold leading-tight">
                  Grow Your Visa Practice With{' '}
                  <span className="font-editorial italic text-amber-400">Verified Clients.</span>
                </h1>
                <p className="mt-3 text-xs leading-relaxed text-slate-300">
                  Complete license verification, pick a partner subscription plan, and receive passport-verified travelers ready to chat on WhatsApp.
                </p>

                <button
                  onClick={handleStartFreshDemo}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg transition hover:brightness-105 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Start Full Agent Demo (Step-by-Step)</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <p className="mt-2 text-center text-[11px] text-slate-400">
                  Walks through Doc Upload → Verification → Subscription → Client WhatsApp
                </p>
              </div>

              {/* Existing Partner Presets */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Or Jump Into an Existing Demo Agent
                </h3>
                <div className="mt-4 space-y-3">
                  {agents.slice(0, 3).map((ag) => (
                    <button
                      key={ag.id}
                      onClick={() => loginAgent(ag.id)}
                      className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-left transition hover:border-amber-400 hover:bg-amber-50/40 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={ag.avatar}
                          alt={ag.name}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900">{ag.name}</p>
                          <p className="text-[11px] text-slate-500">{ag.agency}</p>
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          ag.subscriptionStatus === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {ag.subscriptionStatus === 'active' ? 'Active Plan' : 'Pending Review'}
                      </span>
                    </button>
                  ))}
                  {agents[3] && (
                    <button
                      onClick={() => loginAgent(agents[3].id)}
                      className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-left transition hover:border-amber-400 hover:bg-amber-50/40 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={agents[3].avatar}
                          alt={agents[3].name}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900">{agents[3].name}</p>
                          <p className="text-[11px] text-slate-500">{agents[3].agency}</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                        Pending Verification
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Login / Register Form */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
              <div className="mb-6 grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
                <button
                  onClick={() => setAuthMode('login')}
                  className={`rounded-xl py-2.5 text-xs font-bold transition cursor-pointer ${
                    authMode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Partner Sign In
                </button>
                <button
                  onClick={() => setAuthMode('register')}
                  className={`rounded-xl py-2.5 text-xs font-bold transition cursor-pointer ${
                    authMode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Register New Agency (Demo)
                </button>
              </div>

              {authMode === 'login' ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    loginAgent('agent-sarah');
                  }}
                  className="space-y-4"
                >
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Sign In to Agent Workspace
                  </h2>
                  <p className="text-xs text-slate-500">
                    Sign in with demo partner credentials or use the quick launch buttons on the left.
                  </p>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Work Email
                    </label>
                    <input
                      type="email"
                      defaultValue="sarah@northstarvisa.demo"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Password
                    </label>
                    <input
                      type="password"
                      defaultValue="AgentDemo@2026"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div className="grid gap-3 pt-2 sm:grid-cols-2">
                    <button
                      type="submit"
                      className="rounded-xl bg-slate-900 py-3 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                    >
                      Sign In as Active Agent (Sarah)
                    </button>
                    <button
                      type="button"
                      onClick={handleStartFreshDemo}
                      className="rounded-xl border border-amber-300 bg-amber-50 py-3 text-xs font-bold text-amber-950 hover:bg-amber-100 cursor-pointer"
                    >
                      Demo Onboarding Flow →
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleRegSubmit} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-extrabold text-slate-900">
                      Register Visa Consultancy
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setRegName('Priya Nair');
                        setRegAgency('GlobalVisa Hub Advisory');
                        setRegEmail('priya@globalvisahub.demo');
                        setRegWhatsapp('+91 98200 11223');
                        showToast('Demo agency registration filled!', 'info');
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-200 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Auto-Fill Demo
                    </button>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Consultant Name
                      </label>
                      <input
                        type="text"
                        placeholder="Priya Nair"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Agency / Firm Name
                      </label>
                      <input
                        type="text"
                        placeholder="GlobalVisa Hub Advisory"
                        value={regAgency}
                        onChange={(e) => setRegAgency(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Business Email
                      </label>
                      <input
                        type="email"
                        placeholder="priya@globalvisahub.demo"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        WhatsApp Business Number
                      </label>
                      <input
                        type="text"
                        placeholder="+91 98200 11223"
                        value={regWhatsapp}
                        onChange={(e) => setRegWhatsapp(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-amber-500 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
                  >
                    Create Demo Agent & Upload Docs →
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Stage 2 follows below

  // --- STAGE 2: AGENT DOCUMENT UPLOAD ---
  if (activeAgent.verificationStatus === 'not_submitted') {
    const toggleCountry = (id) => {
      setDocForm((prev) => {
        const has = prev.selectedCountries.includes(id);
        return {
          ...prev,
          selectedCountries: has
            ? prev.selectedCountries.filter((c) => c !== id)
            : [...prev.selectedCountries, id],
        };
      });
    };

    const loadDemoDocs = () => {
      setDocForm((prev) => ({
        ...prev,
        agency: activeAgent.agency,
        licenseNumber: 'RCIC-R709412',
        whatsapp: activeAgent.whatsappDisplay,
        files: [
          { name: 'Immigration_License_2026.pdf', type: 'Immigration License', size: '1.4 MB', uploadedAt: '2026-12-03' },
          { name: 'Business_Registration_Cert.pdf', type: 'Business Registration', size: '910 KB', uploadedAt: '2026-12-03' },
          { name: 'Consultant_Gov_ID.jpg', type: 'Government ID', size: '620 KB', uploadedAt: '2026-12-03' },
        ],
      }));
      showToast('3 demo agent verification documents attached!', 'info');
    };

    const handleFileUpload = (e) => {
      const uploaded = Array.from(e.target.files || []).map((f) => ({
        name: f.name,
        type: 'Uploaded KYC Document',
        size: `${Math.max(120, Math.round(f.size / 1024))} KB`,
        uploadedAt: '2026-12-03',
      }));
      if (uploaded.length) {
        setDocForm((prev) => ({ ...prev, files: [...prev.files, ...uploaded] }));
        showToast(`${uploaded.length} document(s) attached.`);
      }
    };

    const handleSubmitDocs = (instantVerify) => {
      const filesToSave =
        docForm.files.length > 0
          ? docForm.files
          : [
              { name: 'Immigration_License_2026.pdf', type: 'Immigration License', size: '1.4 MB', uploadedAt: '2026-12-03' },
              { name: 'Business_Registration_Cert.pdf', type: 'Business Registration', size: '910 KB', uploadedAt: '2026-12-03' },
            ];
      submitAgentDocuments(
        activeAgent.id,
        {
          licenseNumber: docForm.licenseNumber,
          agency: docForm.agency || activeAgent.agency,
          whatsapp: docForm.whatsapp,
          countries: docForm.selectedCountries,
          documents: filesToSave,
        },
        instantVerify
      );
    };

    return (
      <div className="min-h-[calc(100vh-110px)] bg-slate-50 px-[15px] py-10 md:px-[30px]">
        <div className="mx-auto w-full max-w-[1440px]">
          <AgentTopBar activeAgent={activeAgent} onLogout={logoutAgent} />
          <AgentStepper currentStep={currentStep} />

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Upload Agent Credentials & KYC Documents
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Submit your immigration license, agency registration, and ID so Admin can verify your consultant badge.
                </p>
              </div>
              <button
                type="button"
                onClick={loadDemoDocs}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 px-3.5 py-2 text-xs font-bold text-amber-950 hover:bg-amber-200 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-700" /> Auto-Attach Demo Documents
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Immigration License / Registration ID
                </label>
                <input
                  type="text"
                  value={docForm.licenseNumber}
                  onChange={(e) => setDocForm({ ...docForm, licenseNumber: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  WhatsApp Lead Phone Number
                </label>
                <input
                  type="text"
                  value={docForm.whatsapp}
                  onChange={(e) => setDocForm({ ...docForm, whatsapp: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                />
              </div>
            </div>

            {/* Country Specializations */}
            <div className="mt-5">
              <label className="block text-xs font-semibold text-slate-700">
                Countries You Advise For
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {countries.slice(0, 8).map((c) => {
                  const selected = docForm.selectedCountries.includes(c.id);
                  return (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => toggleCountry(c.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        selected
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {c.flag} {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* File Dropzone */}
            <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-amber-400">
              <UploadCloud className="h-8 w-8 text-amber-600" />
              <p className="mt-2 text-sm font-semibold text-slate-800">
                Upload License PDF, Business Incorporation & Gov ID
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Multiple files supported • Or click "Auto-Attach Demo Documents" above
              </p>
              <input type="file" multiple onChange={handleFileUpload} className="hidden" />
            </label>

            {docForm.files.length > 0 && (
              <div className="mt-4 space-y-2">
                {docForm.files.map((f, idx) => (
                  <div
                    key={`${f.name}-${idx}`}
                    className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2 font-semibold text-emerald-950">
                      <FileText className="h-4 w-4 text-emerald-600" />
                      <span>{f.name}</span>
                    </div>
                    <span className="text-emerald-700">
                      {f.type} • {f.size}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => handleSubmitDocs(false)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800 cursor-pointer"
              >
                <span>Submit for Admin Verification →</span>
              </button>
              <button
                onClick={() => handleSubmitDocs(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-xs font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>Submit & Instant Demo Verify</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- STAGE 3: VERIFICATION PENDING / REJECTED ---
  if (activeAgent.verificationStatus !== 'verified') {
    return (
      <div className="min-h-[calc(100vh-110px)] bg-slate-50 px-[15px] py-10 md:px-[30px]">
        <div className="mx-auto w-full max-w-[1440px]">
          <AgentTopBar activeAgent={activeAgent} onLogout={logoutAgent} />
          <AgentStepper currentStep={currentStep} />

          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <Clock className="h-8 w-8" />
            </div>
            <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
              {activeAgent.verificationStatus === 'rejected'
                ? 'Verification Needs Resubmission'
                : 'Documents Submitted — Pending Verification'}
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-slate-600">
              Your license ({activeAgent.licenseNumber}) and {activeAgent.documents.length} KYC document(s) are now visible in the <strong>Admin Panel → Agent Approvals</strong> queue. Approve from Admin or simulate instant verification below to unlock Subscriptions.
            </p>

            {/* Uploaded files summary */}
            <div className="mx-auto mt-6 max-w-md space-y-2 text-left">
              {activeAgent.documents.map((d) => (
                <div
                  key={d.name}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs"
                >
                  <span className="flex items-center gap-2 font-semibold text-slate-800">
                    <FileCheck2 className="h-4 w-4 text-emerald-600" /> {d.name}
                  </span>
                  <span className="text-slate-500">{d.size}</span>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => verifyAgentDemo(activeAgent.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-500 cursor-pointer"
              >
                <BadgeCheck className="h-4 w-4" />
                <span>Simulate Instant Verification (Demo) →</span>
              </button>
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-3 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Approve in Admin Console</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- STAGE 4: VERIFIED -> PICK SUBSCRIPTION PLAN ---
  if (activeAgent.subscriptionStatus !== 'active') {
    const activePlanObj =
      SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlan) || SUBSCRIPTION_PLANS[1];
    const displayPrice =
      billingCycle === 'annual' ? activePlanObj.annualPrice : activePlanObj.monthlyPrice;

    return (
      <div className="min-h-[calc(100vh-110px)] bg-slate-50 px-[15px] py-10 md:px-[30px]">
        <div className="mx-auto w-full max-w-[1440px]">
          <AgentTopBar activeAgent={activeAgent} onLogout={logoutAgent} />
          <AgentStepper currentStep={currentStep} />

          <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                <BadgeCheck className="h-3.5 w-3.5" /> Verification Approved!
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Choose Your Agent Subscription Plan
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Activate a subscription to list your profile on country pages and receive WhatsApp client leads.
              </p>
            </div>

            <div className="inline-flex rounded-2xl bg-slate-200/80 p-1">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
                  billingCycle === 'monthly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle('annual')}
                className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
                  billingCycle === 'annual' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Annual (Save 20%)
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const price = billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
              const isSelected = selectedPlan === plan.id;
              return (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`relative flex cursor-pointer flex-col justify-between rounded-3xl border p-6 transition ${
                    isSelected
                      ? 'border-slate-900 bg-white shadow-xl ring-2 ring-amber-400'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                          plan.popular
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {plan.badge}
                      </span>
                      {isSelected && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                    </div>

                    <h3 className="mt-4 text-xl font-extrabold text-slate-900">{plan.name}</h3>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold text-slate-900">${price}</span>
                      <span className="text-xs text-slate-500">/ month</span>
                    </div>
                    <p className="mt-2 text-xs text-slate-600">{plan.description}</p>

                    <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-xs text-slate-700">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPlan(plan.id);
                    }}
                    className={`mt-6 w-full rounded-xl py-2.5 text-xs font-bold transition cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {isSelected ? 'Selected Plan' : 'Select Plan'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Demo Checkout Box */}
          <div className="bg-royal-navy mt-8 flex flex-col items-center justify-between gap-5 rounded-3xl border border-blue-900/30 p-6 text-white shadow-xl sm:flex-row sm:p-8">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-slate-950">
                <CreditCard className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Demo Checkout • Card Pre-Filled (VISA •••• 4242)
                </p>
                <p className="mt-1 text-lg font-extrabold">
                  {activePlanObj.name} — ${displayPrice}/month
                </p>
              </div>
            </div>

            <button
              onClick={() => activateAgentSubscription(activeAgent.id, activePlanObj.id)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-amber-400 sm:w-auto cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>Activate Demo Subscription & Unlock Clients →</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- STAGE 5: ACTIVE AGENT WORKSPACE (CLIENT LEADS + WHATSAPP CONNECT) ---
  const agentLeads = leads.filter((l) => l.agentId === activeAgent.id);
  const allRelevantLeads = agentLeads.length > 0 ? agentLeads : leads;
  const displayedLeads =
    leadFilter === 'All'
      ? allRelevantLeads
      : allRelevantLeads.filter((l) => l.status === leadFilter);

  const activePlanDetails =
    SUBSCRIPTION_PLANS.find((p) => p.id === activeAgent.subscriptionPlan) ||
    SUBSCRIPTION_PLANS[1];

  return (
    <div className="min-h-[calc(100vh-110px)] bg-slate-50 px-[15px] py-8 md:px-[30px]">
      <div className="mx-auto w-full max-w-[1440px]">
        <AgentTopBar activeAgent={activeAgent} onLogout={logoutAgent} />
        <AgentStepper currentStep={currentStep} />

        {/* Sub-Navigation */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-2">
            <button
              onClick={() => setWorkspaceTab('leads')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                workspaceTab === 'leads'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100'
              }`}
            >
              <Users className="h-3.5 w-3.5" /> Verified Client Leads ({allRelevantLeads.length})
            </button>
            <button
              onClick={() => setWorkspaceTab('subscription')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                workspaceTab === 'subscription'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100'
              }`}
            >
              <CreditCard className="h-3.5 w-3.5" /> Subscription & Credentials
            </button>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3.5 py-1.5 text-xs font-bold text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>{activePlanDetails.name} • Active</span>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-semibold text-slate-500">Verified Client Leads</span>
            <p className="mt-1 text-3xl font-extrabold text-slate-900">
              {allRelevantLeads.length}
            </p>
            <span className="mt-1 block text-[11px] text-emerald-600 font-semibold">
              100% Passport Checked
            </span>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-semibold text-slate-500">WhatsApp Connected</span>
            <p className="mt-1 text-3xl font-extrabold text-slate-900">
              {allRelevantLeads.filter((l) => l.status === 'Connected via WhatsApp').length}
            </p>
            <span className="mt-1 block text-[11px] text-slate-500">Direct client handoffs</span>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-semibold text-slate-500">Active Plan</span>
            <p className="mt-1 text-xl font-extrabold text-amber-600">{activePlanDetails.name}</p>
            <span className="mt-1 block text-[11px] text-slate-500">
              ${activePlanDetails.monthlyPrice}/mo • Demo Active
            </span>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-semibold text-slate-500">Covered Countries</span>
            <p className="mt-1 text-3xl font-extrabold text-slate-900">
              {activeAgent.countries.length}
            </p>
            <span className="mt-1 block text-[11px] text-slate-500">
              {activeAgent.licenseNumber}
            </span>
          </div>
        </div>

        {workspaceTab === 'leads' ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Client Requests & Verified Travelers
                </h2>
                <p className="text-xs text-slate-500">
                  Connect directly with passport-verified clients over WhatsApp and track progress.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['All', 'New Request', 'Connected via WhatsApp', 'In Consultation'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setLeadFilter(st)}
                    className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                      leadFilter === st
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {displayedLeads.map((lead) => {
                const countryObj =
                  countries.find((c) => c.id === lead.countryId) || countries[0];
                const custObj = customers.find((c) => c.id === lead.customerId) || {
                  name: lead.customerName,
                  phone: lead.customerPhone,
                  email: lead.customerEmail,
                };
                return (
                  <div
                    key={lead.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 transition hover:border-amber-300 hover:bg-white lg:flex-row lg:items-center"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-slate-900">
                          {lead.customerName}
                        </h3>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                          <BadgeCheck className="h-3 w-3" /> Passport Verified
                        </span>
                        <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                          {countryObj.flag} {lead.countryName}
                        </span>
                        <span className="text-[11px] text-slate-400">• {lead.createdAt}</span>
                      </div>
                      <p className="text-xs font-semibold text-amber-700">
                        Package: {lead.packageTitle} (${lead.packagePrice})
                      </p>
                      <p className="text-xs text-slate-600">“{lead.messagePreview}”</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <select
                        value={lead.status}
                        onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
                      >
                        <option>New Request</option>
                        <option>Connected via WhatsApp</option>
                        <option>In Consultation</option>
                        <option>Visa Filed</option>
                      </select>

                      <button
                        onClick={() => {
                          updateLeadStatus(lead.id, 'Connected via WhatsApp');
                          initiateWhatsAppConnection({
                            customer: custObj,
                            agent: activeAgent,
                            country: countryObj,
                            packageInfo: {
                              title: lead.packageTitle,
                              price: lead.packagePrice,
                            },
                            initiator: 'agent',
                          });
                        }}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-sm transition hover:bg-[#20bd5a] cursor-pointer"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>Connect Client on WhatsApp</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-slate-900">
                Manage Subscription Plan
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Switch plans anytime in demo mode to test Enterprise or Starter tiers.
              </p>
              <div className="mt-4 space-y-3">
                {SUBSCRIPTION_PLANS.map((plan) => {
                  const isCurrent = activeAgent.subscriptionPlan === plan.id;
                  return (
                    <div
                      key={plan.id}
                      className={`flex items-center justify-between rounded-2xl border p-4 ${
                        isCurrent
                          ? 'border-emerald-500 bg-emerald-50/50'
                          : 'border-slate-200 bg-slate-50'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {plan.name} (${plan.monthlyPrice}/mo)
                        </p>
                        <p className="text-xs text-slate-500">{plan.description}</p>
                      </div>
                      <button
                        disabled={isCurrent}
                        onClick={() => activateAgentSubscription(activeAgent.id, plan.id)}
                        className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                          isCurrent
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                      >
                        {isCurrent ? 'Current Plan' : 'Switch'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-slate-900">
                Verified Documents & Countries
              </h2>
              <div className="mt-4 space-y-2.5">
                {activeAgent.documents.map((doc) => (
                  <div
                    key={doc.name}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs"
                  >
                    <span className="flex items-center gap-2 font-semibold text-slate-800">
                      <FileCheck2 className="h-4 w-4 text-emerald-600" /> {doc.name}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      Approved
                    </span>
                  </div>
                ))}
              </div>

              <h3 className="mt-6 text-xs font-bold uppercase tracking-wider text-slate-500">
                Assigned Countries
              </h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {activeAgent.countries.map((cid) => {
                  const c = countries.find((x) => x.id === cid);
                  return (
                    <Link
                      key={cid}
                      to={`/customer/country/${cid}`}
                      className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800 hover:bg-amber-100"
                    >
                      <Globe2 className="h-3 w-3 text-amber-600" /> {c?.flag} {c?.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
