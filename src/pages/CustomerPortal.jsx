import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Bookmark,
  Bot,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  FileCheck2,
  FileText,
  FolderKanban,
  Globe2,
  Languages,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Timer,
  Unlock,
  UploadCloud,
  User,
  Users,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import { CUSTOMER_COUNTRY_PASS_INR } from '../data/mockData';
import PassportPreviewCard from '../components/PassportPreviewCard';
import CountryFlag from '../components/CountryFlag';
import PortalSplitAuth from '../components/PortalSplitAuth';

const DEFAULT_READINESS_ITEMS = [
  {
    id: 'passport-validity',
    title: 'Passport Valid 6+ Months Beyond Travel',
    hint: 'Biometric bio-page scanned & MRZ verified on VISAIGO.',
    defaultChecked: true,
  },
  {
    id: 'financial-proof',
    title: 'Bank Statements & Proof of Funds (3–6 Months)',
    hint: 'Liquid balance statement or sponsor affidavit ready in PDF.',
    defaultChecked: true,
  },
  {
    id: 'purpose-letter',
    title: 'Offer Letter, LOA, Job Contract, or Itinerary',
    hint: 'Official supporting invitation or admission document.',
    defaultChecked: false,
  },
  {
    id: 'sop-cover',
    title: 'Statement of Purpose (SOP) / Cover Letter',
    hint: 'Structured purpose & home-ties explanation.',
    defaultChecked: false,
  },
  {
    id: 'pcc-biometrics',
    title: 'Police Clearance & Biometrics / Photo Specs',
    hint: '35x45mm / 2x2 digital photo + PCC where applicable.',
    defaultChecked: false,
  },
];

