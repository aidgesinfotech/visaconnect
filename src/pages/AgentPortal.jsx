import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck2,
  FileText,
  Film,
  Globe2,
  Landmark,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Plane,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UploadCloud,
  Users,
  Video,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import PortalSplitAuth from '../components/PortalSplitAuth';
import CountryFlag from '../components/CountryFlag';

const AGENT_CATEGORY_META = {
  visa: {
    id: 'visa',
    label: 'Visa Consultant',
    badge: 'Country-Locked Paid Leads',
    icon: Globe2,
    note: 'Customers pay ₹499/24h to unlock your profile for your licensed countries.',
  },
  student_loan: {
    id: 'student_loan',
    label: 'Student Loan Agent',
    badge: 'Shown FREE on Home Page',
    icon: Landmark,
    note: 'Displayed FREE on Home Page to students seeking education financing.',
  },
  passport: {
    id: 'passport',
    label: 'Passport Agent',
    badge: 'Shown FREE on Home Page',
    icon: ShieldCheck,
    note: 'Displayed FREE on Home Page for fresh, Tatkal, renewal & PCC assistance.',
  },
  flight_ticket: {
    id: 'flight_ticket',
    label: 'Flight Ticket Agent',
    badge: 'Shown FREE on Home Page',
    icon: Plane,
    note: 'Displayed FREE on Home Page for student fares, group & visa itineraries.',
  },
};

