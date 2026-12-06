import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileCheck2,
  FileText,
  Globe2,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  Receipt,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UploadCloud,
  UserCheck,
  Users,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import { AGENT_MANDATORY_PLAN_INR, SUBSCRIPTION_PLANS } from '../data/mockData';
import PortalSplitAuth from '../components/PortalSplitAuth';

function AgentStepper({ currentStep }) {
  const steps = [
    { id: 1, label: 'Upload KYC Docs', short: 'KYC' },
    { id: 2, label: 'Admin Approval', short: 'Review' },
    { id: 3, label: `₹${AGENT_MANDATORY_PLAN_INR.toLocaleString('en-IN')}/mo Plan`, short: '₹5k Plan' },
    { id: 4, label: 'Live Leads Desk', short: 'Leads' },
  ];
  const activeStep = steps.find((s) => s.id === currentStep) || steps[steps.length - 1];
  const pct = Math.round((currentStep / steps.length) * 100);

  return (
    <div className="storsee-card mb-5 rounded-[15px] p-3.5 sm:mb-7 sm:p-4">
      {/* Mobile Compact Header + Fill Bar */}
      <div className="mb-2.5 flex items-center justify-between text-xs sm:hidden">
        <span className="font-medium text-[#0847BA]">
          Step {currentStep} of {steps.length} • {activeStep.label}
        </span>
        <span className="font-mono text-[11px] text-[#5d6270]">{pct}%</span>
      </div>
      <div className="mb-3 h-1.5 w-full overflow-hidden rounded-[15px] bg-[#f1f4fa] sm:hidden">
        <div
          className="h-full rounded-[15px] bg-gradient-to-r from-[#0847BA] to-[#FE9203] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* 4-Column Responsive Step Strip (Single row on mobile AND desktop) */}
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
        {steps.map((s) => {
          const done = currentStep > s.id;
          const active = currentStep === s.id;
          return (
            <div
              key={s.id}
              className={`flex flex-col items-center justify-center gap-1 rounded-[15px] px-2 py-2 text-center text-[11px] font-medium transition sm:flex-row sm:justify-start sm:gap-2.5 sm:px-3.5 sm:py-2.5 sm:text-left sm:text-xs ${
                active
                  ? 'bg-[#0847BA] text-white shadow-sm'
                  : done
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-[#f9fafc] text-[#5d6270]'
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[15px] text-[10px] font-medium sm:h-6 sm:w-6 sm:text-[11px] ${
                  active
                    ? 'bg-[#FE9203] text-white'
                    : done
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#e7e8ec] text-[#5d6270]'
                }`}
              >
                {done ? <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> : s.id}
              </span>
              <span className="truncate sm:hidden">{s.short}</span>
              <span className="hidden truncate sm:inline">{s.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AgentTopBar({ activeAgent, onLogout }) {
  const activePlan =
    SUBSCRIPTION_PLANS.find((p) => p.id === activeAgent.subscriptionPlan) ||
    SUBSCRIPTION_PLANS[0];

  return (
    <div className="storsee-card mb-5 flex flex-col justify-between gap-3.5 rounded-[15px] p-4 sm:mb-6 sm:flex-row sm:items-center sm:px-5 sm:py-4">
      <div className="flex items-center gap-3">
        <img
          src={activeAgent.avatar}
          alt={activeAgent.name}
          className="h-11 w-11 shrink-0 rounded-[15px] object-cover ring-2 ring-[#0847BA]/20 sm:h-12 sm:w-12"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <h1 className="font-display truncate text-base font-medium text-[#0a0a0b] sm:text-lg">
              {activeAgent.name}
            </h1>
            {activeAgent.verificationStatus === 'verified' ? (
              <span className="inline-flex items-center gap-1 rounded-[15px] bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 ring-1 ring-emerald-200 sm:text-[11px]">
                <BadgeCheck className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-[15px] bg-orange-50 px-2 py-0.5 text-[10px] font-medium text-[#FE9203] ring-1 ring-orange-200 sm:text-[11px]">
                <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />{' '}
                {activeAgent.verificationStatus.replace('_', ' ')}
              </span>
            )}
            {activeAgent.subscriptionStatus === 'active' && (
              <span className="rounded-[15px] bg-[#eaf1ff] px-2 py-0.5 text-[10px] font-medium text-[#0847BA] sm:text-[11px]">
                ₹{activePlan.monthlyPrice.toLocaleString('en-IN')}/mo Active
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-[11px] text-[#5d6270] sm:text-xs">
            {activeAgent.agency} •{' '}
            <span className="font-mono text-[#0a0a0b]">{activeAgent.licenseNumber}</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
        <Link
          to="/"
          className="inline-flex items-center justify-center rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs font-medium text-[#5d6270] hover:bg-white hover:text-[#0a0a0b]"
        >
          Home
        </Link>
        <button
          onClick={onLogout}
          className="inline-flex items-center justify-center gap-1.5 rounded-[15px] border border-[#e7e8ec] bg-white px-3.5 py-2 text-xs font-medium text-[#5d6270] transition hover:bg-[#f6f7f9] hover:text-[#0a0a0b] cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>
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
    transactions = [],
    loginAgent,
    createNewDemoAgent,
    logoutAgent,
    submitAgentDocuments,
    verifyAgentDemo,
    activateAgentSubscription,
    updateAgentProfile,
    updateLeadStatus,
    initiateWhatsAppConnection,
    showToast,
  } = useDemo();

  // Auth form state
  const [authMode, setAuthMode] = useState('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showAgentPassword, setShowAgentPassword] = useState(false);
  const [regName, setRegName] = useState('');
  const [regAgency, setRegAgency] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regWhatsapp, setRegWhatsapp] = useState('');
  const [regCountries, setRegCountries] = useState(['canada', 'united-kingdom']);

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
  const [selectedPlan, setSelectedPlan] = useState('verified-agent-5k');

  // Workspace tab & CRM filters
  const [workspaceTab, setWorkspaceTab] = useState('leads'); // 'leads' | 'countries' | 'profile' | 'subscription'
  const [leadFilter, setLeadFilter] = useState('All');
  const [leadCountryFilter, setLeadCountryFilter] = useState('All');
  const [leadSearch, setLeadSearch] = useState('');

  // Editable Profile State (synced on agent switch without useEffect)
  const [syncedAgentId, setSyncedAgentId] = useState(activeAgent?.id || null);
  const [editAgency, setEditAgency] = useState(activeAgent?.agency || '');
  const [editWhatsapp, setEditWhatsapp] = useState(activeAgent?.whatsappDisplay || '');
  const [editBio, setEditBio] = useState(activeAgent?.bio || '');
  const [editLanguages, setEditLanguages] = useState(
    (activeAgent?.languages || []).join(', ')
  );
  const [editCountries, setEditCountries] = useState(activeAgent?.countries || []);

  if ((activeAgent?.id || null) !== syncedAgentId) {
    setSyncedAgentId(activeAgent?.id || null);
    if (activeAgent) {
      setEditAgency(activeAgent.agency || '');
      setEditWhatsapp(activeAgent.whatsappDisplay || activeAgent.whatsapp || '');
      setEditBio(activeAgent.bio || '');
      setEditLanguages((activeAgent.languages || []).join(', '));
      setEditCountries(activeAgent.countries || []);
      setLeadCountryFilter('All');
    }
  }

  // Post-login Progress Stepper (1..4)
  const currentStep = !activeAgent
    ? 1
    : activeAgent.verificationStatus === 'not_submitted'
    ? 1
    : activeAgent.verificationStatus === 'pending' || activeAgent.verificationStatus === 'rejected'
    ? 2
    : activeAgent.subscriptionStatus !== 'active'
    ? 3
    : 4;

  // --- STAGE 1: AGENT LOGIN / REGISTRATION ---
  if (!activeAgent) {
    const handleAgentSignIn = (e) => {
      e.preventDefault();
      const q = loginEmail.trim().toLowerCase();
      if (q) {
        const matched = agents.find((a) => a.email.toLowerCase() === q);
        if (matched) {
          loginAgent(matched.id);
          return;
        }
      }
      loginAgent('agent-sarah');
    };

    const handleRegSubmit = (e) => {
      e.preventDefault();
      createNewDemoAgent({
        name: regName || 'Priya Nair',
        email: regEmail || 'priya@globalvisahub.demo',
        agency: regAgency || 'GlobalVisa Hub Advisory',
        whatsapp: regWhatsapp || '+91 98200 11223',
        countries: regCountries.length ? regCountries : ['canada'],
        startAtStage: 'fresh',
      });
    };

    const toggleRegCountry = (cid) => {
      setRegCountries((prev) =>
        prev.includes(cid) ? prev.filter((x) => x !== cid) : [...prev, cid]
      );
    };

    return (
      <PortalSplitAuth
        eyebrow="YOUR PRACTICE. YOUR CLIENTS. YOUR REVENUE."
        heroImage="/images/login-agent.jpg"
        heroAlt="VISAIGO Partner Advisor Portal"
        headline={
          <>
            Build your practice.
            <br />
            Close{' '}
            <span className="text-[#FE9203]">verified leads.</span>
          </>
        }
        description="Complete license KYC, subscribe to the mandatory ₹5,000/month Partner Plan, and connect directly with country-matched travelers on WhatsApp."
        badges={['₹5,000/mo Partner Plan', 'Verified Client Leads']}
        formTitle={authMode === 'login' ? 'Welcome back' : 'Partner registration'}
        formSubtitle={
          authMode === 'login'
            ? 'Sign in to manage your client leads and ₹5,000/mo plan.'
            : 'Register your visa consultancy and select your covered countries.'
        }
        tabs={[
          { id: 'login', label: 'Sign in' },
          { id: 'register', label: 'Sign up' },
        ]}
        activeTab={authMode}
        onTabChange={setAuthMode}
      >
        {authMode === 'login' ? (
          <div>
            <form onSubmit={handleAgentSignIn} className="space-y-4">
              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                  Work Email
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d6270]" />
                  <input
                    type="email"
                    placeholder="you@agency.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] py-3 pl-10 pr-4 text-sm text-[#0a0a0b] outline-none transition focus:border-[#0847BA] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d6270]" />
                  <input
                    type={showAgentPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] py-3 pl-10 pr-11 text-sm text-[#0a0a0b] outline-none transition focus:border-[#0847BA] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAgentPassword(!showAgentPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5d6270] hover:text-[#0a0a0b] cursor-pointer"
                    aria-label={showAgentPassword ? 'Hide password' : 'Show password'}
                  >
                    {showAgentPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <div className="mt-1.5 text-right">
                  <button
                    type="button"
                    onClick={() =>
                      showToast('Password recovery instructions are sent to your agency email.', 'info')
                    }
                    className="text-[11px] font-medium text-[#0847BA] hover:underline cursor-pointer"
                  >
                    Forgot password?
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
                setLoginEmail('sarah@northstarvisa.demo');
                setLoginPassword('Advisor@2026');
                showToast('Demo credentials filled! Click Sign in.');
              }}
              className="flex w-full items-center justify-center rounded-[15px] bg-emerald-600 py-3 text-xs font-medium tracking-wider text-white shadow-sm transition hover:bg-emerald-500 cursor-pointer"
            >
              USE DEMO CREDENTIALS
            </button>

            <p className="mt-4 text-center text-[11px] text-[#5d6270]">
              New consultancy?{' '}
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className="font-medium text-[#0847BA] hover:underline cursor-pointer"
              >
                Register agency
              </button>
            </p>
          </div>
        ) : (
          <div>
            <form onSubmit={handleRegSubmit} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                    Advisor Name
                  </label>
                  <input
                    type="text"
                    placeholder="Priya Nair"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] px-3 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                    Agency Name
                  </label>
                  <input
                    type="text"
                    placeholder="GlobalVisa Hub"
                    value={regAgency}
                    onChange={(e) => setRegAgency(e.target.value)}
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] px-3 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                    Business Email
                  </label>
                  <input
                    type="email"
                    placeholder="priya@agency.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] px-3 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                    WhatsApp Phone
                  </label>
                  <input
                    type="text"
                    placeholder="+91 98200 11223"
                    value={regWhatsapp}
                    onChange={(e) => setRegWhatsapp(e.target.value)}
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] px-3 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                  Covered Countries ({regCountries.length} selected)
                </label>
                <div className="mt-1.5 flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
                  {countries.map((c) => {
                    const sel = regCountries.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleRegCountry(c.id)}
                        className={`rounded-[15px] px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                          sel
                            ? 'bg-[#0847BA] text-white'
                            : 'border border-[#e7e8ec] bg-[#f4f6fa] text-[#5d6270]'
                        }`}
                      >
                        {c.flag} {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="btn-brand-blue w-full rounded-[15px] py-3 text-sm font-medium cursor-pointer"
              >
                Register & upload KYC docs
              </button>
            </form>

            <p className="mt-4 text-center text-[11px] text-[#5d6270]">
              Already an advisor?{' '}
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className="font-medium text-[#0847BA] hover:underline cursor-pointer"
              >
                Sign in
              </button>
            </p>
          </div>
        )}
      </PortalSplitAuth>
    );
  }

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
          {
            name: 'Immigration_License_2026.pdf',
            type: 'Immigration License',
            size: '1.4 MB',
            uploadedAt: '2026-12-06',
          },
          {
            name: 'Business_Registration_Cert.pdf',
            type: 'Business Registration',
            size: '910 KB',
            uploadedAt: '2026-12-06',
          },
          {
            name: 'Consultant_Gov_ID.jpg',
            type: 'Government ID',
            size: '620 KB',
            uploadedAt: '2026-12-06',
          },
        ],
      }));
      showToast('3 demo agent verification documents attached!', 'info');
    };

    const handleFileUpload = (e) => {
      const uploaded = Array.from(e.target.files || []).map((f) => ({
        name: f.name,
        type: 'Uploaded KYC Document',
        size: `${Math.max(120, Math.round(f.size / 1024))} KB`,
        uploadedAt: '2026-12-06',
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
              {
                name: 'Immigration_License_2026.pdf',
                type: 'Immigration License',
                size: '1.4 MB',
                uploadedAt: '2026-12-06',
              },
              {
                name: 'Business_Registration_Cert.pdf',
                type: 'Business Registration',
                size: '910 KB',
                uploadedAt: '2026-12-06',
              },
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
      <div className="min-h-[calc(100vh-110px)] bg-[#f6f8fc] px-[15px] pb-24 pt-6 md:px-[30px] md:py-10">
        <div className="mx-auto w-full max-w-[1440px]">
          <AgentTopBar activeAgent={activeAgent} onLogout={logoutAgent} />
          <AgentStepper currentStep={currentStep} />

          <div className="storsee-card rounded-[15px] p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-medium text-[#0a0a0b]">
                  Upload Agent Credentials & KYC Documents
                </h2>
                <p className="mt-1 text-xs text-[#5d6270]">
                  Submit your immigration license, agency registration, and ID before activating your ₹5,000/month Agent Plan.
                </p>
              </div>
              <button
                type="button"
                onClick={loadDemoDocs}
                className="inline-flex items-center gap-1.5 rounded-[15px] border border-[#FE9203]/30 bg-orange-50/70 px-3.5 py-2 text-xs font-medium text-[#0a0a0b] hover:bg-orange-100/70 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#FE9203]" /> Auto-Attach Demo Documents
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#5d6270]">
                  Immigration License / Registration ID
                </label>
                <input
                  type="text"
                  value={docForm.licenseNumber}
                  onChange={(e) => setDocForm({ ...docForm, licenseNumber: e.target.value })}
                  className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 font-mono text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5d6270]">
                  WhatsApp Lead Phone Number
                </label>
                <input
                  type="text"
                  value={docForm.whatsapp}
                  onChange={(e) => setDocForm({ ...docForm, whatsapp: e.target.value })}
                  className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                />
              </div>
            </div>

            {/* All 12 Country Specializations */}
            <div className="mt-5">
              <label className="block text-xs font-medium text-[#5d6270]">
                Countries You Advise For ({docForm.selectedCountries.length} selected)
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {countries.map((c) => {
                  const selected = docForm.selectedCountries.includes(c.id);
                  return (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => toggleCountry(c.id)}
                      className={`rounded-[15px] px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                        selected
                          ? 'bg-[#0847BA] text-white'
                          : 'border border-[#e7e8ec] bg-[#f9fafc] text-[#5d6270] hover:text-[#0a0a0b]'
                      }`}
                    >
                      {c.flag} {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* File Dropzone */}
            <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-[15px] border-2 border-dashed border-[#0847BA]/25 bg-[#f6f8fc] p-6 text-center transition hover:border-[#0847BA]">
              <UploadCloud className="h-8 w-8 text-[#0847BA]" />
              <p className="mt-2 text-sm font-medium text-[#0a0a0b]">
                Upload License PDF, Business Incorporation & Gov ID
              </p>
              <p className="mt-1 text-xs text-[#5d6270]">
                Multiple files supported • Or click Auto-Attach Demo Documents above
              </p>
              <input type="file" multiple onChange={handleFileUpload} className="hidden" />
            </label>

            {docForm.files.length > 0 && (
              <div className="mt-4 space-y-2">
                {docForm.files.map((f, idx) => (
                  <div
                    key={`${f.name}-${idx}`}
                    className="flex items-center justify-between rounded-[15px] border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2 font-medium text-emerald-950">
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
                className="btn-brand-blue flex-1 rounded-[15px] px-5 py-3 text-sm font-medium cursor-pointer"
              >
                Submit for Admin Verification →
              </button>
              <button
                onClick={() => handleSubmitDocs(true)}
                className="btn-brand-orange inline-flex items-center justify-center gap-2 rounded-[15px] px-5 py-3 text-xs font-medium cursor-pointer"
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
      <div className="min-h-[calc(100vh-110px)] bg-[#f6f8fc] px-[15px] pb-24 pt-6 md:px-[30px] md:py-10">
        <div className="mx-auto w-full max-w-[1440px]">
          <AgentTopBar activeAgent={activeAgent} onLogout={logoutAgent} />
          <AgentStepper currentStep={currentStep} />

          <div className="storsee-card rounded-[15px] p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[15px] bg-orange-50 text-[#FE9203]">
              <Clock className="h-8 w-8" />
            </div>
            <h2 className="font-display mt-4 text-2xl font-medium text-[#0a0a0b]">
              {activeAgent.verificationStatus === 'rejected'
                ? 'Verification Needs Resubmission'
                : 'Documents Submitted — Pending Admin Approval'}
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-[#5d6270]">
              License <span className="font-mono text-[#0a0a0b]">{activeAgent.licenseNumber}</span>{' '}
              and {activeAgent.documents.length} KYC document(s) are queued in the Admin Console. Approve from Admin or simulate instant verification to proceed to the mandatory ₹5,000/month plan.
            </p>

            <div className="mx-auto mt-6 max-w-md space-y-2 text-left">
              {activeAgent.documents.map((d) => (
                <div
                  key={d.name}
                  className="flex items-center justify-between rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-4 py-2.5 text-xs"
                >
                  <span className="flex items-center gap-2 font-medium text-[#0a0a0b]">
                    <FileCheck2 className="h-4 w-4 text-emerald-600" /> {d.name}
                  </span>
                  <span className="text-[#5d6270]">{d.size}</span>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => verifyAgentDemo(activeAgent.id)}
                className="btn-brand-blue inline-flex items-center gap-2 rounded-[15px] px-6 py-3 text-sm font-medium cursor-pointer"
              >
                <BadgeCheck className="h-4 w-4 text-[#FE9203]" />
                <span>Simulate Instant Verification (Demo) →</span>
              </button>
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 rounded-[15px] border border-[#0847BA]/25 bg-[#eaf1ff] px-5 py-3 text-xs font-medium text-[#0847BA] hover:bg-blue-100"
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

  // --- STAGE 4: VERIFIED -> MANDATORY ₹5,000/MO SUBSCRIPTION PLAN ---
  if (activeAgent.subscriptionStatus !== 'active') {
    const activePlanObj =
      SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlan) || SUBSCRIPTION_PLANS[0];
    const displayPrice =
      billingCycle === 'annual' ? activePlanObj.annualPrice : activePlanObj.monthlyPrice;

    return (
      <div className="min-h-[calc(100vh-110px)] bg-[#f6f8fc] px-[15px] pb-24 pt-6 md:px-[30px] md:py-10">
        <div className="mx-auto w-full max-w-[1440px]">
          <AgentTopBar activeAgent={activeAgent} onLogout={logoutAgent} />
          <AgentStepper currentStep={currentStep} />

          <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1 rounded-[15px] bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
                <BadgeCheck className="h-3.5 w-3.5" /> Verification Approved • Final Activation
              </span>
              <h2 className="font-display mt-2 text-2xl font-medium text-[#0a0a0b] sm:text-3xl">
                Activate Mandatory ₹5,000/mo Agent Plan
              </h2>
              <p className="mt-1 text-xs text-[#5d6270]">
                Only active ₹5,000/mo+ subscribed advisors appear under country results when customers unlock their 24h country pass.
              </p>
            </div>

            <div className="inline-flex rounded-[15px] border border-[#e7e8ec] bg-white p-1">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`rounded-[15px] px-4 py-2 text-xs font-medium cursor-pointer ${
                  billingCycle === 'monthly' ? 'bg-[#0847BA] text-white' : 'text-[#5d6270]'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle('annual')}
                className={`rounded-[15px] px-4 py-2 text-xs font-medium cursor-pointer ${
                  billingCycle === 'annual' ? 'bg-[#0847BA] text-white' : 'text-[#5d6270]'
                }`}
              >
                Annual (Save 10%)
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
                  className={`storsee-card relative flex cursor-pointer flex-col justify-between rounded-[15px] p-6 transition ${
                    isSelected ? 'ring-2 ring-[#0847BA]' : 'hover:border-[#0847BA]/35'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`rounded-[15px] px-3 py-1 text-[11px] font-medium ${
                          plan.popular
                            ? 'bg-[#FE9203] text-white'
                            : 'bg-[#f6f7f9] text-[#5d6270]'
                        }`}
                      >
                        {plan.badge}
                      </span>
                      {isSelected && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                    </div>

                    <h3 className="font-display mt-4 text-xl font-medium text-[#0a0a0b]">
                      {plan.name}
                    </h3>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="font-display text-4xl font-medium text-[#0a0a0b]">
                        ₹{price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-[#5d6270]">/ month</span>
                    </div>
                    <p className="mt-2 text-xs text-[#5d6270]">{plan.description}</p>

                    <ul className="mt-5 space-y-2.5 border-t border-[#e7e8ec] pt-4">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-xs text-[#0a0a0b]">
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
                    className={`mt-6 w-full rounded-[15px] py-2.5 text-xs font-medium transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#0847BA] text-white'
                        : 'bg-[#f6f7f9] text-[#5d6270] hover:text-[#0a0a0b]'
                    }`}
                  >
                    {isSelected ? 'Selected Plan' : 'Select Plan'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Demo Checkout Box */}
          <div className="bg-royal-navy mt-8 flex flex-col items-center justify-between gap-5 rounded-[15px] p-6 text-white shadow-xl sm:flex-row sm:p-8">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[15px] bg-[#FE9203] text-white">
                <CreditCard className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#FE9203]">
                  Demo Partner Checkout • UPI / Card Ready
                </p>
                <p className="font-display mt-1 text-lg font-medium">
                  {activePlanObj.name} — ₹{displayPrice.toLocaleString('en-IN')}/month
                </p>
              </div>
            </div>

            <button
              onClick={() => activateAgentSubscription(activeAgent.id, activePlanObj.id)}
              className="btn-brand-orange inline-flex w-full items-center justify-center gap-2 rounded-[15px] px-6 py-3.5 text-sm font-medium sm:w-auto cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>Pay ₹{displayPrice.toLocaleString('en-IN')}/mo & Become Active Agent →</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- STAGE 5: DYNAMIC 4-TAB ACTIVE AGENT WORKSPACE ---
  const agentLeads = leads.filter(
    (l) => l.agentId === activeAgent.id || activeAgent.countries.includes(l.countryId)
  );

  const displayedLeads = agentLeads.filter((l) => {
    const matchStatus = leadFilter === 'All' || l.status === leadFilter;
    const matchCountry = leadCountryFilter === 'All' || l.countryId === leadCountryFilter;
    const q = leadSearch.trim().toLowerCase();
    const matchQ =
      !q ||
      l.customerName?.toLowerCase().includes(q) ||
      l.customerEmail?.toLowerCase().includes(q) ||
      l.customerPhone?.toLowerCase().includes(q) ||
      l.passportNumber?.toLowerCase().includes(q) ||
      l.countryName?.toLowerCase().includes(q);
    return matchStatus && matchCountry && matchQ;
  });

  const activePlanDetails =
    SUBSCRIPTION_PLANS.find((p) => p.id === activeAgent.subscriptionPlan) ||
    SUBSCRIPTION_PLANS[0];

  const paidPassLeadsCount = agentLeads.filter((l) => (Number(l.passFeePaid) || 0) > 0).length;
  const whatsappCount = agentLeads.filter((l) => l.status === 'Connected via WhatsApp').length;
  const agentBillingHistory = transactions.filter(
    (t) =>
      t.role === 'agent' &&
      (t.partyEmail === activeAgent.email || t.partyName === activeAgent.name)
  );

  const handleExportAgentLeadsCsv = () => {
    const rows = [
      ['Customer', 'Email', 'WhatsApp', 'Passport', 'Country', 'Pass Fee Paid', 'Status', 'Time'],
      ...displayedLeads.map((l) => [
        l.customerName,
        l.customerEmail,
        l.customerPhone,
        l.passportNumber || 'N/A',
        l.countryName,
        `₹${l.passFeePaid || 0}`,
        l.status,
        l.createdAt,
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeAgent.name.toLowerCase().replace(/\s+/g, '-')}-leads.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${displayedLeads.length} lead(s) to CSV!`);
  };

  const toggleEditCountry = (cid) => {
    setEditCountries((prev) =>
      prev.includes(cid) ? prev.filter((x) => x !== cid) : [...prev, cid]
    );
  };

  const agentTabs = [
    { id: 'leads', label: `Client Leads CRM (${agentLeads.length})`, icon: Users },
    {
      id: 'countries',
      label: `Countries & Packages (${activeAgent.countries.length})`,
      icon: Globe2,
    },
    { id: 'profile', label: 'Profile & KYC Docs', icon: UserCheck },
    { id: 'subscription', label: '₹5,000/mo Plan & Billing', icon: CreditCard },
  ];

  return (
    <div className="min-h-[calc(100vh-110px)] bg-[#f6f8fc] px-[15px] pb-24 pt-6 md:px-[30px] md:py-8">
      <div className="mx-auto w-full max-w-[1440px]">
        <AgentTopBar activeAgent={activeAgent} onLogout={logoutAgent} />
        <AgentStepper currentStep={currentStep} />

        {/* Dynamic KPI Strip */}
        <div className="mb-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          <div className="storsee-card rounded-[15px] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#5d6270]">Country-Matched Leads</span>
              <Users className="h-4 w-4 text-[#0847BA]" />
            </div>
            <p className="font-display mt-2 text-2xl font-medium text-[#0a0a0b] sm:text-3xl">
              {agentLeads.length}
            </p>
            <span className="mt-1 block text-[11px] font-medium text-emerald-700">
              {paidPassLeadsCount} with paid ₹499 pass
            </span>
          </div>

          <div className="storsee-card rounded-[15px] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#5d6270]">WhatsApp Connects</span>
              <MessageCircle className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="font-display mt-2 text-2xl font-medium text-[#0a0a0b] sm:text-3xl">
              {whatsappCount}
            </p>
            <span className="mt-1 block text-[11px] text-[#5d6270]">
              Direct instant handoffs
            </span>
          </div>

          <div className="storsee-card rounded-[15px] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#5d6270]">Active Partner Plan</span>
              <CreditCard className="h-4 w-4 text-[#FE9203]" />
            </div>
            <p className="font-display mt-2 text-xl font-medium text-[#0847BA] sm:text-2xl">
              ₹{activePlanDetails.monthlyPrice.toLocaleString('en-IN')}/mo
            </p>
            <span className="mt-1 block text-[11px] text-emerald-700">
              {activePlanDetails.name} • Active
            </span>
          </div>

          <div className="storsee-card rounded-[15px] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#5d6270]">Covered Countries</span>
              <Globe2 className="h-4 w-4 text-[#0847BA]" />
            </div>
            <p className="font-display mt-2 text-2xl font-medium text-[#0a0a0b] sm:text-3xl">
              {activeAgent.countries.length}
            </p>
            <span className="mt-1 block text-[11px] text-[#5d6270]">
              ★ {activeAgent.rating} • {activeAgent.clientsHelped}+ cases
            </span>
          </div>
        </div>

        {/* Horizontal Tab Navigation */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {agentTabs.map((tab) => {
            const Icon = tab.icon;
            const active = workspaceTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setWorkspaceTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-[15px] px-4 py-2.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#0847BA] text-white shadow-sm'
                    : 'border border-[#e7e8ec] bg-white text-[#5d6270] hover:text-[#0a0a0b]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: CLIENT LEADS CRM */}
        {workspaceTab === 'leads' && (
          <div className="storsee-card rounded-[15px] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e7e8ec] pb-4">
              <div>
                <h2 className="font-display text-xl font-medium text-[#0a0a0b]">
                  Live Client Requests & Contact Details
                </h2>
                <p className="text-xs text-[#5d6270]">
                  Showing travelers matching your covered countries or assigned directly to you.
                </p>
              </div>
              <button
                onClick={handleExportAgentLeadsCsv}
                className="btn-brand-blue inline-flex items-center gap-1.5 rounded-[15px] px-4 py-2 text-xs font-medium cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Export Leads CSV
              </button>
            </div>

            {/* Dynamic Search & Filters */}
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2">
                <Search className="h-4 w-4 text-[#5d6270]" />
                <input
                  type="text"
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  placeholder="Search client name, phone, passport..."
                  className="w-full bg-transparent text-xs text-[#0a0a0b] outline-none"
                />
              </div>

              <select
                value={leadCountryFilter}
                onChange={(e) => setLeadCountryFilter(e.target.value)}
                className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs text-[#0a0a0b] outline-none"
              >
                <option value="All">All My Countries</option>
                {activeAgent.countries.map((cid) => {
                  const c = countries.find((x) => x.id === cid);
                  return (
                    <option key={cid} value={cid}>
                      {c?.flag} {c?.name || cid}
                    </option>
                  );
                })}
              </select>

              <select
                value={leadFilter}
                onChange={(e) => setLeadFilter(e.target.value)}
                className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-2 text-xs text-[#0a0a0b] outline-none"
              >
                <option value="All">All Statuses</option>
                {[
                  '24h Pass Paid',
                  '24h Pass Renewed',
                  'Connected via WhatsApp',
                  'New Request',
                  'In Consultation',
                  'Visa Filed',
                  'Registered • Pass Pending',
                ].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {displayedLeads.length === 0 ? (
              <div className="mt-6 rounded-[15px] border border-dashed border-[#e7e8ec] bg-[#f9fafc] p-10 text-center">
                <Users className="mx-auto h-8 w-8 text-[#0847BA]" />
                <p className="font-display mt-2 text-base font-medium text-[#0a0a0b]">
                  No leads match the selected filter
                </p>
                <button
                  onClick={() => {
                    setLeadFilter('All');
                    setLeadCountryFilter('All');
                    setLeadSearch('');
                  }}
                  className="btn-brand-blue mt-3 rounded-[15px] px-4 py-2 text-xs font-medium cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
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
                      className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-5 transition hover:border-[#0847BA]/35 hover:bg-white"
                    >
                      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-medium text-[#0a0a0b]">
                              {lead.customerName}
                            </h3>
                            <span className="inline-flex items-center gap-1 rounded-[15px] bg-emerald-50 px-2.5 py-0.5 text-[10px] font-medium text-emerald-700 ring-1 ring-emerald-200">
                              <BadgeCheck className="h-3 w-3" /> Passport:{' '}
                              {lead.passportNumber || 'Verified'}
                            </span>
                            <span className="rounded-[15px] bg-[#eaf1ff] px-2.5 py-0.5 text-[10px] font-medium text-[#0847BA]">
                              {countryObj.flag} {lead.countryName}
                            </span>
                            {lead.passFeePaid ? (
                              <span className="rounded-[15px] bg-orange-50 px-2.5 py-0.5 text-[10px] font-medium text-[#FE9203]">
                                ₹{lead.passFeePaid} Pass Paid
                              </span>
                            ) : null}
                            <span className="text-[11px] text-[#5d6270]">• {lead.createdAt}</span>
                          </div>

                          <div className="flex flex-wrap items-center gap-4 text-xs text-[#5d6270]">
                            <span className="inline-flex items-center gap-1.5">
                              <Phone className="h-3.5 w-3.5 text-[#0847BA]" />
                              <span className="font-mono text-[#0a0a0b]">{lead.customerPhone}</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Mail className="h-3.5 w-3.5 text-[#0847BA]" />
                              <span>{lead.customerEmail}</span>
                            </span>
                            <span className="font-medium text-[#0a0a0b]">
                              Package: {lead.packageTitle} (${lead.packagePrice})
                            </span>
                          </div>

                          {lead.messagePreview && (
                            <p className="rounded-[15px] bg-white px-3.5 py-2 text-xs text-[#5d6270] ring-1 ring-[#e7e8ec]">
                              “{lead.messagePreview}”
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                          <select
                            value={lead.status}
                            onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                            className="rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2 text-xs font-medium text-[#0a0a0b] outline-none"
                          >
                            <option value={lead.status}>{lead.status}</option>
                            <option>New Request</option>
                            <option>Connected via WhatsApp</option>
                            <option>In Consultation</option>
                            <option>Visa Filed</option>
                          </select>

                          <button
                            onClick={() => {
                              navigator.clipboard?.writeText(lead.customerPhone);
                              showToast(`Copied ${lead.customerPhone}`);
                            }}
                            className="inline-flex items-center gap-1 rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2 text-xs font-medium text-[#5d6270] hover:text-[#0a0a0b] cursor-pointer"
                            title="Copy phone"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>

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
                            className="inline-flex items-center gap-2 rounded-[15px] bg-[#25D366] px-4 py-2 text-xs font-medium text-slate-950 shadow-sm transition hover:bg-[#20bd5a] cursor-pointer"
                          >
                            <MessageCircle className="h-4 w-4" />
                            <span>WhatsApp Client</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: COVERED COUNTRIES & PACKAGES */}
        {workspaceTab === 'countries' && (
          <div className="space-y-6">
            <div className="storsee-card rounded-[15px] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-medium text-[#0a0a0b]">
                    Manage Covered Countries ({editCountries.length} Selected)
                  </h2>
                  <p className="text-xs text-[#5d6270]">
                    Only travelers unlocking a country below will see your profile & WhatsApp connect card.
                  </p>
                </div>
                <button
                  onClick={() =>
                    updateAgentProfile(activeAgent.id, {
                      countries: editCountries.length ? editCountries : ['canada'],
                    })
                  }
                  className="btn-brand-blue rounded-[15px] px-4 py-2 text-xs font-medium cursor-pointer"
                >
                  Save Covered Countries
                </button>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {countries.map((c) => {
                  const active = editCountries.includes(c.id);
                  const matchingLeads = leads.filter((l) => l.countryId === c.id).length;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleEditCountry(c.id)}
                      className={`flex items-center justify-between rounded-[15px] border p-3.5 text-left transition cursor-pointer ${
                        active
                          ? 'border-[#0847BA] bg-[#eaf1ff]/65 text-[#0a0a0b]'
                          : 'border-[#e7e8ec] bg-[#f9fafc] text-[#5d6270] hover:bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium">
                          {c.flag} {c.name}
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#5d6270]">
                          {matchingLeads} lead(s) • From ${c.startingPrice}
                        </p>
                      </div>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[15px] ${
                          active ? 'bg-[#0847BA] text-white' : 'bg-[#e7e8ec] text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Country Packages Reference */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {activeAgent.countries.map((cid) => {
                const c = countries.find((x) => x.id === cid);
                if (!c) return null;
                return (
                  <div key={cid} className="storsee-card rounded-[15px] p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-base font-medium text-[#0a0a0b]">
                        {c.flag} {c.name}
                      </h3>
                      <Link
                        to={`/customer/country/${c.id}`}
                        className="text-xs font-medium text-[#0847BA] hover:underline"
                      >
                        View Live Page →
                      </Link>
                    </div>
                    <div className="mt-3 space-y-2">
                      {c.packages.map((pkg) => (
                        <div
                          key={pkg.id}
                          className="flex items-center justify-between rounded-[15px] bg-[#f9fafc] px-3 py-2 text-xs"
                        >
                          <span className="truncate text-[#5d6270]">{pkg.title}</span>
                          <span className="font-medium text-[#0a0a0b]">${pkg.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: PROFILE & KYC DOCUMENTS */}
        {workspaceTab === 'profile' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-7">
              <h2 className="font-display text-xl font-medium text-[#0a0a0b]">
                Advisor Public Profile & Bio
              </h2>
              <p className="mt-1 text-xs text-[#5d6270]">
                Updates appear immediately on unlocked country specialist cards.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#5d6270]">Agency Name</label>
                  <input
                    type="text"
                    value={editAgency}
                    onChange={(e) => setEditAgency(e.target.value)}
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5d6270]">
                    WhatsApp Business Number
                  </label>
                  <input
                    type="text"
                    value={editWhatsapp}
                    onChange={(e) => setEditWhatsapp(e.target.value)}
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#5d6270]">
                    Languages (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editLanguages}
                    onChange={(e) => setEditLanguages(e.target.value)}
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#5d6270]">
                    Advisory Bio
                  </label>
                  <textarea
                    rows={3}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                  />
                </div>
              </div>

              <button
                onClick={() =>
                  updateAgentProfile(activeAgent.id, {
                    agency: editAgency,
                    whatsapp: editWhatsapp,
                    whatsappDisplay: editWhatsapp,
                    bio: editBio,
                    languages: editLanguages
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="btn-brand-blue mt-5 rounded-[15px] px-5 py-2.5 text-xs font-medium cursor-pointer"
              >
                Save Live Profile
              </button>
            </div>

            <div className="space-y-5 lg:col-span-5">
              <div className="storsee-card rounded-[15px] p-5 sm:p-6">
                <h3 className="font-display text-lg font-medium text-[#0a0a0b]">
                  Verified KYC Credentials
                </h3>
                <div className="mt-4 space-y-2.5">
                  {activeAgent.documents.map((doc) => (
                    <div
                      key={doc.name}
                      className="flex items-center justify-between rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-4 py-3 text-xs"
                    >
                      <span className="flex items-center gap-2 font-medium text-[#0a0a0b]">
                        <FileCheck2 className="h-4 w-4 text-emerald-600" /> {doc.name}
                      </span>
                      <span className="rounded-[15px] bg-emerald-100 px-2.5 py-0.5 text-[10px] font-medium text-emerald-800">
                        Verified
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="storsee-card rounded-[15px] p-5 sm:p-6">
                <h3 className="font-display text-sm font-medium text-[#0a0a0b]">
                  Live Card Preview (What Customers See)
                </h3>
                <div className="mt-4 rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={activeAgent.avatar}
                      alt={activeAgent.name}
                      className="h-12 w-12 rounded-[15px] object-cover"
                    />
                    <div>
                      <p className="font-display text-sm font-medium text-[#0a0a0b]">
                        {activeAgent.name}
                      </p>
                      <p className="text-[11px] text-[#5d6270]">{editAgency}</p>
                      <div className="mt-0.5 flex items-center gap-1 text-[11px] text-[#FE9203]">
                        <Star className="h-3 w-3 fill-[#FE9203] text-[#FE9203]" />
                        <span>{activeAgent.rating}</span>
                        <span className="text-[#5d6270]">• {editLanguages}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: ₹5,000/MO PLAN & BILLING LEDGER */}
        {workspaceTab === 'subscription' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-7">
              <h2 className="font-display text-xl font-medium text-[#0a0a0b]">
                Manage Membership Tier (Min ₹5,000/mo Required)
              </h2>
              <p className="mt-1 text-xs text-[#5d6270]">
                Upgrade or renew your monthly partner membership. Every plan keeps your advisor listing live.
              </p>

              <div className="mt-5 space-y-3">
                {SUBSCRIPTION_PLANS.map((plan) => {
                  const isCurrent = activeAgent.subscriptionPlan === plan.id;
                  return (
                    <div
                      key={plan.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-[15px] border p-4 ${
                        isCurrent
                          ? 'border-emerald-500 bg-emerald-50/50'
                          : 'border-[#e7e8ec] bg-[#f9fafc]'
                      }`}
                    >
                      <div>
                        <p className="font-display text-sm font-medium text-[#0a0a0b]">
                          {plan.name} (₹{plan.monthlyPrice.toLocaleString('en-IN')}/mo)
                        </p>
                        <p className="text-xs text-[#5d6270]">{plan.description}</p>
                      </div>
                      <button
                        disabled={isCurrent}
                        onClick={() => activateAgentSubscription(activeAgent.id, plan.id)}
                        className={`rounded-[15px] px-4 py-2 text-xs font-medium cursor-pointer ${
                          isCurrent
                            ? 'bg-emerald-600 text-white'
                            : 'btn-brand-blue'
                        }`}
                      >
                        {isCurrent ? 'Active Plan' : `Switch (₹${plan.monthlyPrice.toLocaleString('en-IN')}/mo)`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-medium text-[#0a0a0b]">
                  Invoices & Payment History
                </h3>
                <Receipt className="h-4 w-4 text-[#0847BA]" />
              </div>
              <div className="mt-4 space-y-2.5">
                {agentBillingHistory.length === 0 ? (
                  <p className="text-xs text-[#5d6270]">
                    Active demo membership enabled. New payments appear here automatically.
                  </p>
                ) : (
                  agentBillingHistory.map((txn) => (
                    <div
                      key={txn.id}
                      className="flex items-center justify-between rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-3.5 text-xs"
                    >
                      <div>
                        <p className="font-medium text-[#0a0a0b]">{txn.item}</p>
                        <p className="font-mono text-[11px] text-[#5d6270]">
                          Ref: {txn.ref} • {txn.createdAt}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-emerald-700">
                          ₹{Number(txn.amountInr).toLocaleString('en-IN')}
                        </p>
                        <span className="text-[10px] text-[#5d6270]">{txn.status}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