function formatCountdown(ms) {
  if (ms <= 0) return '00h 00m 00s';
  const totalSec = Math.floor(ms / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export default function CustomerPortal() {
  const {
    activeCustomer,
    countries,
    agents,
    leads,
    uploadFileToServer,
    registerCustomerAccount,
    loginCustomerWithCredentials,
    selectCustomerCountry,
    purchaseCustomerCountryPass,
    getCountryPassStatus,
    logoutCustomer,
    submitCustomerPassport,
    toggleSavedDestination,
    initiateWhatsAppConnection,
    showToast,
  } = useDemo();

  const navigate = useNavigate();

  // Live clock for 24-hour countdown timers
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Auth view state
  const [authTab, setAuthTab] = useState('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  // Passport verification form state
  const [passportForm, setPassportForm] = useState({
    name: activeCustomer?.name || '',
    passportNumber: activeCustomer?.passportNumber || '',
    nationality: activeCustomer?.nationality || 'India',
    issuingCountry: activeCustomer?.issuingCountry || 'India',
    dob: activeCustomer?.dob || '',
    passportExpiry: activeCustomer?.passportExpiry || '',
    uploadedFile: activeCustomer?.uploadedFile || '',
  });
  const [isScanning, setIsScanning] = useState(false);

  // Dashboard state
  const [dashTab, setDashTab] = useState('overview'); // 'overview' | 'applications' | 'saved' | 'profile'
  const [regionFilter, setRegionFilter] = useState('All');
  const [visaTypeFilter, setVisaTypeFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('all'); // 'all' | 'available'
  const [countryLimit, setCountryLimit] = useState(28);
  const [searchQuery, setSearchQuery] = useState('');

  // Readiness checklist
  const [checkedDocs, setCheckedDocs] = useState(() => {
    const initial = {};
    DEFAULT_READINESS_ITEMS.forEach((item) => {
      initial[item.id] = item.defaultChecked;
    });
    return initial;
  });

  // Track customer switches cleanly
  const [syncedCustId, setSyncedCustId] = useState(activeCustomer?.id || null);
  const currentCustId = activeCustomer?.id || null;
  if (currentCustId !== syncedCustId) {
    setSyncedCustId(currentCustId);
    if (activeCustomer) {
      setPassportForm({
        name: activeCustomer.name || '',
        passportNumber: activeCustomer.passportNumber || '',
        nationality: activeCustomer.nationality || 'India',
        issuingCountry: activeCustomer.issuingCountry || 'India',
        dob: activeCustomer.dob || '',
        passportExpiry: activeCustomer.passportExpiry || '',
        uploadedFile: activeCustomer.uploadedFile || '',
      });

      const nextChecked = {};
      DEFAULT_READINESS_ITEMS.forEach((item) => {
        nextChecked[item.id] = item.defaultChecked;
      });
      try {
        const stored = localStorage.getItem(`visaigo_readiness_${activeCustomer.id}`);
        if (stored) {
          setCheckedDocs(JSON.parse(stored));
        } else {
          setCheckedDocs(nextChecked);
        }
      } catch {
        setCheckedDocs(nextChecked);
      }
    }
  }

  const toggleReadinessItem = (itemId) => {
    setCheckedDocs((prev) => {
      const next = { ...prev, [itemId]: !prev[itemId] };
      if (activeCustomer?.id) {
        try {
          localStorage.setItem(`visaigo_readiness_${activeCustomer.id}`, JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
      }
      return next;
    });
  };

  // --- 1. NOT LOGGED IN: FLAGSHIP CUSTOMER LOGIN / REGISTER SCREEN ---
  if (!activeCustomer) {
    const handleSignInSubmit = async (e) => {
      e.preventDefault();
      if (!emailInput.trim() || !passwordInput.trim()) {
        showToast('Enter your email and password to sign in.', 'info');
        return;
      }
      try {
        await loginCustomerWithCredentials(emailInput, passwordInput);
      } catch {
        // toast already shown by context
      }
    };

    const handleRegSubmit = async (e) => {
      e.preventDefault();
      if (!regName.trim() || !regEmail.trim() || !regPhone.trim() || !regPassword.trim()) {
        showToast('Please fill all registration fields.', 'error');
        return;
      }
      setShowCountryPicker(false);
      try {
        await registerCustomerAccount({
          name: regName.trim(),
          email: regEmail.trim(),
          phone: regPhone.trim(),
          password: regPassword,
        });
      } catch {
        // toast shown by context
      }
    };

    return (
      <PortalSplitAuth
        eyebrow="YOUR VISA JOURNEY. YOUR COUNTRY. YOUR PLAN."
        heroImage="/images/login-customer.jpg"
        heroAlt="VISAIGO Customer Passport and Travel Portal"
        headline={
          authTab === 'register' ? (
            <>
              Create account.
              <br />
              Pick your{' '}
              <span className="text-[#FE9203]">country next.</span>
            </>
          ) : (
            <>
              Pick your country.
              <br />
              Travel with{' '}
              <span className="text-[#FE9203]">clarity.</span>
            </>
          )
        }
        description={`Register with your details, visually choose your target country with photos, and unlock verified ₹5,000/mo advisors for ₹${CUSTOMER_COUNTRY_PASS_INR} (24 hours).`}
        badges={[`₹${CUSTOMER_COUNTRY_PASS_INR} 24h Country Pass`, 'Direct WhatsApp', 'Country-Locked Privacy']}
        formTitle={authTab === 'login' ? 'Welcome back' : 'Create account'}
        formSubtitle={
          authTab === 'login'
            ? 'Sign in to manage your 24h country pass and advisor chats.'
            : 'Enter your details + password, then choose your target country.'
        }
        tabs={[
          { id: 'login', label: 'Sign in' },
          { id: 'register', label: 'Sign up' },
        ]}
        activeTab={authTab}
        onTabChange={setAuthTab}
      >
        {authTab === 'login' ? (
          <div>
            <form onSubmit={handleSignInSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                  Email
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d6270]" />
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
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
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] py-3 pl-10 pr-11 text-sm text-[#0a0a0b] outline-none transition focus:border-[#0847BA] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5d6270] hover:text-[#0a0a0b] cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <div className="mt-1.5 text-right">
                  <button
                    type="button"
                    onClick={() =>
                      showToast('Password reset link instructions are sent to your registered email.', 'info')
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

            <div className="my-5" />

            <p className="mt-4 text-center text-[11px] text-[#5d6270]">
              New here?{' '}
              <button
                type="button"
                onClick={() => setAuthTab('register')}
                className="font-medium text-[#0847BA] hover:underline cursor-pointer"
              >
                Start free signup
              </button>
            </p>
          </div>
        ) : (
          <div>
            <form onSubmit={handleRegSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                  Full Name
                </label>
                <div className="relative mt-1">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d6270]" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rohan Verma"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] py-2.5 pl-10 pr-4 text-sm text-[#0a0a0b] outline-none focus:border-[#0847BA] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                  Email Address
                </label>
                <div className="relative mt-1">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d6270]" />
                  <input
                    type="email"
                    required
                    placeholder="rohan@example.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] py-2.5 pl-10 pr-4 text-sm text-[#0a0a0b] outline-none focus:border-[#0847BA] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                  WhatsApp Number
                </label>
                <div className="relative mt-1">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d6270]" />
                  <input
                    type="tel"
                    required
                    placeholder="+91 98111 22334"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] py-2.5 pl-10 pr-4 text-sm text-[#0a0a0b] outline-none focus:border-[#0847BA] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                  Password
                </label>
                <div className="relative mt-1">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d6270]" />
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    required
                    minLength={4}
                    placeholder="Create a strong password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] py-2.5 pl-10 pr-11 text-sm text-[#0a0a0b] outline-none focus:border-[#0847BA] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5d6270] hover:text-[#0a0a0b] cursor-pointer"
                    aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                  >
                    {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn-brand-blue inline-flex w-full items-center justify-center gap-2 rounded-[15px] py-3 text-sm font-medium cursor-pointer"
              >
                <span>Register & Select Target Country</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <p className="mt-4 text-center text-[11px] text-[#5d6270]">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setAuthTab('login')}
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

  // --- 2. MANDATORY PASSPORT VERIFICATION STEP ---
  if (activeCustomer.verificationStatus !== 'verified') {
    const handleFileSelect = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const uploaded = await uploadFileToServer(file, 'kyc');
        setPassportForm((prev) => ({ ...prev, uploadedFile: uploaded.url || uploaded.name }));
        showToast(`Uploaded ${uploaded.name}`);
      } catch {
        showToast(`Failed to upload ${file.name}.`, 'error');
      }
    };

    const runVerification = async (instantVerify = false) => {
      if (!passportForm.passportNumber.trim() || !passportForm.uploadedFile.trim()) {
        showToast('Please upload your passport bio-page and enter your passport number.', 'error');
        return;
      }
      setIsScanning(true);
      try {
        await submitCustomerPassport(
          activeCustomer.id,
          {
            ...passportForm,
          },
          instantVerify
        );
      } finally {
        setIsScanning(false);
      }
    };

    return (
      <div className="min-h-[calc(100vh-110px)] bg-[#f6f8fc] px-[15px] pb-24 pt-6 md:px-[30px] md:py-10">
        <div className="mx-auto w-full max-w-[1440px]">
          <div className="storsee-card mb-7 flex flex-wrap items-center justify-between gap-4 rounded-[15px] px-5 py-4 sm:px-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-[15px] bg-[#eaf1ff] px-2.5 py-0.5 text-[11px] font-medium text-[#0847BA]">
                  Step 2 • Identity &amp; Passport Verification
                </span>
              </div>
              <h1 className="font-display mt-1 text-xl font-medium text-[#0a0a0b] sm:text-2xl">
                Welcome, {activeCustomer.name}. Complete Verification to Unlock Country Selection
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={logoutCustomer}
                className="inline-flex items-center gap-1.5 rounded-[15px] border border-[#e7e8ec] bg-white px-3.5 py-2 text-xs font-medium text-[#5d6270] hover:bg-[#f6f7f9] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          </div>

          <div className="grid gap-7 lg:grid-cols-12">
            <div className="storsee-card rounded-[15px] p-5 sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-medium text-[#0a0a0b]">
                    Passport & Identity Bio-Page
                  </h2>
                  <p className="text-xs text-[#5d6270]">
                    Upload your clear passport bio-page document to verify your traveler profile.
                  </p>
                </div>
              </div>

              <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-[15px] border-2 border-dashed border-[#0847BA]/25 bg-[#f6f8fc] p-6 text-center transition hover:border-[#0847BA] hover:bg-[#eaf1ff]/40">
                <UploadCloud className="h-8 w-8 text-[#0847BA]" />
                {passportForm.uploadedFile ? (
                  <div className="mt-2">
                    <span className="inline-flex items-center gap-1.5 rounded-[15px] bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
                      <FileText className="h-3.5 w-3.5" /> {passportForm.uploadedFile}
                    </span>
                    <p className="mt-1 text-[11px] text-[#5d6270]">Click to replace file</p>
                  </div>
                ) : (
                  <>
                    <p className="mt-2 text-sm font-medium text-[#0a0a0b]">
                      Drop passport bio-page or click to browse
                    </p>
                    <p className="mt-1 text-xs text-[#5d6270]">
                      PDF, JPG, or PNG • Encrypted storage on VISAIGO
                    </p>
                  </>
                )}
                <input type="file" onChange={handleFileSelect} className="hidden" />
              </label>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#5d6270]">
                    Passport Number
                  </label>
                  <input
                    type="text"
                    value={passportForm.passportNumber}
                    onChange={(e) =>
                      setPassportForm({ ...passportForm, passportNumber: e.target.value })
                    }
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 font-mono text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5d6270]">
                    Full Name (as on passport)
                  </label>
                  <input
                    type="text"
                    value={passportForm.name}
                    onChange={(e) => setPassportForm({ ...passportForm, name: e.target.value })}
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5d6270]">Nationality</label>
                  <input
                    type="text"
                    value={passportForm.nationality}
                    onChange={(e) =>
                      setPassportForm({ ...passportForm, nationality: e.target.value })
                    }
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5d6270]">
                    Issuing Country
                  </label>
                  <input
                    type="text"
                    value={passportForm.issuingCountry}
                    onChange={(e) =>
                      setPassportForm({ ...passportForm, issuingCountry: e.target.value })
                    }
                    className="mt-1 w-full rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3.5 py-2.5 text-sm outline-none focus:border-[#0847BA] focus:bg-white"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  disabled={isScanning}
                  onClick={() => runVerification(true)}
                  className="btn-brand-blue inline-flex flex-1 items-center justify-center gap-2 rounded-[15px] px-5 py-3 text-sm font-medium disabled:opacity-60 cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4 text-[#FE9203]" />
                  <span>
                    {isScanning ? 'Scanning Biometric MRZ...' : 'Verify Passport & Choose Country →'}
                  </span>
                </button>
                <button
                  disabled={isScanning}
                  onClick={() => runVerification(false)}
                  className="rounded-[15px] border border-[#e7e8ec] bg-white px-4 py-3 text-xs font-medium text-[#0a0a0b] hover:bg-[#f6f7f9] cursor-pointer"
                >
                  Send to Admin Review
                </button>
              </div>
            </div>

            <div className="space-y-5 lg:col-span-5">
              <PassportPreviewCard
                fullName={passportForm.name}
                passportNumber={passportForm.passportNumber}
                nationality={passportForm.nationality}
                dob={passportForm.dob}
                expiry={passportForm.passportExpiry}
                status={activeCustomer.verificationStatus}
              />

              <div className="storsee-card rounded-[15px] p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wider text-[#5d6270]">
                    Verification Status
                  </span>
                  {activeCustomer.verificationStatus === 'pending' ? (
                    <span className="inline-flex items-center gap-1 rounded-[15px] bg-orange-100 px-2.5 py-1 text-xs font-medium text-orange-800">
                      <Clock className="h-3.5 w-3.5" /> Pending Admin Approval
                    </span>
                  ) : (
                    <span className="rounded-[15px] bg-[#f6f7f9] px-2.5 py-1 text-xs font-medium text-[#5d6270]">
                      Not Submitted
                    </span>
                  )}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#5d6270]">
                  Once verified, select your destination country and pay ₹{CUSTOMER_COUNTRY_PASS_INR} to view that country’s licensed agents for 24 hours.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Shared Country Search & Filter list (197 countries; active-agent countries sorted first)
  const regions = ['All', 'Europe', 'North America', 'South America', 'Oceania', 'Middle East', 'Asia', 'Africa'];
  const visaCategories = ['All', 'Tourist', 'Student', 'Work', 'Residency'];

  const getVisaAgentCount = (countryId) =>
    agents.filter(
      (a) =>
        (a.agentType || 'visa') === 'visa' &&
        a.verificationStatus === 'verified' &&
        a.subscriptionStatus === 'active' &&
        (a.countries || []).includes(countryId)
    ).length;

  const activeAgentCountryTotal = countries.filter((c) => getVisaAgentCount(c.id) > 0).length;

  const filteredCountries = countries
    .filter((c) => {
      const count = getVisaAgentCount(c.id);
      const matchAvail = availabilityFilter === 'all' || count > 0;
      const matchRegion = regionFilter === 'All' || c.region === regionFilter;
      const matchCategory =
        visaTypeFilter === 'All' || (c.visaCategories || []).some((v) => v.includes(visaTypeFilter));
      const q = searchQuery.trim().toLowerCase();
      const matchQ =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q) ||
        (c.visaCategories || []).some((v) => v.toLowerCase().includes(q));
      return matchAvail && matchRegion && matchCategory && matchQ;
    })
    .sort((a, b) => {
      const ca = getVisaAgentCount(a.id) > 0 ? 1 : 0;
      const cb = getVisaAgentCount(b.id) > 0 ? 1 : 0;
      if (cb !== ca) return cb - ca;
      return a.name.localeCompare(b.name);
    });

  // --- 2B. DEDICATED "SELECT YOUR TARGET COUNTRY" VISUAL PAGE (right after verification) ---
  if (!activeCustomer.selectedCountryId || showCountryPicker) {
    const visiblePickerCountries = filteredCountries.slice(0, countryLimit);
    return (
      <div className="min-h-screen bg-[#f6f8fc] pb-16">
        {/* Clean Minimal Top Bar */}
        <div className="sticky top-0 z-20 border-b border-[#e7e8ec] bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-[15px] py-3.5 md:px-[30px]">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] bg-[#0847BA] text-xs font-medium text-white">
                <Globe2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[#0a0a0b]">
                  Welcome, {activeCustomer.name}
                </p>
                <p className="truncate text-[11px] text-[#5d6270]">
                  {activeCustomer.email} • {activeCustomer.phone}
                </p>
              </div>
            </div>

            {/* Progress Stepper Pills */}
            <div className="hidden items-center gap-2 text-[11px] font-medium lg:flex">
              <span className="inline-flex items-center gap-1 rounded-[15px] bg-emerald-50 px-3 py-1 text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" /> 1. Verified
              </span>
              <span className="text-[#5d6270]">→</span>
              <span className="inline-flex items-center gap-1 rounded-[15px] bg-[#0847BA] px-3 py-1 text-white shadow-xs">
                <MapPin className="h-3.5 w-3.5 text-[#FE9203]" /> 2. Select Target Country ({countries.length} Listed)
              </span>
              <span className="text-[#5d6270]">→</span>
              <span className="rounded-[15px] bg-[#f4f6fa] px-3 py-1 text-[#5d6270] ring-1 ring-[#e7e8ec]">
                3. Pay ₹{CUSTOMER_COUNTRY_PASS_INR} (Visa Agents Only)
              </span>
            </div>

            <div className="flex items-center gap-2">
              {activeCustomer.selectedCountryId && (
                <button
                  type="button"
                  onClick={() => setShowCountryPicker(false)}
                  className="rounded-[15px] border border-[#e7e8ec] bg-white px-3.5 py-2 text-xs font-medium text-[#0847BA] transition hover:bg-[#eaf1ff] cursor-pointer"
                >
                  ← Back to Desk
                </button>
              )}
              <button
                type="button"
                onClick={logoutCustomer}
                className="inline-flex items-center gap-1.5 rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2 text-xs font-medium text-[#5d6270] transition hover:bg-[#f6f7f9] hover:text-[#0a0a0b] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>

        {/* Country Selection Showcase */}
        <div className="mx-auto w-full max-w-[1440px] px-[15px] pt-6 sm:pt-8 md:px-[30px]">
          {/* Header Card */}
          <div className="bg-royal-navy relative overflow-hidden rounded-[15px] p-5 text-white shadow-lg sm:p-8">
            <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-[15px] border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium text-[#FE9203] backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5" /> {countries.length} Global Countries • {activeAgentCountryTotal} Open with Active Agents
                </span>
                <h1 className="font-display mt-3 text-2xl font-medium tracking-tight text-white sm:text-4xl">
                  Select Your Target Country
                </h1>
                <p className="mt-2 max-w-2xl text-xs leading-relaxed text-blue-100/90 sm:text-sm">
                  All {countries.length} countries are listed below. Countries with verified Visa Agents are <strong>open for selection &amp; ₹{CUSTOMER_COUNTRY_PASS_INR} 24h unlock</strong>. Countries without active agents remain locked until an advisor joins. <em>(Student Loan, Passport &amp; Flight agents are FREE on the Home Page!)</em>
                </p>
              </div>

              {/* Mobile / Compact Search Input */}
              <div className="flex w-full items-center gap-2 rounded-[15px] border border-white/20 bg-white px-3.5 py-2.5 lg:w-80 lg:shrink-0">
                <Search className="h-4 w-4 shrink-0 text-[#5d6270]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCountryLimit(40);
                  }}
                  placeholder="Search among 195 countries..."
                  className="w-full bg-transparent text-xs text-[#0a0a0b] outline-none sm:text-sm"
                />
              </div>
            </div>
          </div>

          {/* Availability + Region Filter Chips */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAvailabilityFilter('all')}
                className={`rounded-[15px] px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                  availabilityFilter === 'all'
                    ? 'bg-[#0a0a0b] text-white shadow-sm'
                    : 'border border-[#e7e8ec] bg-white text-[#5d6270] hover:text-[#0a0a0b]'
                }`}
              >
                All {countries.length} Countries
              </button>
              <button
                type="button"
                onClick={() => setAvailabilityFilter('available')}
                className={`inline-flex items-center gap-1.5 rounded-[15px] px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                  availabilityFilter === 'available'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                <Unlock className="h-3.5 w-3.5" /> Available With Agents ({activeAgentCountryTotal})
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {regions.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRegionFilter(r)}
                  className={`rounded-[15px] px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    regionFilter === r
                      ? 'bg-[#0847BA] text-white shadow-sm'
                      : 'border border-[#e7e8ec] bg-white text-[#5d6270] hover:bg-[#f6f7f9] hover:text-[#0a0a0b]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Every Country Shown with Photo Card (Active vs Locked) */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visiblePickerCountries.map((country) => {
              const verifiedAgentCount = getVisaAgentCount(country.id);
              const isOpenForSelection = verifiedAgentCount > 0;
              const cPass = getCountryPassStatus(activeCustomer, country.id, nowMs);
              const isCurrent = activeCustomer.selectedCountryId === country.id;

              return (
                <div
                  key={country.id}
                  onClick={() => {
                    if (!isOpenForSelection) {
                      showToast(`${country.name} is currently locked — no verified Visa Agents cover this country yet.`, 'info');
                      return;
                    }
                    selectCustomerCountry(country.id);
                    setShowCountryPicker(false);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (!isOpenForSelection) return;
                      selectCustomerCountry(country.id);
                      setShowCountryPicker(false);
                    }
                  }}
                  className={`storsee-card group flex flex-col overflow-hidden rounded-[15px] text-left transition duration-300 ${
                    isOpenForSelection
                      ? 'cursor-pointer hover:-translate-y-1 hover:border-[#0847BA]/50 hover:shadow-xl'
                      : 'cursor-not-allowed opacity-75 grayscale-[30%]'
                  } ${isCurrent ? 'ring-2 ring-[#0847BA]' : ''}`}
                >
                  {/* Prominent Destination Photo */}
                  <div className="relative h-48 w-full overflow-hidden sm:h-52">
                    <img
                      src={country.image}
                      alt={country.name}
                      loading="lazy"
                      className={`h-full w-full object-cover transition duration-500 ${
                        isOpenForSelection ? 'group-hover:scale-105' : ''
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#040c24]/90 via-[#040c24]/30 to-transparent" />

                    {/* Top Badges */}
                    <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-[15px] bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#0a0a0b] shadow-xs backdrop-blur-md">
                        <CountryFlag country={country} size="xs" />
                        <span>{country.region}</span>
                      </span>
                      {!isOpenForSelection ? (
                        <span className="inline-flex items-center gap-1 rounded-[15px] bg-slate-900/85 px-2.5 py-1 text-[10px] font-medium text-amber-300 backdrop-blur-md">
                          <Lock className="h-3 w-3" /> Locked • No Agents
                        </span>
                      ) : cPass.active ? (
                        <span className="inline-flex items-center gap-1 rounded-[15px] bg-emerald-600 px-2.5 py-1 text-[10px] font-medium text-white shadow-xs">
                          <Unlock className="h-3 w-3" /> Active 24h
                        </span>
                      ) : (
                        <span className="rounded-[15px] bg-black/55 px-2.5 py-1 text-[10px] font-medium text-emerald-300 backdrop-blur-md">
                          {country.approvalRate} Approval
                        </span>
                      )}
                    </div>

                    {/* Country Name & City over Photo */}
                    <div className="absolute inset-x-3.5 bottom-3">
                      <h2 className="font-display text-xl font-medium text-white">
                        {country.name}
                      </h2>
                      <p className="text-[11px] text-blue-100/90">
                        Top Hub: {country.city}
                      </p>
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="line-clamp-2 text-xs leading-relaxed text-[#5d6270]">
                        {country.tagline}
                      </p>

                      {/* Visa Categories */}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(country.visaCategories || []).slice(0, 3).map((track) => (
                          <span
                            key={track}
                            className="rounded-[15px] bg-[#eaf1ff] px-2.5 py-0.5 text-[10px] font-medium text-[#0847BA]"
                          >
                            {track}
                          </span>
                        ))}
                      </div>

                      {/* Agent Count & Timeline */}
                      <div className="mt-3.5 flex items-center justify-between gap-2 rounded-[15px] bg-[#f8f9fc] px-3 py-2 text-[11px] text-[#5d6270]">
                        <span className="inline-flex items-center gap-1 font-medium text-[#0a0a0b]">
                          <Users className="h-3.5 w-3.5 text-[#0847BA]" />
                          {verifiedAgentCount} Verified {verifiedAgentCount === 1 ? 'Agent' : 'Agents'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-[#FE9203]" />
                          {country.avgProcessing}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4">
                      {!isOpenForSelection ? (
                        <button
                          type="button"
                          disabled
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-[15px] border border-[#e7e8ec] bg-[#f6f7f9] py-2.5 text-xs font-medium text-[#5d6270] cursor-not-allowed"
                        >
                          <Lock className="h-3.5 w-3.5" />
                          <span>Locked — Waiting for Agents</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            selectCustomerCountry(country.id);
                            setShowCountryPicker(false);
                          }}
                          className={`inline-flex w-full items-center justify-center gap-2 rounded-[15px] py-2.5 text-xs font-medium transition cursor-pointer ${
                            cPass.active
                              ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                              : 'btn-brand-blue'
                          }`}
                        >
                          <span>
                            {cPass.active
                              ? `Open ${country.name} Agents`
                              : `Select ${country.name} (₹${CUSTOMER_COUNTRY_PASS_INR})`}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredCountries.length > visiblePickerCountries.length && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setCountryLimit((n) => n + 48)}
                className="btn-brand-blue rounded-[15px] px-6 py-2.5 text-xs font-medium cursor-pointer"
              >
                Load More Countries ({filteredCountries.length - visiblePickerCountries.length} remaining of {countries.length})
              </button>
            </div>
          )}

          {filteredCountries.length === 0 && (
            <div className="storsee-card mt-6 rounded-[15px] p-10 text-center">
              <p className="text-sm text-[#5d6270]">
                No countries matched "{searchQuery}". Clear filters to browse all {countries.length} countries.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setRegionFilter('All');
                  setVisaTypeFilter('All');
                  setAvailabilityFilter('all');
                }}
                className="btn-brand-blue mt-4 rounded-[15px] px-4 py-2 text-xs font-medium cursor-pointer"
              >
                Show All {countries.length} Countries
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- 3. CUSTOMER WORKSPACE (COUNTRY SELECT -> ₹499 24H PAYWALL -> SELECTED COUNTRY VISA AGENTS ONLY) ---
  const selectedCountry =
    countries.find((c) => c.id === activeCustomer.selectedCountryId) ||
    countries.find((c) => getVisaAgentCount(c.id) > 0) ||
    countries[0];
  const selectedPassStatus = getCountryPassStatus(activeCustomer, selectedCountry.id, nowMs);

  // Strictly match ONLY active verified VISA agents covering the selected country!
  const selectedCountryAgents = agents.filter(
    (a) =>
      (a.agentType || 'visa') === 'visa' &&
      a.verificationStatus === 'verified' &&
      a.subscriptionStatus === 'active' &&
      (a.countries || []).includes(selectedCountry.id)
  );

  const savedIds = activeCustomer.savedDestinations || [];
  const savedCountries = countries.filter((c) => savedIds.includes(c.id));
  const customerLeads = leads.filter((l) => l.customerId === activeCustomer.id);
  const unlockedList = countries.filter((c) =>
    getCountryPassStatus(activeCustomer, c.id, nowMs).active
  );

  const readyCount = DEFAULT_READINESS_ITEMS.filter((i) => checkedDocs[i.id]).length;
  const readinessPct = Math.round((readyCount / DEFAULT_READINESS_ITEMS.length) * 100);

  const initials = activeCustomer.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const navTabs = [
    { id: 'overview', label: `My Country & Agents`, icon: Compass },
    {
      id: 'applications',
      label: `Readiness & Leads (${customerLeads.length})`,
      icon: FolderKanban,
    },
    { id: 'saved', label: `Saved (${savedCountries.length})`, icon: Bookmark },
    { id: 'profile', label: 'Account & Passport', icon: User },
  ];

  return (
    <div className="min-h-[calc(100vh-110px)] bg-[#f6f8fc] pb-24 md:pb-16">
      {/* Storsee Traveler Workspace Header */}
      <div className="border-b border-[#e7e8ec] bg-white/95 backdrop-blur-md">
        <div className="mx-auto w-full max-w-[1440px] px-[15px] py-4 md:px-[30px]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Identity Block */}
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] bg-[#0847BA] text-sm font-medium text-white shadow-sm">
                {initials}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-base font-medium text-[#0a0a0b] sm:text-lg">
                    {activeCustomer.name}
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-[15px] bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200">
                    <BadgeCheck className="h-3.5 w-3.5" /> Verified Traveler
                  </span>
                </div>
                <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#5d6270]">
                  <span>Selected Country:</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#0847BA]">
                    <CountryFlag country={selectedCountry} size="xs" />
                    <span>{selectedCountry.name}</span>
                  </span>
                  <span>• {activeCustomer.phone}</span>
                </p>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              <Link
                to="/"
                className="rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2 text-xs font-medium text-[#5d6270] hover:text-[#0a0a0b]"
              >
                Home
              </Link>
              <Link
                to="/assistant"
                className="inline-flex items-center gap-1.5 rounded-[15px] border border-[#0847BA]/20 bg-[#eaf1ff] px-3.5 py-2 text-xs font-medium text-[#0847BA] transition hover:bg-blue-100"
              >
                <Bot className="h-3.5 w-3.5" />
                <span>AI Visa Assistant</span>
              </Link>
              <button
                onClick={logoutCustomer}
                className="inline-flex items-center gap-1.5 rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2 text-xs font-medium text-[#5d6270] transition hover:bg-[#f6f7f9] hover:text-[#0a0a0b] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>

          {/* Horizontal Tab Strip */}
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = dashTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setDashTab(tab.id);
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-[15px] px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                    isActive
                      ? 'bg-[#0847BA] text-white shadow-sm'
                      : 'border border-[#e7e8ec] bg-[#f9fafc] text-[#5d6270] hover:bg-white hover:text-[#0a0a0b]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* TAB 1: SELECTED COUNTRY -> PAY ₹499 -> SEE ONLY THAT COUNTRY'S AGENTS (24H) */}
      {dashTab === 'overview' && (
        <div className="mx-auto w-full max-w-[1440px] px-[15px] pt-6 md:px-[30px] md:pt-8">
          {/* STEP 1 + 2: SELECTED COUNTRY & 24-HOUR PASS DESK */}
          <div className="storsee-card overflow-hidden rounded-[15px]">
            {/* Royal Navy Country Header Strip */}
            <div className="bg-royal-navy relative p-5 text-white sm:p-7">
              <img
                src={selectedCountry.image}
                alt={selectedCountry.name}
                className="absolute inset-0 h-full w-full object-cover opacity-20"
              />
              <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-[15px] border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium text-[#FE9203] backdrop-blur-md">
                    {selectedPassStatus.active ? (
                      <>
                        <Unlock className="h-3.5 w-3.5" /> 24-Hour Country Access Active
                      </>
                    ) : selectedPassStatus.expired ? (
                      <>
                        <Clock className="h-3.5 w-3.5" /> 24-Hour Pass Expired • Renewal Needed
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5" /> Locked • Pay ₹{CUSTOMER_COUNTRY_PASS_INR} to Unlock {selectedCountry.name}
                      </>
                    )}
                  </span>
                  <h2 className="font-display mt-3 flex flex-wrap items-center gap-2.5 text-2xl font-medium sm:text-3xl">
                    <CountryFlag country={selectedCountry} size="lg" />
                    <span>{selectedCountry.name} — Verified Agents Desk</span>
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-blue-100/90 sm:text-sm">
                    Only verified ₹5,000/mo advisors licensed for <strong>{selectedCountry.name}</strong> appear here for 24 hours after payment. Advisors for other countries stay hidden.
                  </p>
                </div>

                {/* Switch Selected Country Dropdown + Visual Gallery Button */}
                <div className="w-full max-w-xs shrink-0 rounded-[15px] border border-white/20 bg-white/10 p-3 backdrop-blur-md">
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-blue-100">
                    Selected Target Country
                  </label>
                  <select
                    value={selectedCountry.id}
                    onChange={(e) => selectCustomerCountry(e.target.value)}
                    className="mt-1.5 w-full rounded-[15px] border border-white/25 bg-white px-3 py-2 text-xs font-medium text-[#0a0a0b] outline-none"
                  >
                    {countries.map((c) => {
                      const st = getCountryPassStatus(activeCustomer, c.id, nowMs);
                      const hasAg = getVisaAgentCount(c.id) > 0;
                      return (
                        <option key={c.id} value={c.id} disabled={!hasAg}>
                          {c.name} — {!hasAg ? 'Locked (No Agents Yet)' : st.active ? 'Unlocked (24h)' : st.expired ? 'Expired (Renew)' : `Available (₹${CUSTOMER_COUNTRY_PASS_INR})`}
                        </option>
                      );
                    })}
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowCountryPicker(true)}
                    className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-[15px] bg-white/15 py-1.5 text-[11px] font-medium text-white transition hover:bg-white/25 cursor-pointer"
                  >
                    <Globe2 className="h-3.5 w-3.5 text-[#FE9203]" />
                    <span>Select Target Country with Photos →</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Strict Access Body */}
            <div className="p-5 sm:p-7">
              {selectedPassStatus.active ? (
                <div>
                  {/* Active 24h Timer + Controls Bar */}
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[15px] border border-emerald-200 bg-emerald-50/70 px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-[15px] bg-emerald-600 px-3 py-1 text-xs font-medium text-white">
                        <Timer className="h-3.5 w-3.5" />
                        <span>{formatCountdown(selectedPassStatus.remainingMs)} remaining</span>
                      </span>
                      <span className="text-xs text-emerald-950">
                        Paid ₹{selectedPassStatus.pass?.amountPaid || CUSTOMER_COUNTRY_PASS_INR} ({selectedPassStatus.pass?.paymentRef}) • Showing ONLY {selectedCountry.name} Agents
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/customer/country/${selectedCountry.id}`}
                        className="rounded-[15px] bg-[#0847BA] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#06358E]"
                      >
                        Packages & Checklists →
                      </Link>
                    </div>
                  </div>

                  {/* Verified Agents STRICTLY for selectedCountry.id */}
                  <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {selectedCountryAgents.map((ag) => (
                      <div
                        key={ag.id}
                        className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-5 transition hover:border-[#0847BA]/40 hover:bg-white"
                      >
                        <div className="flex items-start gap-3.5">
                          <img
                            src={ag.avatar}
                            alt={ag.name}
                            className="h-14 w-14 shrink-0 rounded-[15px] object-cover ring-2 ring-[#0847BA]/20"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <h3 className="truncate font-display text-base font-medium text-[#0a0a0b]">
                                {ag.name}
                              </h3>
                              <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                            </div>
                            <p className="truncate text-xs text-[#5d6270]">{ag.agency}</p>
                            <div className="mt-1 flex items-center gap-1 text-xs text-[#FE9203]">
                              <Star className="h-3.5 w-3.5 fill-[#FE9203] text-[#FE9203]" />
                              <span>{ag.rating}</span>
                              <span className="text-[#5d6270]">({ag.clientsHelped}+ cases)</span>
                            </div>
                          </div>
                        </div>

                        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#5d6270]">
                          {ag.bio}
                        </p>

                        <div className="mt-3 space-y-1.5 rounded-[15px] bg-white p-3 text-[11px] text-[#5d6270] ring-1 ring-[#e7e8ec]">
                          <div className="flex items-center justify-between">
                            <span>Country Covered:</span>
                            <span className="font-medium text-[#0847BA]">{selectedCountry.name}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>License ID:</span>
                            <span className="font-mono text-[#0a0a0b]">{ag.licenseNumber}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Partner Plan:</span>
                            <span className="text-emerald-700">Active (₹5,000/mo Verified)</span>
                          </div>
                          <div className="flex items-center gap-1.5 pt-0.5">
                            <Languages className="h-3.5 w-3.5 text-[#0847BA]" />
                            <span>{ag.languages.join(', ')}</span>
                          </div>
                        </div>

                        <button
                          onClick={() =>
                            initiateWhatsAppConnection({
                              customer: activeCustomer,
                              agent: ag,
                              country: selectedCountry,
                              packageInfo: selectedCountry.packages[0],
                              initiator: 'customer',
                            })
                          }
                          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-[15px] bg-[#25D366] py-2.5 text-xs font-medium text-slate-950 shadow-sm transition hover:bg-[#20bd5a] cursor-pointer"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>Connect on WhatsApp ({ag.whatsappDisplay})</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* LOCKED OR EXPIRED STATE: NO AGENTS SHOWN UNTIL ₹499 IS PAID FOR THIS COUNTRY */
                <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
                  <div className="space-y-3 lg:col-span-7">
                    <div
                      className={`inline-flex items-center gap-1.5 rounded-[15px] px-3 py-1 text-xs font-medium ${
                        selectedPassStatus.expired
                          ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                          : 'bg-orange-50 text-[#FE9203] ring-1 ring-[#FE9203]/30'
                      }`}
                    >
                      {selectedPassStatus.expired ? (
                        <>
                          <Clock className="h-3.5 w-3.5" /> Your 24-Hour Access Has Expired
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5" /> Specialist Directory Locked for {selectedCountry.name}
                        </>
                      )}
                    </div>

                    <h3 className="font-display text-2xl font-medium text-[#0a0a0b]">
                      {selectedPassStatus.expired
                        ? `Renew your ${selectedCountry.name} plan (₹${CUSTOMER_COUNTRY_PASS_INR}) to view agents again`
                        : `Pay ₹${CUSTOMER_COUNTRY_PASS_INR} to view verified ${selectedCountry.name} agents for 24 hours`}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#5d6270] sm:text-sm">
                      We have <strong className="text-[#0a0a0b]">{selectedCountryAgents.length} active ₹5,000/mo licensed advisor(s)</strong> verified specifically for {selectedCountry.name}. To protect advisor quality and keep leads genuine, agent profiles and WhatsApp numbers are hidden until you unlock this 24-hour country pass.
                    </p>

                    {/* Masked Locked Preview */}
                    <div className="grid gap-3 pt-1 sm:grid-cols-2">
                      {(selectedCountryAgents.length ? selectedCountryAgents : [{ id: 'lock-1' }]).map(
                        (ag, idx) => (
                          <div
                            key={ag.id}
                            className="flex items-center justify-between gap-3 rounded-[15px] border border-dashed border-[#e7e8ec] bg-[#f9fafc] p-3.5"
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-[15px] bg-[#eaf1ff] text-[#0847BA]">
                                <Lock className="h-4 w-4" />
                              </div>
                              <div>
                                <p className="text-xs font-medium text-[#0a0a0b]">
                                  Verified {selectedCountry.name} Advisor #{idx + 1}
                                </p>
                                <p className="text-[11px] text-[#5d6270]">
                                  Hidden • Unlock pass to view WhatsApp
                                </p>
                              </div>
                            </div>
                            <span className="rounded-[15px] bg-white px-2 py-0.5 text-[10px] font-medium text-[#5d6270] ring-1 ring-[#e7e8ec]">
                              Locked
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  {/* Checkout / Renewal Card */}
                  <div className="rounded-[15px] border border-[#0847BA]/25 bg-[#eaf1ff]/50 p-5 sm:p-6 lg:col-span-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#0847BA]">
                        {selectedPassStatus.expired ? 'Plan Renewal Checkout' : '24-Hour Pass Checkout'}
                      </span>
                      <span className="rounded-[15px] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#FE9203] ring-1 ring-[#FE9203]/25">
                        24 Hours Validity
                      </span>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="font-display text-4xl font-medium text-[#0a0a0b]">
                        ₹{CUSTOMER_COUNTRY_PASS_INR}
                      </span>
                      <span className="text-xs text-[#5d6270]">
                        one-time for {selectedCountry.name} (24 hrs)
                      </span>
                    </div>
                    <ul className="mt-4 space-y-2 text-xs text-[#0a0a0b]">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span>Unlocks ONLY {selectedCountry.name} verified agents</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span>Direct WhatsApp connect & visa fee breakdown</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span>Expires automatically after 24 hours (renewable)</span>
                      </li>
                    </ul>

                    <button
                      onClick={() => purchaseCustomerCountryPass(selectedCountry.id)}
                      className="btn-brand-orange mt-5 inline-flex w-full items-center justify-center gap-2 rounded-[15px] py-3.5 text-sm font-medium cursor-pointer"
                    >
                      {selectedPassStatus.expired ? (
                        <RefreshCw className="h-4 w-4" />
                      ) : (
                        <CreditCard className="h-4 w-4" />
                      )}
                      <span>
                        {selectedPassStatus.expired
                          ? `Renew 24h Plan (Pay ₹${CUSTOMER_COUNTRY_PASS_INR}) →`
                          : `Pay ₹${CUSTOMER_COUNTRY_PASS_INR} & Unlock ${selectedCountry.name} Agents →`}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 4-Card Storsee KPI Strip */}
          <div className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <div className="storsee-card rounded-[15px] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#5d6270]">Active 24h Passes</span>
                <Unlock className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="font-display mt-2 text-lg font-medium text-[#0a0a0b]">
                {unlockedList.length} Country Unlocked
              </p>
              <p className="mt-0.5 text-[11px] text-[#5d6270]">
                Strictly scoped to paid country
              </p>
            </div>

            <button
              onClick={() => setDashTab('applications')}
              className="storsee-card rounded-[15px] p-4 text-left transition hover:border-[#0847BA]/40 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#5d6270]">Readiness Score</span>
                <FileCheck2 className="h-4 w-4 text-[#0847BA]" />
              </div>
              <p className="font-display mt-2 text-lg font-medium text-[#0847BA]">
                {readinessPct}% Ready
              </p>
              <p className="mt-0.5 text-[11px] text-[#5d6270]">
                {readyCount} of {DEFAULT_READINESS_ITEMS.length} documents checked
              </p>
            </button>

            <button
              onClick={() => setDashTab('saved')}
              className="storsee-card rounded-[15px] p-4 text-left transition hover:border-[#FE9203]/45 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#5d6270]">Saved Shortlist</span>
                <Bookmark className="h-4 w-4 text-[#FE9203]" />
              </div>
              <p className="font-display mt-2 text-lg font-medium text-[#0a0a0b]">
                {savedCountries.length} Countries
              </p>
              <p className="mt-0.5 text-[11px] text-[#5d6270]">Tap to compare side-by-side</p>
            </button>

            <button
              onClick={() => setDashTab('applications')}
              className="storsee-card rounded-[15px] p-4 text-left transition hover:border-[#0847BA]/40 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#5d6270]">Captured Leads / Chats</span>
                <MessageCircle className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="font-display mt-2 text-lg font-medium text-[#0a0a0b]">
                {customerLeads.length} Recorded
              </p>
              <p className="mt-0.5 text-[11px] text-[#5d6270]">
                Synced live with Admin CRM
              </p>
            </button>
          </div>

          {/* Search & Filter All 12 Countries */}
          <div className="mt-8 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-medium text-[#0a0a0b]">
                  Select or Unlock Another Country
                </h2>
                <p className="text-xs text-[#5d6270]">
                  Only countries with an active 24h ₹{CUSTOMER_COUNTRY_PASS_INR} pass reveal their verified agents.
                </p>
              </div>
              <div className="flex w-full max-w-xs items-center gap-2 rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2">
                <Search className="h-4 w-4 text-[#5d6270]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search country, city, track..."
                  className="w-full bg-transparent text-xs text-[#0a0a0b] outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {regions.map((r) => (
                  <button
                    key={r}
                    onClick={() => setRegionFilter(r)}
                    className={`rounded-[15px] px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                      regionFilter === r
                        ? 'bg-[#0847BA] text-white shadow-sm'
                        : 'border border-[#e7e8ec] bg-white text-[#5d6270] hover:bg-[#f6f7f9] hover:text-[#0a0a0b]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {visaCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setVisaTypeFilter(cat)}
                    className={`rounded-[15px] px-3 py-1 text-xs font-medium transition cursor-pointer ${
                      visaTypeFilter === cat
                        ? 'bg-[#FE9203] text-white shadow-sm'
                        : 'border border-[#e7e8ec] bg-white text-[#5d6270] hover:text-[#0a0a0b]'
                    }`}
                  >
                    {cat === 'All' ? 'All Tracks' : cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Country Grid (with Available vs Locked indicator across 195 countries) */}
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredCountries.slice(0, 16).map((country) => {
              const isSaved = savedIds.includes(country.id);
              const cPass = getCountryPassStatus(activeCustomer, country.id, nowMs);
              const isSelected = selectedCountry.id === country.id;
              const openAgentsCount = getVisaAgentCount(country.id);
              const isOpen = openAgentsCount > 0;

              return (
                <div
                  key={country.id}
                  className={`storsee-card group flex flex-col overflow-hidden rounded-[15px] transition duration-300 ${
                    isOpen ? 'hover:-translate-y-1 hover:shadow-xl' : 'opacity-75 grayscale-[25%]'
                  } ${isSelected ? 'ring-2 ring-[#0847BA]' : ''}`}
                >
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={country.image}
                      alt={country.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />

                    <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                      {!isOpen ? (
                        <span className="inline-flex items-center gap-1 rounded-[15px] bg-slate-900/85 px-2.5 py-1 text-[10px] font-medium text-amber-300 backdrop-blur-md">
                          <Lock className="h-3 w-3" /> Locked • No Active Agents
                        </span>
                      ) : cPass.active ? (
                        <span className="inline-flex items-center gap-1 rounded-[15px] bg-emerald-500/95 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md">
                          <Unlock className="h-3 w-3" /> {formatCountdown(cPass.remainingMs)}
                        </span>
                      ) : cPass.expired ? (
                        <span className="inline-flex items-center gap-1 rounded-[15px] bg-rose-600/95 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md">
                          <Clock className="h-3 w-3" /> Expired • Renew ₹{CUSTOMER_COUNTRY_PASS_INR}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-[15px] bg-black/55 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md">
                          <Lock className="h-3 w-3 text-[#FE9203]" /> ₹{CUSTOMER_COUNTRY_PASS_INR}/24h • {openAgentsCount} Agents
                        </span>
                      )}

                      <button
                        onClick={() => toggleSavedDestination(country.id)}
                        title={isSaved ? 'Remove from saved' : 'Save destination'}
                        className={`flex h-8 w-8 items-center justify-center rounded-[15px] backdrop-blur-md transition cursor-pointer ${
                          isSaved
                            ? 'bg-[#FE9203] text-white'
                            : 'bg-white/90 text-[#0a0a0b] hover:bg-white'
                        }`}
                      >
                        <Bookmark className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="absolute bottom-3 left-4 text-white">
                      <p className="flex items-center gap-1 text-[11px] text-slate-200">
                        <MapPin className="h-3 w-3 text-[#FE9203]" /> {country.city} •{' '}
                        {country.avgProcessing}
                      </p>
                      <h3 className="font-display flex items-center gap-2 text-lg font-medium">
                        <CountryFlag country={country} size="md" />
                        <span>{country.name}</span>
                      </h3>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="line-clamp-2 text-xs leading-relaxed text-[#5d6270]">
                        {country.tagline}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(country.visaCategories || []).map((cat) => (
                          <span
                            key={cat}
                            className="rounded-[15px] bg-[#f6f7f9] px-2.5 py-0.5 text-[11px] font-medium text-[#0a0a0b]"
                          >
                            {cat}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-[#e7e8ec] pt-3">
                      {!isOpen ? (
                        <button
                          disabled
                          className="flex-1 rounded-[15px] border border-[#e7e8ec] bg-[#f6f7f9] py-2 text-xs font-medium text-[#5d6270] cursor-not-allowed"
                        >
                          Locked (No Agents Yet)
                        </button>
                      ) : cPass.active ? (
                        <button
                          onClick={() => {
                            selectCustomerCountry(country.id);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="btn-brand-blue flex-1 rounded-[15px] py-2 text-xs font-medium cursor-pointer"
                        >
                          View Agents (Unlocked)
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            selectCustomerCountry(country.id);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="btn-brand-orange flex-1 rounded-[15px] py-2 text-xs font-medium cursor-pointer"
                        >
                          {cPass.expired ? `Renew ₹${CUSTOMER_COUNTRY_PASS_INR}` : `Select & Pay ₹${CUSTOMER_COUNTRY_PASS_INR}`}
                        </button>
                      )}
                      <button
                        onClick={() => navigate(`/customer/country/${country.id}`)}
                        className="rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-2 text-xs font-medium text-[#0a0a0b] hover:bg-[#f6f7f9] cursor-pointer"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {filteredCountries.length > 16 && (
            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => setShowCountryPicker(true)}
                className="btn-brand-blue rounded-[15px] px-5 py-2.5 text-xs font-medium cursor-pointer"
              >
                Browse All {countries.length} Countries in Gallery →
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: APPLICATIONS, READINESS & CAPTURED LEADS */}
      {dashTab === 'applications' && (
        <div className="mx-auto w-full max-w-[1440px] px-[15px] pt-6 md:px-[30px] md:pt-8">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Interactive Document Readiness Tracker */}
            <div className="storsee-card rounded-[15px] p-5 sm:p-6 lg:col-span-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-[15px] bg-[#eaf1ff] px-2.5 py-0.5 text-[11px] font-medium text-[#0847BA]">
                    <FileCheck2 className="h-3.5 w-3.5" /> Application Readiness
                  </span>
                  <h2 className="font-display mt-2 text-xl font-medium text-[#0a0a0b]">
                    Visa Document Checklist
                  </h2>
                </div>
                <div className="text-right">
                  <p className="font-display text-2xl font-medium text-[#0847BA]">
                    {readinessPct}%
                  </p>
                  <p className="text-[11px] text-[#5d6270]">Complete</p>
                </div>
              </div>

              <div className="mt-4 h-2.5 w-full overflow-hidden rounded-[15px] bg-[#f1f3f7]">
                <div
                  className="h-full rounded-[15px] bg-[#0847BA] transition-all duration-300"
                  style={{ width: `${readinessPct}%` }}
                />
              </div>

              <div className="mt-5 space-y-2.5">
                {DEFAULT_READINESS_ITEMS.map((item) => {
                  const done = !!checkedDocs[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleReadinessItem(item.id)}
                      className={`flex w-full items-start gap-3 rounded-[15px] border p-3.5 text-left transition cursor-pointer ${
                        done
                          ? 'border-emerald-200 bg-emerald-50/50'
                          : 'border-[#e7e8ec] bg-[#f9fafc] hover:border-[#0847BA]/30'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[15px] border transition ${
                          done
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 bg-white text-transparent'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <p
                          className={`text-xs font-medium ${
                            done ? 'text-emerald-950' : 'text-[#0a0a0b]'
                          }`}
                        >
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#5d6270]">{item.hint}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Active Leads + 24h Pass Ledger */}
            <div className="space-y-6 lg:col-span-7">
              <div className="storsee-card rounded-[15px] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-medium text-[#0a0a0b]">
                      My Country Passes & Advisor Chats
                    </h2>
                    <p className="text-xs text-[#5d6270]">
                      Every registration, ₹{CUSTOMER_COUNTRY_PASS_INR} pass payment, and WhatsApp connection is tracked here.
                    </p>
                  </div>
                  <button
                    onClick={() => setDashTab('overview')}
                    className="rounded-[15px] bg-[#eaf1ff] px-3 py-1.5 text-xs font-medium text-[#0847BA] hover:bg-blue-100 cursor-pointer"
                  >
                    + Unlock Another Country
                  </button>
                </div>

                {customerLeads.length === 0 ? (
                  <div className="mt-5 rounded-[15px] border border-dashed border-[#e7e8ec] bg-[#f9fafc] p-6 text-center">
                    <MessageCircle className="mx-auto h-7 w-7 text-[#0847BA]" />
                    <p className="mt-2 text-sm font-medium text-[#0a0a0b]">
                      No inquiries recorded yet
                    </p>
                    <p className="mt-1 text-xs text-[#5d6270]">
                      Select your target country and activate a 24h ₹{CUSTOMER_COUNTRY_PASS_INR} pass to start.
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    {customerLeads.map((lead) => {
                      const matchedCountry = countries.find((c) => c.id === lead.countryId);
                      const cPass = matchedCountry
                        ? getCountryPassStatus(activeCustomer, matchedCountry.id, nowMs)
                        : { active: false };
                      return (
                        <div
                          key={lead.id}
                          className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-4 transition hover:bg-white"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0a0a0b]">
                                  <CountryFlag country={matchedCountry} size="xs" />
                                  <span>
                                    {lead.countryName} — {lead.packageTitle}
                                  </span>
                                </span>
                                <span className="rounded-[15px] bg-emerald-100 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                                  {lead.status}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-[#5d6270]">
                                Advisor: <span className="text-[#0a0a0b]">{lead.agentName}</span> •{' '}
                                {lead.createdAt}
                              </p>
                            </div>
                            {matchedCountry && (
                              <button
                                onClick={() => {
                                  selectCustomerCountry(matchedCountry.id);
                                  setDashTab('overview');
                                }}
                                className="rounded-[15px] border border-[#e7e8ec] bg-white px-3 py-1.5 text-xs font-medium text-[#0847BA] hover:bg-[#eaf1ff] cursor-pointer"
                              >
                                {cPass.active ? 'Open Active Desk' : `Renew ₹${CUSTOMER_COUNTRY_PASS_INR}`}
                              </button>
                            )}
                          </div>
                          {lead.messagePreview && (
                            <p className="mt-2.5 rounded-[15px] bg-white px-3 py-2 text-[11px] leading-relaxed text-[#5d6270] ring-1 ring-[#e7e8ec]">
                              “{lead.messagePreview}”
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SAVED DESTINATIONS COMPARISON */}
      {dashTab === 'saved' && (
        <div className="mx-auto w-full max-w-[1440px] px-[15px] pt-6 md:px-[30px] md:pt-8">
          <div className="storsee-card rounded-[15px] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-medium text-[#0a0a0b]">
                  Saved Destination Shortlist
                </h2>
                <p className="mt-1 text-xs text-[#5d6270]">
                  Compare timelines and unlock only the country you need.
                </p>
              </div>
              <button
                onClick={() => setDashTab('overview')}
                className="btn-brand-blue rounded-[15px] px-4 py-2 text-xs font-medium cursor-pointer"
              >
                Back to My Country Desk
              </button>
            </div>

            {savedCountries.length === 0 ? (
              <div className="mt-6 rounded-[15px] border border-dashed border-[#e7e8ec] bg-[#f9fafc] p-10 text-center">
                <Bookmark className="mx-auto h-8 w-8 text-[#FE9203]" />
                <p className="font-display mt-2 text-lg font-medium text-[#0a0a0b]">
                  Your shortlist is empty
                </p>
              </div>
            ) : (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {savedCountries.map((country) => {
                  const cPass = getCountryPassStatus(activeCustomer, country.id, nowMs);
                  return (
                    <div
                      key={country.id}
                      className="flex flex-col overflow-hidden rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc]"
                    >
                      <div className="relative h-36">
                        <img
                          src={country.image}
                          alt={country.name}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
                        <button
                          onClick={() => toggleSavedDestination(country.id)}
                          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-[15px] bg-[#FE9203] text-white cursor-pointer"
                        >
                          <Bookmark className="h-4 w-4" />
                        </button>
                        <div className="absolute bottom-3 left-4 text-white">
                          <h3 className="font-display flex items-center gap-2 text-lg font-medium">
                            <CountryFlag country={country} size="md" />
                            <span>{country.name}</span>
                          </h3>
                          <p className="text-[11px] text-slate-200">{country.city}</p>
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="rounded-[15px] bg-white p-2.5 ring-1 ring-[#e7e8ec]">
                            <span className="text-[10px] text-[#5d6270]">Pass Status</span>
                            <p className="font-medium text-[#0847BA]">
                              {cPass.active ? 'Unlocked 24h' : cPass.expired ? 'Expired' : `₹${CUSTOMER_COUNTRY_PASS_INR}`}
                            </p>
                          </div>
                          <div className="rounded-[15px] bg-white p-2.5 ring-1 ring-[#e7e8ec]">
                            <span className="text-[10px] text-[#5d6270]">Timeline</span>
                            <p className="font-medium text-[#0a0a0b]">{country.avgProcessing}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            selectCustomerCountry(country.id);
                            setDashTab('overview');
                          }}
                          className="btn-brand-blue mt-4 w-full rounded-[15px] py-2 text-xs font-medium cursor-pointer"
                        >
                          {cPass.active ? 'View Agents' : `Select & Unlock ₹${CUSTOMER_COUNTRY_PASS_INR}`}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: ACCOUNT & PASSPORT VERIFICATION */}
      {dashTab === 'profile' && (
        <div className="mx-auto w-full max-w-[1440px] px-[15px] pt-6 md:px-[30px] md:pt-8">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="storsee-card rounded-[15px] p-5 sm:p-6">
                <h2 className="font-display text-xl font-medium text-[#0a0a0b]">
                  Account &amp; Database Verification Status
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-3.5">
                    <p className="text-[11px] text-[#5d6270]">Full Name</p>
                    <p className="mt-0.5 text-sm font-medium text-[#0a0a0b]">{activeCustomer.name}</p>
                  </div>
                  <div className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-3.5">
                    <p className="text-[11px] text-[#5d6270]">WhatsApp Number</p>
                    <p className="mt-0.5 text-sm font-medium text-[#0a0a0b]">{activeCustomer.phone}</p>
                  </div>
                  <div className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-3.5">
                    <p className="text-[11px] text-[#5d6270]">Email Address</p>
                    <p className="mt-0.5 text-sm font-medium text-[#0a0a0b]">{activeCustomer.email}</p>
                  </div>
                  <div className="rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] p-3.5">
                    <p className="text-[11px] text-[#5d6270]">Target Country</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-[#0847BA]">
                      <CountryFlag country={selectedCountry} size="xs" />
                      <span>{selectedCountry.name}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-5 lg:col-span-5">
              <PassportPreviewCard
                fullName={activeCustomer.name}
                passportNumber={activeCustomer.passportNumber}
                nationality={activeCustomer.nationality}
                dob={activeCustomer.dob}
                expiry={activeCustomer.passportExpiry}
                status={activeCustomer.verificationStatus}
              />

              <div className="storsee-card rounded-[15px] p-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-[#0a0a0b]">Verified Bio Document</p>
                    <p className="mt-0.5 text-[11px] text-[#5d6270]">
                      {activeCustomer.uploadedFile || 'Not uploaded yet'}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(activeCustomer.passportNumber);
                      showToast('Passport number copied!');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-[15px] border border-[#e7e8ec] bg-[#f9fafc] px-3 py-1.5 text-xs font-medium text-[#0a0a0b] hover:bg-[#eaf1ff] hover:text-[#0847BA] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy Passport No.
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