function AgentStepper({ currentStep, planFee }) {
  const steps = [
    { id: 1, label: '5-Part KYC & Brand', short: 'KYC' },
    { id: 2, label: 'Admin Review', short: 'Review' },
    { id: 3, label: `₹${Number(planFee || 5000).toLocaleString('en-IN')}/mo Plan`, short: 'Plan' },
    { id: 4, label: 'Work Videos & Leads', short: 'Live' },
  ];
  const activeStep = steps.find((s) => s.id === currentStep) || steps[steps.length - 1];
  const pct = Math.round((currentStep / steps.length) * 100);

  return (
    <div className="storsee-card mb-5 rounded-[15px] p-3.5 sm:mb-7 sm:p-4">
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

function AgentTopBar({ activeAgent, planObj, onLogout }) {
  const cat = AGENT_CATEGORY_META[activeAgent.agentType] || AGENT_CATEGORY_META.visa;
  return (
    <div className="storsee-card mb-5 flex flex-col justify-between gap-3.5 rounded-[15px] p-4 sm:mb-6 sm:flex-row sm:items-center sm:px-5 sm:py-4">
      <div className="flex items-center gap-3">
        <img
          src={activeAgent.avatar || '/images/agent-1.jpg'}
          alt={activeAgent.name}
          className="h-11 w-11 shrink-0 rounded-[15px] object-cover ring-2 ring-[#0847BA]/20 sm:h-12 sm:w-12"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <h1 className="font-display truncate text-base font-medium text-[#0a0a0b] sm:text-lg">
              {activeAgent.name}
            </h1>
            <span className="rounded-[15px] bg-[#eaf1ff] px-2.5 py-0.5 text-[10px] font-medium text-[#0847BA]">
              {cat.label}
            </span>
            {activeAgent.verificationStatus === 'verified' ? (
              <span className="inline-flex items-center gap-1 rounded-[15px] bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 ring-1 ring-emerald-200">
                <BadgeCheck className="h-3 w-3" /> 5-Part KYC Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-[15px] bg-orange-50 px-2 py-0.5 text-[10px] font-medium text-[#FE9203] ring-1 ring-orange-200">
                <Clock className="h-3 w-3" /> {activeAgent.verificationStatus.replace('_', ' ')}
              </span>
            )}
            {activeAgent.subscriptionStatus === 'active' && (
              <span className="rounded-[15px] bg-emerald-600 px-2 py-0.5 text-[10px] font-medium text-white">
                ₹{Number(activeAgent.subscriptionFeeInr || planObj?.monthlyFeeInr || 5000).toLocaleString('en-IN')}/mo Active
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-[11px] text-[#5d6270] sm:text-xs">
            {activeAgent.agency} • License:{' '}
            <span className="font-mono text-[#0a0a0b]">{activeAgent.licenseNumber || 'Pending KYC'}</span>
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
    activeAgent,
    agentPlans,
    countries,
    leads,
    uploadFileToServer,
    registerAgentAccount,
    loginAgentWithCredentials,
    logoutAgent,
    submitAgentKyc,
    updateAgentBranding,
    addAgentShowcaseVideo,
    deleteAgentShowcaseVideo,
    addAgentPost,
    deleteAgentPost,
    activateAgentSubscription,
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
  const [regPassword, setRegPassword] = useState('');
  const [regType, setRegType] = useState('visa');

  // 5-Part KYC & Branding State
  const [kycForm, setKycForm] = useState({
    licenseNumber: '',
    licenseDoc: '',
    faceSelfieUrl: '',
    officeVideoUrl: '',
    bankAccountHolder: '',
    bankAccountNumber: '',
    bankIfsc: '',
    bankName: '',
    bankProofDoc: '',
    passportNumber: '',
    passportDoc: '',
    brandTagline: '',
    officeAddress: '',
    websiteUrl: '',
    servicesText: 'Express Entry PR, Study Permits, Work Visas',
    bio: '',
    selectedCountries: ['canada', 'united-kingdom'],
  });
  const [kycSubmitting, setKycSubmitting] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  // Active Workspace tabs
  const [workspaceTab, setWorkspaceTab] = useState('leads'); // 'leads' | 'videos' | 'branding' | 'subscription'
  const [leadFilter, setLeadFilter] = useState('All');
  const [leadSearch, setLeadSearch] = useState('');

  // Showcase Video creation state
  const [vidTitle, setVidTitle] = useState('');
  const [vidCaption, setVidCaption] = useState('');
  const [vidUrl, setVidUrl] = useState('');
  const [vidUploading, setVidUploading] = useState(false);

  // Agent Post creation state
  const [postTitle, setPostTitle] = useState('');
  const [postCategory, setPostCategory] = useState('Case Story');
  const [postDesc, setPostDesc] = useState('');
  const [postHighlights, setPostHighlights] = useState('');
  const [postMediaUrl, setPostMediaUrl] = useState('');
  const [postUploading, setPostUploading] = useState(false);

  // Live Branding Edit state
  const [syncedAgentId, setSyncedAgentId] = useState(activeAgent?.id || null);
  const [editAgency, setEditAgency] = useState(activeAgent?.agency || '');
  const [editBrandLogo, setEditBrandLogo] = useState(activeAgent?.brandLogo || '');
  const [editTagline, setEditTagline] = useState(activeAgent?.brandTagline || '');
  const [editOfficeAddr, setEditOfficeAddr] = useState(activeAgent?.officeAddress || '');
  const [editWebsite, setEditWebsite] = useState(activeAgent?.websiteUrl || '');
  const [editServices, setEditServices] = useState((activeAgent?.servicesOffered || []).join(', '));
  const [editBio, setEditBio] = useState(activeAgent?.bio || '');
  const [editCountries, setEditCountries] = useState(activeAgent?.countries || []);

  if ((activeAgent?.id || null) !== syncedAgentId) {
    setSyncedAgentId(activeAgent?.id || null);
    if (activeAgent) {
      setEditAgency(activeAgent.agency || '');
      setEditBrandLogo(activeAgent.brandLogo || '');
      setEditTagline(activeAgent.brandTagline || '');
      setEditOfficeAddr(activeAgent.officeAddress || '');
      setEditWebsite(activeAgent.websiteUrl || '');
      setEditServices((activeAgent.servicesOffered || []).join(', '));
      setEditBio(activeAgent.bio || '');
      setEditCountries(activeAgent.countries || []);
    }
  }

  const currentPlanObj =
    agentPlans.find((p) => p.agentType === (activeAgent?.agentType || regType)) || agentPlans[0];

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
    const handleAgentSignIn = async (e) => {
      e.preventDefault();
      try {
        await loginAgentWithCredentials(loginEmail, loginPassword);
      } catch {
        // toast shown
      }
    };

    const handleRegSubmit = async (e) => {
      e.preventDefault();
      if (!regName.trim() || !regEmail.trim() || !regWhatsapp.trim() || !regPassword.trim() || !regAgency.trim()) {
        showToast('Please complete all registration fields.', 'error');
        return;
      }
      try {
        await registerAgentAccount({
          name: regName.trim(),
          email: regEmail.trim(),
          phone: regWhatsapp.trim(),
          password: regPassword,
          agency: regAgency.trim(),
          agentType: regType,
        });
      } catch {
        // toast shown
      }
    };

    return (
      <PortalSplitAuth
        eyebrow="VISA • STUDENT LOANS • PASSPORT • FLIGHT TICKETS"
        heroImage="/images/login-agent.jpg"
        heroAlt="VISAIGO Partner Portal"
        headline={
          <>
            Build your brand.
            <br />
            Showcase{' '}
            <span className="text-[#FE9203]">verified work.</span>
          </>
        }
        description="Register as a Visa Consultant, Student Loan Advisor, Passport Expert, or Flight Desk. Complete 5-part KYC, showcase your office & work videos, and receive verified leads."
        badges={['5-Part KYC Verified', 'Video Work Showcase', '4 Specialist Categories']}
        formTitle={authMode === 'login' ? 'Welcome back' : 'Partner registration'}
        formSubtitle={
          authMode === 'login'
            ? 'Sign in to manage your KYC, branding, videos & client leads.'
            : 'Choose your specialist category and create your partner account.'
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
                    required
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
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] py-3 pl-10 pr-11 text-sm text-[#0a0a0b] outline-none transition focus:border-[#0847BA] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAgentPassword(!showAgentPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5d6270] hover:text-[#0a0a0b] cursor-pointer"
                  >
                    {showAgentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn-brand-blue w-full rounded-[15px] py-3 text-sm font-medium cursor-pointer">
                Sign in
              </button>
            </form>
          </div>
        ) : (
          <form onSubmit={handleRegSubmit} className="space-y-3">
            <div>
              <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                Specialist Category
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {Object.values(AGENT_CATEGORY_META).map((cat) => {
                  const plan = agentPlans.find((p) => p.agentType === cat.id);
                  const active = regType === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setRegType(cat.id)}
                      className={`rounded-[15px] border p-2.5 text-left transition cursor-pointer ${
                        active
                          ? 'border-[#0847BA] bg-[#eaf1ff]/80 text-[#0847BA]'
                          : 'border-[#e7e8ec] bg-[#f4f6fa] text-[#5d6270]'
                      }`}
                    >
                      <p className="text-[11px] font-medium text-[#0a0a0b]">{cat.label}</p>
                      <p className="mt-0.5 text-[10px] text-[#0847BA]">
                        ₹{Number(plan?.monthlyFeeInr || 3000).toLocaleString('en-IN')}/mo
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Priya Nair"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] px-3 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                  Business / Agency Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="GlobalBridge Advisory"
                  value={regAgency}
                  onChange={(e) => setRegAgency(e.target.value)}
                  className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] px-3 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="you@agency.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] px-3 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                  WhatsApp Number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98200 11223"
                  value={regWhatsapp}
                  onChange={(e) => setRegWhatsapp(e.target.value)}
                  className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] px-3 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                Password
              </label>
              <input
                type="password"
                required
                minLength={4}
                placeholder="Create partner password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] px-3 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
              />
            </div>

            <button type="submit" className="btn-brand-blue w-full rounded-[15px] py-3 text-sm font-medium cursor-pointer">
              Register &amp; Complete 5-Part KYC →
            </button>
          </form>
        )}
      </PortalSplitAuth>
    );
  }

  // --- STAGE 2: 5-PART KYC + BUSINESS BRANDING ---
  if (activeAgent.verificationStatus === 'not_submitted') {
    const handleUploadField = async (field, e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const folder = field === 'officeVideoUrl' ? 'videos' : 'kyc';
      try {
        const res = await uploadFileToServer(file, folder);
        setKycForm((prev) => ({ ...prev, [field]: res.url }));
        showToast(`Uploaded ${res.name} cleanly!`);
      } catch {
        showToast(`Failed to upload ${file.name}.`, 'error');
      }
    };

    const toggleCountry = (id) => {
      setKycForm((prev) => ({
        ...prev,
        selectedCountries: prev.selectedCountries.includes(id)
          ? prev.selectedCountries.filter((c) => c !== id)
          : [...prev.selectedCountries, id],
      }));
    };

    const handleSubmitAllKyc = async () => {
      setKycSubmitting(true);
      try {
        await submitAgentKyc({
          ...kycForm,
          servicesOffered: kycForm.servicesText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          countries: kycForm.selectedCountries,
          instantVerify: false,
        });
      } finally {
        setKycSubmitting(false);
      }
    };

    const filteredPickerCountries = countries
      .filter(
        (c) =>
          !countrySearch.trim() ||
          c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
          c.region.toLowerCase().includes(countrySearch.toLowerCase())
      )
      .slice(0, 32);

    return (
      <div className="min-h-screen bg-[#f6f8fc] px-[15px] pb-20 pt-6 md:px-[30px] md:py-10">
        <div className="mx-auto w-full max-w-[1440px]">
          <AgentTopBar activeAgent={activeAgent} planObj={currentPlanObj} onLogout={logoutAgent} />
          <AgentStepper currentStep={currentStep} planFee={currentPlanObj?.monthlyFeeInr} />

          <div className="storsee-card rounded-[15px] p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7e8ec] pb-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-[15px] bg-[#eaf1ff] px-2.5 py-0.5 text-[11px] font-medium text-[#0847BA]">
                  Mandatory 5-Part Verification
                </span>
                <h2 className="font-display mt-1 text-xl font-medium text-[#0a0a0b] sm:text-2xl">
                  Submit License, Face Selfie, Office Video, Bank Details &amp; Passport
                </h2>
              </div>
            </div>

            {/* 5-PART KYC GRID */}
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* 1. LICENSE */}
              <div className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-[#0847BA]">
                  <FileCheck2 className="h-4 w-4" /> 1. License Document &amp; Number
                </div>
                <input
                  type="text"
                  placeholder="License / Registration No."
                  value={kycForm.licenseNumber}
                  onChange={(e) => setKycForm({ ...kycForm, licenseNumber: e.target.value })}
                  className="mt-2.5 w-full rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2 font-mono text-xs outline-none focus:border-[#0847BA]"
                />
                <label className="mt-2.5 flex cursor-pointer items-center justify-between rounded-[15px] border border-dashed border-[#0847BA]/35 bg-white px-3 py-2 text-[11px] text-[#5d6270]">
                  <span className="truncate">{kycForm.licenseDoc || 'Upload License Copy'}</span>
                  <UploadCloud className="h-4 w-4 shrink-0 text-[#0847BA]" />
                  <input type="file" onChange={(e) => handleUploadField('licenseDoc', e)} className="hidden" />
                </label>
              </div>

              {/* 2. FACE SELFIE */}
              <div className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-[#0847BA]">
                  <Camera className="h-4 w-4" /> 2. Live Face Verification Selfie
                </div>
                <div className="mt-2.5 flex items-center gap-3">
                  <img
                    src={kycForm.faceSelfieUrl || '/images/agent-1.jpg'}
                    alt="Face preview"
                    className="h-12 w-12 rounded-[15px] object-cover ring-1 ring-[#e7e8ec]"
                  />
                  <label className="flex-1 cursor-pointer rounded-[15px] border border-dashed border-[#0847BA]/35 bg-white px-3 py-2 text-center text-[11px] text-[#0847BA]">
                    Upload / Retake Selfie
                    <input type="file" accept="image/*" onChange={(e) => handleUploadField('faceSelfieUrl', e)} className="hidden" />
                  </label>
                </div>
              </div>

              {/* 3. OFFICE VIDEO */}
              <div className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-[#0847BA]">
                  <Video className="h-4 w-4" /> 3. Office Walkthrough Video
                </div>
                <p className="mt-1.5 text-[11px] text-[#5d6270]">
                  Upload MP4/WebM showing your live office desk &amp; team sign.
                </p>
                <label className="mt-2.5 flex cursor-pointer items-center justify-between rounded-[15px] border border-dashed border-[#0847BA]/35 bg-white px-3 py-2 text-[11px] text-[#5d6270]">
                  <span className="truncate">{kycForm.officeVideoUrl || 'Upload Office MP4'}</span>
                  <Film className="h-4 w-4 shrink-0 text-[#FE9203]" />
                  <input type="file" accept="video/*" onChange={(e) => handleUploadField('officeVideoUrl', e)} className="hidden" />
                </label>
              </div>

              {/* 4. BANK DETAILS */}
              <div className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-4 md:col-span-2">
                <div className="flex items-center gap-2 text-xs font-medium text-[#0847BA]">
                  <Landmark className="h-4 w-4" /> 4. Verified Agency Bank Details
                </div>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Account Holder Name"
                    value={kycForm.bankAccountHolder}
                    onChange={(e) => setKycForm({ ...kycForm, bankAccountHolder: e.target.value })}
                    className="rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2 text-xs outline-none focus:border-[#0847BA]"
                  />
                  <input
                    type="text"
                    placeholder="Account Number"
                    value={kycForm.bankAccountNumber}
                    onChange={(e) => setKycForm({ ...kycForm, bankAccountNumber: e.target.value })}
                    className="rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2 font-mono text-xs outline-none focus:border-[#0847BA]"
                  />
                  <input
                    type="text"
                    placeholder="IFSC Code (e.g. HDFC0001029)"
                    value={kycForm.bankIfsc}
                    onChange={(e) => setKycForm({ ...kycForm, bankIfsc: e.target.value })}
                    className="rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2 font-mono text-xs uppercase outline-none focus:border-[#0847BA]"
                  />
                  <input
                    type="text"
                    placeholder="Bank Name"
                    value={kycForm.bankName}
                    onChange={(e) => setKycForm({ ...kycForm, bankName: e.target.value })}
                    className="rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2 text-xs outline-none focus:border-[#0847BA]"
                  />
                </div>
              </div>

              {/* 5. PASSPORT */}
              <div className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-[#0847BA]">
                  <ShieldCheck className="h-4 w-4" /> 5. Owner Passport Proof
                </div>
                <input
                  type="text"
                  placeholder="Passport No. (e.g. P8192045)"
                  value={kycForm.passportNumber}
                  onChange={(e) => setKycForm({ ...kycForm, passportNumber: e.target.value })}
                  className="mt-2.5 w-full rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2 font-mono text-xs uppercase outline-none focus:border-[#0847BA]"
                />
                <label className="mt-2.5 flex cursor-pointer items-center justify-between rounded-[15px] border border-dashed border-[#0847BA]/35 bg-white px-3 py-2 text-[11px] text-[#5d6270]">
                  <span className="truncate">{kycForm.passportDoc || 'Upload Passport Scan'}</span>
                  <UploadCloud className="h-4 w-4 shrink-0 text-[#0847BA]" />
                  <input type="file" onChange={(e) => handleUploadField('passportDoc', e)} className="hidden" />
                </label>
              </div>
            </div>

            {/* BUSINESS BRANDING */}
            <div className="mt-6 rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#0a0a0b]">
                <Building2 className="h-4 w-4 text-[#FE9203]" /> Business Branding Details
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  placeholder="Brand Tagline"
                  value={kycForm.brandTagline}
                  onChange={(e) => setKycForm({ ...kycForm, brandTagline: e.target.value })}
                  className="rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2 text-xs outline-none focus:border-[#0847BA]"
                />
                <input
                  type="text"
                  placeholder="Office City / Address"
                  value={kycForm.officeAddress}
                  onChange={(e) => setKycForm({ ...kycForm, officeAddress: e.target.value })}
                  className="rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2 text-xs outline-none focus:border-[#0847BA]"
                />
                <input
                  type="text"
                  placeholder="Website URL (optional)"
                  value={kycForm.websiteUrl}
                  onChange={(e) => setKycForm({ ...kycForm, websiteUrl: e.target.value })}
                  className="rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2 text-xs outline-none focus:border-[#0847BA]"
                />
              </div>
            </div>

            {/* 197-COUNTRY PICKER (For Visa Agents / Optional for others) */}
            <div className="mt-5 rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#0a0a0b]">
                  Select Covered Countries from {countries.length} Global Countries ({kycForm.selectedCountries.length} selected)
                </p>
                <div className="flex items-center gap-2 rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-1.5">
                  <Search className="h-3.5 w-3.5 text-[#5d6270]" />
                  <input
                    type="text"
                    value={countrySearch}
                    onChange={(e) => setCountrySearch(e.target.value)}
                    placeholder="Filter 195 countries..."
                    className="bg-transparent text-xs outline-none"
                  />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {filteredPickerCountries.map((c) => {
                  const sel = kycForm.selectedCountries.includes(c.id);
                  return (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => toggleCountry(c.id)}
                      className={`inline-flex items-center gap-1.5 rounded-[15px] px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                        sel
                          ? 'bg-[#0847BA] text-white'
                          : 'border border-[#e7e8ec] bg-white text-[#5d6270] hover:text-[#0a0a0b]'
                      }`}
                    >
                      <CountryFlag country={c} size="xs" />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                disabled={kycSubmitting}
                onClick={handleSubmitAllKyc}
                className="btn-brand-blue flex-1 rounded-[15px] px-5 py-3 text-sm font-medium cursor-pointer disabled:opacity-60"
              >
                Submit 5-Part KYC for Admin Verification →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- STAGE 3: PENDING ADMIN REVIEW ---
  if (activeAgent.verificationStatus !== 'verified') {
    return (
      <div className="min-h-screen bg-[#f6f8fc] px-[15px] pb-20 pt-6 md:px-[30px] md:py-10">
        <div className="mx-auto w-full max-w-[1440px]">
          <AgentTopBar activeAgent={activeAgent} planObj={currentPlanObj} onLogout={logoutAgent} />
          <AgentStepper currentStep={currentStep} planFee={currentPlanObj?.monthlyFeeInr} />

          <div className="storsee-card rounded-[15px] p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[15px] bg-orange-50 text-[#FE9203]">
              <Clock className="h-8 w-8" />
            </div>
            <h2 className="font-display mt-4 text-2xl font-medium text-[#0a0a0b]">
              5-Part KYC Submitted — Pending Admin Approval
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-[#5d6270]">
              Your License (<span className="font-mono">{activeAgent.licenseNumber}</span>), Face Selfie, Office Video, Bank Details, and Passport have been saved to MySQL and queued in the Admin Console.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/admin"
                className="btn-brand-blue inline-flex items-center gap-2 rounded-[15px] px-5 py-2.5 text-xs font-medium"
              >
                <ShieldCheck className="h-4 w-4" /> Review in Admin Console
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- STAGE 4: CATEGORY-SPECIFIC SUBSCRIPTION PLAN ---
  if (activeAgent.subscriptionStatus !== 'active') {
    const fee = Number(currentPlanObj?.monthlyFeeInr || 5000);
    const catMeta = AGENT_CATEGORY_META[activeAgent.agentType] || AGENT_CATEGORY_META.visa;

    return (
      <div className="min-h-screen bg-[#f6f8fc] px-[15px] pb-20 pt-6 md:px-[30px] md:py-10">
        <div className="mx-auto w-full max-w-[1440px]">
          <AgentTopBar activeAgent={activeAgent} planObj={currentPlanObj} onLogout={logoutAgent} />
          <AgentStepper currentStep={currentStep} planFee={fee} />

          <div className="storsee-card mx-auto max-w-2xl rounded-[15px] p-6 sm:p-8">
            <span className="inline-flex items-center gap-1 rounded-[15px] bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
              <BadgeCheck className="h-3.5 w-3.5" /> KYC Approved • {catMeta.label} Subscription
            </span>

            <h2 className="font-display mt-3 text-2xl font-medium text-[#0a0a0b] sm:text-3xl">
              {currentPlanObj?.planTitle || `${catMeta.label} Plan`}
            </h2>
            <p className="mt-1.5 text-xs text-[#5d6270]">{catMeta.note}</p>

            <div className="mt-5 flex items-baseline gap-2 border-y border-[#e7e8ec] py-4">
              <span className="font-display text-4xl font-medium text-[#0847BA]">
                ₹{fee.toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-[#5d6270]">/ month (Admin-configured partner rate)</span>
            </div>

            <ul className="mt-5 space-y-2.5 text-xs text-[#0a0a0b]">
              {(currentPlanObj?.features || []).map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <button
              onClick={activateAgentSubscription}
              className="btn-brand-orange mt-6 inline-flex w-full items-center justify-center gap-2 rounded-[15px] py-3.5 text-sm font-medium cursor-pointer"
            >
              <CreditCard className="h-4 w-4" />
              <span>Pay ₹{fee.toLocaleString('en-IN')}/mo &amp; Go Live →</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- STAGE 5: ACTIVE WORKSPACE (LEADS, WORK SHOWCASE VIDEOS, BRANDING & 197 COUNTRIES, SUBSCRIPTION) ---
  const catMeta = AGENT_CATEGORY_META[activeAgent.agentType] || AGENT_CATEGORY_META.visa;
  const agentLeads = leads.filter(
    (l) =>
      l.agentId === activeAgent.id ||
      (activeAgent.agentType === 'visa' && (activeAgent.countries || []).includes(l.countryId))
  );

  const displayedLeads = agentLeads.filter((l) => {
    const matchStatus = leadFilter === 'All' || l.status === leadFilter;
    const q = leadSearch.trim().toLowerCase();
    const matchQ =
      !q ||
      l.customerName?.toLowerCase().includes(q) ||
      l.customerPhone?.toLowerCase().includes(q) ||
      l.countryName?.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const handleVideoFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVidUploading(true);
    try {
      const up = await uploadFileToServer(file, 'videos');
      setVidUrl(up.url);
      showToast(`Uploaded video "${up.name}"!`);
    } catch {
      showToast('Failed to upload video.', 'error');
    } finally {
      setVidUploading(false);
    }
  };

  const handlePublishShowcaseVideo = async (e) => {
    e.preventDefault();
    if (!vidTitle.trim()) return;
    await addAgentShowcaseVideo({
      title: vidTitle.trim(),
      caption: vidCaption.trim() || `${activeAgent.agency} client case showcase`,
      videoUrl: vidUrl || '/images/visa-consult.jpg',
      duration: '01:45',
    });
    setVidTitle('');
    setVidCaption('');
    setVidUrl('');
  };

  const handlePostMediaUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPostUploading(true);
    try {
      const up = await uploadFileToServer(file, 'posts');
      setPostMediaUrl(up.url);
      showToast(`Uploaded post media "${up.name}"!`);
    } catch {
      showToast('Failed to upload post media.', 'error');
    } finally {
      setPostUploading(false);
    }
  };

  const handlePublishAgentPost = async (e) => {
    e.preventDefault();
    if (!postTitle.trim() || !postDesc.trim()) {
      showToast('Enter a post title and full description.', 'error');
      return;
    }
    await addAgentPost({
      title: postTitle.trim(),
      category: postCategory.trim() || 'Service Update',
      description: postDesc.trim(),
      highlights: postHighlights,
      mediaUrl: postMediaUrl || '/images/visa-consult.jpg',
    });
    setPostTitle('');
    setPostDesc('');
    setPostHighlights('');
    setPostMediaUrl('');
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const up = await uploadFileToServer(file, 'branding');
      setEditBrandLogo(up.url);
      showToast('Brand logo uploaded!');
    } catch {
      showToast('Upload error.', 'error');
    }
  };

  const toggleEditCountry = (cid) => {
    setEditCountries((prev) =>
      prev.includes(cid) ? prev.filter((x) => x !== cid) : [...prev, cid]
    );
  };

  const agentTabs = [
    { id: 'leads', label: `Client Leads (${agentLeads.length})`, icon: Users },
    {
      id: 'posts',
      label: `Agent Posts (${(activeAgent.posts || []).length})`,
      icon: FileText,
    },
    {
      id: 'videos',
      label: `Work Videos (${(activeAgent.workShowcaseVideos || []).length})`,
      icon: Video,
    },
    { id: 'branding', label: 'Business Branding & Countries', icon: Briefcase },
    { id: 'subscription', label: 'Subscription & 5-Part KYC', icon: CreditCard },
  ];

  const filteredBrandCountries = countries
    .filter(
      (c) =>
        !countrySearch.trim() ||
        c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
        c.region.toLowerCase().includes(countrySearch.toLowerCase())
    )
    .slice(0, 36);

  return (
    <div className="min-h-screen bg-[#f6f8fc] px-[15px] pb-24 pt-6 md:px-[30px] md:py-8">
      <div className="mx-auto w-full max-w-[1440px]">
        <AgentTopBar activeAgent={activeAgent} planObj={currentPlanObj} onLogout={logoutAgent} />
        <AgentStepper currentStep={currentStep} planFee={currentPlanObj?.monthlyFeeInr} />

        {/* Live Visibility Banner */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[15px] border border-[#bfdbfe] bg-[#eff6ff] px-4 py-3 text-xs text-[#0a0a0b]">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-[#0847BA]" />
            <span>
              <strong>{catMeta.label} Live Status:</strong> {catMeta.note}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/specialists/${activeAgent.id}`}
              className="inline-flex items-center gap-1 rounded-[15px] border border-[#0847BA]/30 bg-white px-3 py-1 text-[11px] font-medium text-[#0847BA] hover:bg-[#0847BA] hover:text-white"
            >
              <span>Preview Public Profile</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <span className="rounded-[15px] bg-[#0847BA] px-3 py-1 text-[11px] font-medium text-white">
              {catMeta.badge}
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

        {/* TAB 1: CLIENT LEADS */}
        {workspaceTab === 'leads' && (
          <div className="storsee-card rounded-[15px] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7e8ec] pb-4">
              <div>
                <h2 className="font-display text-xl font-medium text-[#0a0a0b]">
                  Live Client Requests &amp; WhatsApp Connects
                </h2>
                <p className="text-xs text-[#5d6270]">Synced in real time with Hostinger MySQL.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  placeholder="Search lead..."
                  className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-1.5 text-xs outline-none"
                />
                <select
                  value={leadFilter}
                  onChange={(e) => setLeadFilter(e.target.value)}
                  className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-1.5 text-xs outline-none"
                >
                  <option value="All">All Statuses</option>
                  <option value="24h Access Active">24h Access Active</option>
                  <option value="WhatsApp Sent">WhatsApp Sent</option>
                  <option value="In Consultation">In Consultation</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            {displayedLeads.length === 0 ? (
              <div className="mt-6 rounded-[15px] border border-dashed border-[#e7e8ec] bg-[#f9fafc] p-10 text-center">
                <Users className="mx-auto h-8 w-8 text-[#0847BA]" />
                <p className="mt-2 text-sm text-[#5d6270]">No leads recorded yet.</p>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {displayedLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex flex-col justify-between gap-3 rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-4 lg:flex-row lg:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-[#0a0a0b]">{lead.customerName}</span>
                        <span className="rounded-[15px] bg-[#eaf1ff] px-2.5 py-0.5 text-[10px] font-medium text-[#0847BA]">
                          {lead.countryName}
                        </span>
                        <span className="rounded-[15px] bg-emerald-50 px-2.5 py-0.5 text-[10px] font-medium text-emerald-700">
                          {lead.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#5d6270]">
                        {lead.customerPhone} • {lead.packageTitle}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={lead.status}
                        onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                        className="rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-1.5 text-xs"
                      >
                        <option value={lead.status}>{lead.status}</option>
                        <option>In Consultation</option>
                        <option>Approved</option>
                        <option>Completed</option>
                      </select>
                      <button
                        onClick={() =>
                          initiateWhatsAppConnection({
                            customer: { name: lead.customerName, phone: lead.customerPhone },
                            agent: activeAgent,
                            country: { name: lead.countryName },
                            packageInfo: { title: lead.packageTitle },
                            initiator: 'agent',
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-[15px] bg-[#25D366] px-3.5 py-1.5 text-xs font-medium text-slate-950 cursor-pointer"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> Reply WhatsApp
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2A: PUBLISH POSTS & DESCRIPTIONS */}
        {workspaceTab === 'posts' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-5">
              <h2 className="font-display text-lg font-medium text-[#0a0a0b]">
                Create Public Agent Post
              </h2>
              <p className="mt-1 text-xs text-[#5d6270]">
                Publish detailed offers, sanction updates, Tatkal slot advisories, or case studies to your public specialist profile.
              </p>

              <form onSubmit={handlePublishAgentPost} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Post Headline (e.g. ₹65L Non-Collateral Loan Sanction in 48h)"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-xs outline-none focus:border-[#0847BA]"
                />
                <select
                  value={postCategory}
                  onChange={(e) => setPostCategory(e.target.value)}
                  className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-xs outline-none focus:border-[#0847BA]"
                >
                  <option value="Case Story">Case Story</option>
                  <option value="Loan Sanction Story">Loan Sanction Story</option>
                  <option value="Tatkal Update">Tatkal Update</option>
                  <option value="Airfare Deal">Airfare Deal</option>
                  <option value="Visa Case Study">Visa Case Study</option>
                  <option value="Service Update">Service Update</option>
                </select>
                <textarea
                  rows={4}
                  required
                  placeholder="Write full detailed description for students & travelers..."
                  value={postDesc}
                  onChange={(e) => setPostDesc(e.target.value)}
                  className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-xs outline-none focus:border-[#0847BA]"
                />
                <input
                  type="text"
                  placeholder="Highlights (comma-separated, e.g. Zero Collateral, 46kg Baggage)"
                  value={postHighlights}
                  onChange={(e) => setPostHighlights(e.target.value)}
                  className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-xs outline-none focus:border-[#0847BA]"
                />
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-[15px] border-2 border-dashed border-[#0847BA]/25 bg-[#f6f8fc] p-4 text-center">
                  <UploadCloud className="h-6 w-6 text-[#0847BA]" />
                  <span className="mt-1.5 text-xs font-medium text-[#0a0a0b]">
                    {postUploading
                      ? 'Uploading to Hostinger FTP...'
                      : postMediaUrl
                      ? `Media ready: ${postMediaUrl}`
                      : 'Upload Post Photo or Video'}
                  </span>
                  <input type="file" accept="image/*,video/*" onChange={handlePostMediaUpload} className="hidden" />
                </label>

                <button type="submit" className="btn-brand-blue inline-flex w-full items-center justify-center gap-2 rounded-[15px] py-2.5 text-xs font-medium cursor-pointer">
                  <Plus className="h-4 w-4" /> Publish Post Live
                </button>
              </form>
            </div>

            <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-medium text-[#0a0a0b]">
                  Published Posts ({(activeAgent.posts || []).length})
                </h2>
                <Link
                  to={`/specialists/${activeAgent.id}`}
                  className="text-xs font-medium text-[#0847BA] hover:underline"
                >
                  Open Public Page →
                </Link>
              </div>
              <div className="mt-4 space-y-4">
                {(activeAgent.posts || []).length === 0 ? (
                  <p className="rounded-[15px] border border-dashed border-[#e7e8ec] bg-[#f9fafc] p-8 text-center text-xs text-[#5d6270]">
                    No posts yet. Publish your first detailed update on the left!
                  </p>
                ) : (
                  (activeAgent.posts || []).map((post) => {
                    const isVid =
                      post.mediaType === 'video' || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(post.mediaUrl || '');
                    return (
                      <div
                        key={post.id}
                        className="overflow-hidden rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc]"
                      >
                        <div className="grid sm:grid-cols-12">
                          <div className="h-36 bg-slate-950 sm:col-span-4 sm:h-full">
                            {isVid ? (
                              <video src={post.mediaUrl} controls className="h-full w-full object-cover" />
                            ) : (
                              <img
                                src={post.mediaUrl || '/images/visa-consult.jpg'}
                                alt={post.title}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                          <div className="p-4 sm:col-span-8">
                            <div className="flex items-start justify-between gap-2">
                              <span className="rounded-lg bg-[#eaf1ff] px-2.5 py-0.5 text-[10px] font-medium text-[#0847BA]">
                                {post.category} • {post.publishedAt}
                              </span>
                              <button
                                type="button"
                                onClick={() => deleteAgentPost(post.id)}
                                className="text-rose-600 hover:text-rose-700 cursor-pointer"
                                title="Delete post"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            <h3 className="mt-2 text-sm font-medium text-[#0a0a0b]">{post.title}</h3>
                            <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[#5d6270]">
                              {post.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SHOWCASE WORK WITH VIDEO */}
        {workspaceTab === 'videos' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-5">
              <h2 className="font-display text-lg font-medium text-[#0a0a0b]">
                Add Work Showcase Video
              </h2>
              <p className="mt-1 text-xs text-[#5d6270]">
                Showcase approved cases, student loan sanctions, PSK guides, or flight deals on your public card.
              </p>

              <form onSubmit={handlePublishShowcaseVideo} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Video Title (e.g. Canada SDS Approved in 9 Days)"
                  value={vidTitle}
                  onChange={(e) => setVidTitle(e.target.value)}
                  className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-xs outline-none focus:border-[#0847BA]"
                />
                <textarea
                  rows={2}
                  placeholder="Short description / client outcome..."
                  value={vidCaption}
                  onChange={(e) => setVidCaption(e.target.value)}
                  className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-xs outline-none focus:border-[#0847BA]"
                />
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-[15px] border-2 border-dashed border-[#0847BA]/25 bg-[#f6f8fc] p-4 text-center">
                  <UploadCloud className="h-6 w-6 text-[#0847BA]" />
                  <span className="mt-1.5 text-xs font-medium text-[#0a0a0b]">
                    {vidUploading
                      ? 'Uploading Video...'
                      : vidUrl
                      ? `Ready: ${vidUrl}`
                      : 'Upload Work Video (.mp4 / .webm) or Cover'}
                  </span>
                  <input type="file" accept="video/*,image/*" onChange={handleVideoFileUpload} className="hidden" />
                </label>

                <button type="submit" className="btn-brand-blue inline-flex w-full items-center justify-center gap-2 rounded-[15px] py-2.5 text-xs font-medium cursor-pointer">
                  <Plus className="h-4 w-4" /> Publish Showcase Video
                </button>
              </form>
            </div>

            <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-7">
              <h2 className="font-display text-lg font-medium text-[#0a0a0b]">
                Published Work Showcase ({(activeAgent.workShowcaseVideos || []).length})
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {(activeAgent.workShowcaseVideos || []).map((v) => {
                  const isVideoFile = /\.(mp4|webm|mov)$/i.test(v.videoUrl || '');
                  return (
                    <div key={v.id} className="overflow-hidden rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc]">
                      <div className="relative h-40 bg-slate-950">
                        {isVideoFile ? (
                          <video src={v.videoUrl} controls className="h-full w-full object-cover" />
                        ) : (
                          <>
                            <img src={v.videoUrl || '/images/visa-consult.jpg'} alt={v.title} className="h-full w-full object-cover opacity-80" />
                            <span className="absolute inset-0 flex items-center justify-center">
                              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#0847BA] shadow">
                                <Play className="h-4 w-4 fill-current" />
                              </span>
                            </span>
                          </>
                        )}
                      </div>
                      <div className="p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-medium text-[#0a0a0b]">{v.title}</p>
                          <button
                            type="button"
                            onClick={() => deleteAgentShowcaseVideo(v.id)}
                            className="text-rose-600 hover:text-rose-700 cursor-pointer"
                            title="Delete video"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-1 text-[11px] text-[#5d6270]">{v.caption}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: BUSINESS BRANDING & 197-COUNTRY SELECTION */}
        {workspaceTab === 'branding' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-6">
              <h2 className="font-display text-lg font-medium text-[#0a0a0b]">
                Business Branding &amp; Public Card
              </h2>
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={editBrandLogo || activeAgent.avatar}
                    alt="Brand logo"
                    className="h-14 w-14 rounded-[15px] object-cover ring-1 ring-[#e7e8ec]"
                  />
                  <label className="cursor-pointer rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2 text-xs font-medium text-[#0847BA]">
                    Upload Business Logo
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
                </div>

                <input
                  type="text"
                  placeholder="Agency / Business Name"
                  value={editAgency}
                  onChange={(e) => setEditAgency(e.target.value)}
                  className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-xs outline-none"
                />
                <input
                  type="text"
                  placeholder="Brand Tagline"
                  value={editTagline}
                  onChange={(e) => setEditTagline(e.target.value)}
                  className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-xs outline-none"
                />
                <input
                  type="text"
                  placeholder="Office City / Address"
                  value={editOfficeAddr}
                  onChange={(e) => setEditOfficeAddr(e.target.value)}
                  className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-xs outline-none"
                />
                <input
                  type="text"
                  placeholder="Services Offered (comma separated)"
                  value={editServices}
                  onChange={(e) => setEditServices(e.target.value)}
                  className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-xs outline-none"
                />
                <textarea
                  rows={2}
                  placeholder="Business Bio"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateAgentBranding({
                      agency: editAgency,
                      brandLogo: editBrandLogo,
                      brandTagline: editTagline,
                      officeAddress: editOfficeAddr,
                      websiteUrl: editWebsite,
                      servicesOffered: editServices.split(',').map((s) => s.trim()).filter(Boolean),
                      bio: editBio,
                      countries: editCountries,
                    })
                  }
                  className="btn-brand-blue w-full rounded-[15px] py-2.5 text-xs font-medium cursor-pointer"
                >
                  Save Live Business Branding &amp; Countries
                </button>
              </div>
            </div>

            <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-medium text-[#0a0a0b]">
                    {countries.length || 195} Global Countries ({editCountries.length} Selected)
                  </h2>
                  <p className="text-xs text-[#5d6270]">
                    Any country selected below automatically unlocks for customers on VISAIGO!
                  </p>
                </div>
                <input
                  type="text"
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  placeholder="Search 195 countries..."
                  className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-1.5 text-xs outline-none"
                />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {filteredBrandCountries.map((c) => {
                  const sel = editCountries.includes(c.id);
                  return (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => toggleEditCountry(c.id)}
                      className={`flex items-center justify-between rounded-[15px] border px-3 py-2 text-left text-xs transition cursor-pointer ${
                        sel
                          ? 'border-[#0847BA] bg-[#eaf1ff]/75 text-[#0847BA]'
                          : 'border-[#e7e8ec] bg-[#f9fafc] text-[#5d6270]'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-1.5 truncate">
                        <CountryFlag country={c} size="xs" />
                        <span className="truncate">{c.name}</span>
                      </span>
                      {sel && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SUBSCRIPTION & 5-PART KYC SUMMARY */}
        {workspaceTab === 'subscription' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="storsee-card rounded-[15px] p-5 sm:p-6">
              <h2 className="font-display text-lg font-medium text-[#0a0a0b]">
                Verified 5-Part KYC Summary
              </h2>
              <div className="mt-4 space-y-2.5 text-xs">
                <div className="flex justify-between rounded-[15px] bg-[#f9fafc] p-3">
                  <span className="text-[#5d6270]">1. License ID</span>
                  <span className="font-mono text-[#0a0a0b]">{activeAgent.licenseNumber}</span>
                </div>
                <div className="flex justify-between rounded-[15px] bg-[#f9fafc] p-3">
                  <span className="text-[#5d6270]">2. Face Selfie</span>
                  <span className="text-emerald-700">Verified ✓</span>
                </div>
                <div className="flex justify-between rounded-[15px] bg-[#f9fafc] p-3">
                  <span className="text-[#5d6270]">3. Office Walkthrough Video</span>
                  <span className="text-emerald-700">Verified ✓</span>
                </div>
                <div className="flex justify-between rounded-[15px] bg-[#f9fafc] p-3">
                  <span className="text-[#5d6270]">4. Bank Account</span>
                  <span className="font-mono text-[#0a0a0b]">
                    {activeAgent.bankName || 'Bank'} • {activeAgent.bankIfsc || 'Verified'}
                  </span>
                </div>
                <div className="flex justify-between rounded-[15px] bg-[#f9fafc] p-3">
                  <span className="text-[#5d6270]">5. Owner Passport</span>
                  <span className="font-mono text-[#0a0a0b]">{activeAgent.passportNumber || 'Verified'}</span>
                </div>
              </div>
            </div>

            <div className="storsee-card rounded-[15px] p-5 sm:p-6">
              <h2 className="font-display text-lg font-medium text-[#0a0a0b]">
                Active Category Monthly Plan
              </h2>
              <p className="mt-1 text-xs text-[#5d6270]">
                {currentPlanObj?.planTitle} — set dynamically by Platform Admin.
              </p>
              <div className="mt-4 rounded-[15px] border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="font-display text-3xl font-medium text-emerald-800">
                  ₹{Number(activeAgent.subscriptionFeeInr || currentPlanObj?.monthlyFeeInr || 5000).toLocaleString('en-IN')}/mo
                </p>
                <p className="mt-1 text-xs text-emerald-700">
                  Status: Active • {catMeta.badge}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
