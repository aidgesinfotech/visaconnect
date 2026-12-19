import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import ChatShell from '../components/chat/ChatShell';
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
import { formatPassDays } from '../../shared/passDuration';
import AgentCard from '../components/AgentCard';
import PassportPreviewCard from '../components/PassportPreviewCard';
import CountryFlag from '../components/CountryFlag';
import PortalWorkspace from '../components/PortalWorkspace';
import PanelLoader from '../components/PanelLoader';
import PortalSplitAuth from '../components/PortalSplitAuth';
import PhoneInput from '../components/PhoneInput';
import { isValidPhone } from '../utils/phone';
import { VISA_TYPE_FILTERS, VISA_TYPE_LABELS } from '../../shared/visaTypes';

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

const customerTools = [
  { id: 'verifications', label: 'My visa verifications', shortLabel: 'Reviews', icon: FileText, href: '/customer/visa-verifications' },
  { id: 'verifiers', label: 'Find a visa verifier', shortLabel: 'Verifiers', icon: FileCheck2, href: '/visa-verifiers' },
  { id: 'assistant', label: 'AI Visa Assistant', icon: Bot, href: '/assistant' },
];

const googleMessages = {
  unavailable: 'Google sign-in is temporarily unavailable.',
  expired: 'Google sign-in expired. Please start again.',
  cancelled: 'Google sign-in was cancelled.',
  'link-required': 'This email already has an account. Sign in with your password, then choose Link Google.',
  'email-mismatch': 'Choose a Google account with the same email as your customer account.',
  'linked-elsewhere': 'This Google account is already linked elsewhere.',
  retry: 'Google sign-in could not finish. Please try again.',
  failed: 'Google sign-in failed. Please try again.',
  linked: 'Google account linked.',
};

export default function CustomerPortal() {
  const { completeGoogleSignIn, showToast } = useDemo();
  const navigate = useNavigate();
  const { search } = useLocation();
  const status = new URLSearchParams(search).get('google');
  const handled = useRef(null);

  useEffect(() => {
    if (!status) {
      handled.current = null;
      return;
    }
    if (handled.current === status) return;
    handled.current = status;
    if (status === 'success') {
      completeGoogleSignIn()
        .then(() => showToast('Signed in with Google.'))
        .catch((error) => showToast(error.message, 'error'))
        .finally(() => navigate('/customer', { replace: true }));
      return;
    }
    if (googleMessages[status]) showToast(googleMessages[status], status === 'linked' ? 'success' : 'info');
    navigate('/customer', { replace: true });
  }, [status, completeGoogleSignIn, navigate, showToast]);

  if (status === 'success') return <PanelLoader label="Signing in with Google" />;
  return <CustomerWorkspace />;
}

function CustomerWorkspace() {
  const {
    activeCustomer,
    loading,
    countries,
    agents,
    customerLeads: leads,
    uploadFileToServer,
    registerCustomerAccount,
    loginCustomerWithCredentials,
    readGoogleConnection,
    linkGoogleAccount,
    updateCustomerPhone,
    selectCustomerCountry,
    purchaseCustomerCountryPass,
    billing: { passFeeInr, passDays: passDaysRaw },
    getCountryPassStatus,
    logoutCustomer,
    submitCustomerPassport,
    toggleSavedDestination,
    openChat,
    showToast,
  } = useDemo();

  const passDays = Math.max(1, Number(passDaysRaw) || 1);
  const passDaysLabel = formatPassDays(passDays);

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { state: navigationState } = useLocation();
  const chatThreadFromUrl = searchParams.get('thread');
  const nextPathRaw = searchParams.get('next');
  const nextPath = typeof nextPathRaw === 'string'
    && /^\/(specialists|agents)\/[a-zA-Z0-9_-]+(?:#[\w-]+)?$/.test(nextPathRaw)
    ? nextPathRaw
    : null;
  const verifierPath = navigationState?.returnToVerification;
  const reviewReturn = typeof verifierPath === 'string' && /^\/(specialists|agents)\/[a-zA-Z0-9_-]+$/.test(verifierPath)
    ? `${verifierPath}#visa-verification`
    : nextPath;

  const [googleAvailable, setGoogleAvailable] = useState(false);
  const [linkedAccount, setLinkedAccount] = useState(null);
  const [linking, setLinking] = useState(false);
  const [mobileNumber, setMobileNumber] = useState('');
  const [savingPhone, setSavingPhone] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const customerId = activeCustomer?.id;

  useEffect(() => {
    let live = true;
    fetch('/api/auth/customer/google/config', { credentials: 'include' }).then((response) => response.json())
      .then((value) => { if (live) setGoogleAvailable(value.enabled === true); })
      .catch(() => {});
    return () => { live = false; };
  }, []);

  useEffect(() => {
    if (!googleAvailable || !customerId) return;
    let live = true;
    readGoogleConnection().then(({ linked }) => {
      if (live) setLinkedAccount({ customerId, linked });
    }).catch(() => {});
    return () => { live = false; };
  }, [customerId, googleAvailable, readGoogleConnection]);

  async function beginGoogleLink() {
    setLinking(true);
    try {
      await linkGoogleAccount();
    } catch (error) {
      showToast(error.message, 'error');
      setLinking(false);
    }
  }

  async function savePhone(event) {
    event.preventDefault();
    if (!isValidPhone(mobileNumber)) {
      setPhoneError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setSavingPhone(true);
    setPhoneError('');
    try {
      await updateCustomerPhone(mobileNumber);
    } catch (error) {
      setPhoneError(error.message);
    } finally {
      setSavingPhone(false);
    }
  }

  const googleAction = googleAvailable && customerId && linkedAccount?.customerId === customerId ? (
    linkedAccount.linked ? <span className="shrink-0 text-xs font-semibold text-[#376184]">Google linked</span> :
      <button type="button" disabled={linking} onClick={beginGoogleLink} className="min-h-10 shrink-0 cursor-pointer rounded-lg border border-[#dce7f6] bg-white px-2.5 text-xs font-semibold text-[#0847BA] disabled:opacity-60">
        {linking ? 'Opening Google…' : 'Link Google'}
      </button>
  ) : null;

  // Live clock for pass countdown timers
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
  const [dashTab, setDashTab] = useState(() => (searchParams.get('tab') === 'chats' ? 'chats' : 'overview'));
  useEffect(() => {
    if (searchParams.get('tab') === 'chats') setDashTab('chats');
  }, [searchParams]);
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
  if (loading && !activeCustomer) return <PanelLoader label="Loading customer workspace" />;

  if (!activeCustomer) {
    const handleSignInSubmit = async (e) => {
      e.preventDefault();
      if (!emailInput.trim() || !passwordInput.trim()) {
        showToast('Enter your email and password to sign in.', 'warning');
        return;
      }
      try {
        await loginCustomerWithCredentials(emailInput, passwordInput);
        if (reviewReturn) navigate(reviewReturn, { replace: true });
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
      if (!isValidPhone(regPhone)) {
        showToast('Enter a valid 10-digit Indian mobile number.', 'error');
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
        if (reviewReturn) navigate(reviewReturn, { replace: true });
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
        description={`Select a country, pay ₹${passFeeInr} for ${passDaysLabel}, and unlock trusted verified agents for that destination.`}
        badges={[`₹${passFeeInr} / ${passDaysLabel} Country Pass`, 'Verified agents', 'In-app chat']}
        formTitle={authTab === 'login' ? 'Welcome back' : 'Create account'}
        formSubtitle={
          authTab === 'login'
            ? 'Sign in to manage your country pass and advisor chats.'
            : 'Enter your details + password, then choose your target country.'
        }
        tabs={[
          { id: 'login', label: 'Sign in' },
          { id: 'register', label: 'Sign up' },
        ]}
        activeTab={authTab}
        onTabChange={setAuthTab}
        backTo="/"
        backLabel="Back to website"
      >
        {googleAvailable && (
          <div className="mb-4 space-y-3">
            <a
              href="/api/auth/customer/google/start"
              className="flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-[#dce7f6] bg-white px-4 text-sm font-semibold text-[#142a49] shadow-sm hover:bg-[#f5f9ff] focus-visible:outline-2 focus-visible:outline-[#0847BA]"
            >
              <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </a>
            <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-[#8a93a3]">
              <span className="h-px flex-1 bg-[#e7e8ec]" /><span>or</span><span className="h-px flex-1 bg-[#e7e8ec]" />
            </div>
          </div>
        )}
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

              <PhoneInput
                label="Mobile Number"
                variant="auth"
                required
                value={regPhone}
                onChange={setRegPhone}
                placeholder="98111 22334"
              />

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

  // --- 2. ONBOARDING (100dvh split · Visa Verify / ID Analyzer) ---
  const onboardField =
    'mt-1 w-full rounded-xl border-0 bg-[#f0f4fa] px-3.5 py-3 text-sm text-[#0f1b2d] outline-none ring-1 ring-transparent transition placeholder:text-[#9aa8bc] focus:bg-white focus:ring-[#0847BA]/40';

  if (!activeCustomer.phone?.trim()) {
    return (
      <div className="fixed inset-0 z-40 flex h-dvh w-dvw items-center justify-center overflow-hidden bg-[#0a1628] px-4">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(8,71,186,0.35),transparent_55%)]" />
        <form
          onSubmit={savePhone}
          className="relative w-full max-w-md space-y-5 rounded-3xl bg-white p-6 shadow-[0_30px_80px_-24px_rgba(0,0,0,.55)] sm:p-8"
        >
          <div className="flex items-center justify-between gap-3">
            <img src="/logo.png" alt="VISAIGO" className="h-8 w-auto object-contain" />
            <button
              type="button"
              onClick={logoutCustomer}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f0f4fa] px-3 py-1.5 text-xs font-semibold text-[#52647b] hover:text-[#0847BA]"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0847BA]">Step 1</p>
            <h1 className="font-display mt-1 text-2xl font-semibold tracking-tight text-[#0f1b2d]">
              Add your mobile number
            </h1>
            <p className="mt-1.5 text-sm text-[#5d6b7c]">Specialists reach you on VISAIGO when needed.</p>
          </div>
          <PhoneInput
            variant="field"
            required
            value={mobileNumber}
            onChange={setMobileNumber}
            placeholder="98111 22334"
            aria-label="Mobile number"
          />
          {phoneError && <p role="alert" className="text-sm text-rose-700">{phoneError}</p>}
          <button
            type="submit"
            disabled={savingPhone}
            className="btn-brand-blue min-h-12 w-full cursor-pointer rounded-2xl text-sm font-semibold disabled:opacity-60"
          >
            {savingPhone ? 'Saving…' : 'Continue'}
          </button>
        </form>
      </div>
    );
  }

  if (activeCustomer.verificationStatus !== 'verified') {
    const handleFileSelect = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const uploaded = await uploadFileToServer(file, 'kyc', 'customer');
        setPassportForm((prev) => ({ ...prev, uploadedFile: uploaded.url || uploaded.name }));
        showToast(`Uploaded ${uploaded.name}`);
      } catch {
        showToast(`Failed to upload ${file.name}.`, 'error');
      }
    };

    const runVerification = async () => {
      if (!passportForm.passportNumber.trim() || !passportForm.uploadedFile.trim()) {
        showToast('Please upload your passport bio-page and enter your passport number.', 'error');
        return;
      }
      setIsScanning(true);
      try {
        await submitCustomerPassport(activeCustomer.id, { ...passportForm });
      } catch (err) {
        showToast(err?.message || 'Passport verification failed.', 'error');
      } finally {
        setIsScanning(false);
      }
    };

    const fileName =
      typeof passportForm.uploadedFile === 'string' && passportForm.uploadedFile.includes('/')
        ? passportForm.uploadedFile.split('/').pop()
        : passportForm.uploadedFile;

    const hasUpload = Boolean(passportForm.uploadedFile);

    return (
      <div className="fixed inset-0 z-40 flex h-dvh w-dvw flex-col overflow-hidden lg:flex-row">
        {/* Brand / preview pane */}
        <aside className="relative hidden min-h-0 w-[42%] shrink-0 flex-col overflow-hidden bg-[#07111f] text-white lg:flex">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(8,71,186,0.55),transparent_55%),radial-gradient(ellipse_at_80%_90%,rgba(254,146,3,0.18),transparent_45%)]" />
          <div className="pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-[#0847BA]/20 blur-3xl" />
          <div className="relative flex min-h-0 flex-1 flex-col px-8 py-7 xl:px-10">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center rounded-2xl bg-white px-3 py-2 shadow-[0_12px_32px_-14px_rgba(0,0,0,.55)]">
                <img src="/logo.png" alt="VISAIGO" className="h-8 w-auto object-contain xl:h-9" />
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white/90 backdrop-blur-md ring-1 ring-white/15">
                <Sparkles className="h-3 w-3 text-[#FE9203]" />
                ID Analyzer
              </span>
            </div>

            <div className="mt-9 max-w-md">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FE9203]">
                Visa Verify
              </p>
              <h1 className="font-display mt-2.5 text-3xl font-semibold leading-[1.12] tracking-tight xl:text-[2.5rem]">
                Confirm your passport to unlock countries
              </h1>
              <p className="mt-3.5 text-sm leading-relaxed text-white/65">
                Live OCR + document checks via ID Analyzer. Destination selection opens only after accept.
              </p>
            </div>

            <div className="mt-8 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
              <div className="rounded-[22px] bg-white/5 p-2.5 ring-1 ring-white/10 backdrop-blur-sm">
                <PassportPreviewCard
                  fullName={passportForm.name}
                  passportNumber={passportForm.passportNumber}
                  nationality={passportForm.nationality}
                  dob={passportForm.dob}
                  expiry={passportForm.passportExpiry}
                  status={activeCustomer.verificationStatus}
                />
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-white/5 px-3.5 py-3 ring-1 ring-white/10">
              <div className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#FE9203]/15 text-[#FE9203]">
                <BadgeCheck className="h-4 w-4" />
              </div>
              <p className="text-xs leading-snug text-white/70">
                After verify · pick a country · pay ₹{passFeeInr} · agents for {passDaysLabel}
              </p>
            </div>
          </div>
        </aside>

        {/* Work pane */}
        <section className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-[#f4f7fb]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(8,71,186,0.07),transparent_50%)]" />

          <header className="relative flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5 lg:hidden">
              <div className="inline-flex items-center rounded-2xl bg-white px-2.5 py-1.5 shadow-sm ring-1 ring-[#e5edf7]">
                <img src="/logo.png" alt="VISAIGO" className="h-7 w-auto object-contain" />
              </div>
              <span className="truncate text-[11px] font-semibold text-[#7a8ba3]">Visa Verify</span>
            </div>
            <div className="hidden min-w-0 lg:block">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0847BA]">
                Step 2 · Passport
              </p>
              <p className="mt-0.5 truncate text-sm font-semibold text-[#0f1b2d]">
                Hi, {activeCustomer.name}
              </p>
            </div>
            <button
              type="button"
              onClick={logoutCustomer}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-[#52647b] shadow-sm ring-1 ring-[#e2eaf5] hover:text-[#0847BA]"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </header>

          <div className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 pb-28 sm:px-6 lg:px-8 lg:pb-8">
            <div className="mx-auto w-full max-w-xl lg:max-w-lg xl:max-w-xl">
              <div className="lg:hidden">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0847BA]">
                  Step 2 · Passport
                </p>
                <h1 className="font-display mt-1 text-2xl font-semibold tracking-tight text-[#0f1b2d]">
                  Hi, {activeCustomer.name}
                </h1>
                <p className="mt-1 text-sm text-[#5d6b7c]">
                  Upload bio-page · ID Analyzer verifies · countries unlock
                </p>
              </div>

              <div className="mt-4 lg:mt-0">
                <div className="mb-5 flex gap-2">
                  {[
                    { label: 'Upload', on: hasUpload || true, fill: hasUpload ? 'full' : 'partial' },
                    { label: 'Scan', on: isScanning, fill: isScanning ? 'full' : 'off' },
                    { label: 'Unlock', on: false, fill: 'off' },
                  ].map((s) => (
                    <div key={s.label} className="min-w-0 flex-1">
                      <div
                        className={`h-1 rounded-full ${
                          s.fill === 'full'
                            ? 'bg-[#0847BA]'
                            : s.fill === 'partial'
                              ? 'bg-[#0847BA]/30'
                              : 'bg-[#d7e0ec]'
                        }`}
                      />
                      <p className="mt-1.5 text-[10px] font-semibold text-[#7a8ba3]">{s.label}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-3xl bg-white p-4 shadow-[0_18px_50px_-28px_rgba(15,40,80,.35)] sm:p-6">
                  <div className="flex items-center gap-3">
                    <div className="grid size-11 place-items-center rounded-2xl bg-[#0847BA] text-white">
                      <UploadCloud className="h-5 w-5 text-[#FE9203]" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display text-lg font-semibold text-[#0f1b2d]">Bio-page upload</h2>
                      <p className="text-xs text-[#5d6b7c]">PDF, JPG or PNG · clear full page</p>
                    </div>
                  </div>

                  <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl bg-[#f4f7fb] px-4 py-8 text-center transition hover:bg-[#eaf1ff] sm:py-10">
                    {hasUpload ? (
                      <>
                        <div className="grid size-12 place-items-center rounded-2xl bg-emerald-100 text-emerald-700">
                          <FileCheck2 className="h-6 w-6" />
                        </div>
                        <span className="mt-3 inline-flex max-w-full items-center gap-1.5 truncate rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm">
                          <FileText className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{fileName}</span>
                        </span>
                        <p className="mt-2 text-[11px] text-[#7a8ba3]">Tap to replace</p>
                      </>
                    ) : (
                      <>
                        <div className="grid size-12 place-items-center rounded-2xl bg-white text-[#0847BA] shadow-sm">
                          <UploadCloud className="h-6 w-6" />
                        </div>
                        <p className="mt-3 text-sm font-semibold text-[#0f1b2d]">Drop passport or browse</p>
                        <p className="mt-1 text-[11px] text-[#7a8ba3]">No glare · edges visible</p>
                      </>
                    )}
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,image/*,application/pdf"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </label>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-semibold uppercase tracking-wider text-[#7a8ba3]">
                        Passport number
                      </label>
                      <input
                        type="text"
                        value={passportForm.passportNumber}
                        onChange={(e) => setPassportForm({ ...passportForm, passportNumber: e.target.value })}
                        placeholder="e.g. Z1234567"
                        className={`font-mono ${onboardField}`}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-semibold uppercase tracking-wider text-[#7a8ba3]">
                        Full name (as on passport)
                      </label>
                      <input
                        type="text"
                        value={passportForm.name}
                        onChange={(e) => setPassportForm({ ...passportForm, name: e.target.value })}
                        className={onboardField}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold uppercase tracking-wider text-[#7a8ba3]">
                        Nationality
                      </label>
                      <input
                        type="text"
                        value={passportForm.nationality}
                        onChange={(e) => setPassportForm({ ...passportForm, nationality: e.target.value })}
                        className={onboardField}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold uppercase tracking-wider text-[#7a8ba3]">
                        Issuing country
                      </label>
                      <input
                        type="text"
                        value={passportForm.issuingCountry}
                        onChange={(e) => setPassportForm({ ...passportForm, issuingCountry: e.target.value })}
                        className={onboardField}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 lg:hidden">
                  <PassportPreviewCard
                    fullName={passportForm.name}
                    passportNumber={passportForm.passportNumber}
                    nationality={passportForm.nationality}
                    dob={passportForm.dob}
                    expiry={passportForm.passportExpiry}
                    status={activeCustomer.verificationStatus}
                  />
                </div>

                <div className="mt-5 hidden lg:block">
                  <button
                    type="button"
                    disabled={isScanning}
                    onClick={runVerification}
                    className="btn-brand-blue inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl text-sm font-semibold disabled:opacity-60"
                  >
                    {isScanning ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        ID Analyzer scanning…
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4 text-[#FE9203]" />
                        Verify with ID Analyzer
                      </>
                    )}
                  </button>
                  <p className="mt-2 text-center text-[11px] text-[#8a97ab]">
                    Visa Verify API · countries unlock on accept
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile sticky CTA */}
          <div className="absolute inset-x-0 bottom-0 z-10 border-t border-[#e5edf7] bg-white/95 p-3 backdrop-blur-md lg:hidden">
            <button
              type="button"
              disabled={isScanning}
              onClick={runVerification}
              className="btn-brand-blue inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl text-sm font-semibold disabled:opacity-60"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Scanning…
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4 text-[#FE9203]" />
                  Verify with ID Analyzer
                </>
              )}
            </button>
          </div>
        </section>
      </div>
    );
  }

  // Shared Country Search & Filter list (197 countries; active-agent countries sorted first)
  const regions = ['All', 'Europe', 'North America', 'South America', 'Oceania', 'Middle East', 'Asia', 'Africa'];
  const visaCategories = VISA_TYPE_FILTERS;

  const getVisaAgentCount = (countryId) =>
    agents.filter(
      (a) =>
        (a.agentType || 'visa') === 'visa' &&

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
      <PortalWorkspace title="Customer Workspace" items={[{ id: 'destination', label: 'Choose destination', shortLabel: 'Destination', icon: Globe2 }, ...customerTools]} mobileItems={['destination', 'verifications']} active="destination" onLogout={logoutCustomer} action={googleAction}>
        <div className="min-h-screen bg-[#f6f8fc] pb-8">
          {/* Clean Minimal Top Bar */}
          <div className="border-b border-[#e7e8ec] bg-white/95 backdrop-blur-md">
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
                  3. Pay ₹{passFeeInr} (Visa Agents Only)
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
                    All {countries.length} countries are listed below. Countries with verified Visa Agents are <strong>open for selection &amp; ₹{passFeeInr} / {passDaysLabel} unlock</strong>. Countries without active agents remain locked until an advisor joins. <em>(Student Loan, Passport &amp; Flight agents are FREE on the Home Page!)</em>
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
                        showToast(`${country.name} is currently locked — no verified Visa Agents cover this country yet.`, 'warning');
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
                    className={`destination-card group flex flex-col overflow-hidden rounded-[15px] border border-[#e1e9f4] bg-white text-left ${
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
                            <Unlock className="h-3 w-3" /> Active pass
                          </span>
                        ) : (
                          <span className="rounded-[15px] bg-black/55 px-2.5 py-1 text-[10px] font-medium text-emerald-300 backdrop-blur-md">
                            Pay to unlock agents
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
                                : `Select ${country.name}`}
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
      </PortalWorkspace>
    );
  }

  // --- 3. CUSTOMER WORKSPACE (COUNTRY SELECT -> a 24H PAYWALL -> SELECTED COUNTRY VISA AGENTS ONLY) ---
  const selectedCountry =
    countries.find((c) => c.id === activeCustomer.selectedCountryId) ||
    countries.find((c) => getVisaAgentCount(c.id) > 0) ||
    countries[0];
  const selectedPassStatus = getCountryPassStatus(activeCustomer, selectedCountry.id, nowMs);

  // Strictly match ONLY active verified VISA agents covering the selected country!
  const selectedCountryAgents = agents.filter(
    (a) =>
      (a.agentType || 'visa') === 'visa' &&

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
    { id: 'overview', label: 'My Country & Agents', shortLabel: 'My visa', icon: Compass },
    { id: 'chats', label: 'Chats', shortLabel: 'Chats', icon: MessageCircle },
    {
      id: 'applications',
      label: `Readiness & Leads (${customerLeads.length})`,
      shortLabel: 'Readiness',
      icon: FolderKanban,
    },
    { id: 'saved', label: `Saved (${savedCountries.length})`, shortLabel: 'Saved', icon: Bookmark },
    { id: 'profile', label: 'Account & Passport', shortLabel: 'Account', icon: User },
    ...customerTools,
  ];

  const selectDashTab = (id) => {
    setDashTab(id);
    if (id === 'chats') {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set('tab', 'chats');
        return next;
      });
    } else if (searchParams.get('tab') || searchParams.get('thread')) {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete('tab');
        next.delete('thread');
        return next;
      });
    }
  };

  return (
    <PortalWorkspace title="Customer Workspace" items={navTabs} active={dashTab} onSelect={selectDashTab} onLogout={logoutCustomer}
      mobileItems={['overview', 'chats', 'verifications', 'profile']} action={googleAction}>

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

          </div>
        </div>
      </div>

      {/* TAB 1: SELECTED COUNTRY -> PAY a -> SEE ONLY THAT COUNTRY'S AGENTS (24H) */}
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
                        <Unlock className="h-3.5 w-3.5" /> {passDaysLabel} country access active
                      </>
                    ) : selectedPassStatus.expired ? (
                      <>
                        <Clock className="h-3.5 w-3.5" /> {passDaysLabel} pass expired · renewal needed
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5" /> Locked • Pay ₹{passFeeInr} to Unlock {selectedCountry.name}
                      </>
                    )}
                  </span>
                  <h2 className="font-display mt-3 flex flex-wrap items-center gap-2.5 text-2xl font-medium sm:text-3xl">
                    <CountryFlag country={selectedCountry} size="lg" />
                    <span>{selectedCountry.name} — Verified Agents Desk</span>
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-blue-100/90 sm:text-sm">
                    Only visa advisors licensed for <strong>{selectedCountry.name}</strong> appear here for {passDaysLabel} after payment. Advisors for other countries stay hidden.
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
                          {c.name} — {!hasAg ? 'Locked (No Agents Yet)' : st.active ? 'Unlocked' : st.expired ? 'Expired (Renew)' : `Available (₹${passFeeInr})`}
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
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.14em] text-[#FE9203] uppercase">Unlocked directory</p>
                      <h3 className="mt-1 font-display text-xl font-semibold tracking-tight text-[#0a0a0b] sm:text-2xl">
                        Verified {selectedCountry.name} agents
                      </h3>
                      <p className="mt-1 text-xs text-[#5d6270]">
                        {selectedCountryAgents.length} partner{selectedCountryAgents.length === 1 ? '' : 's'} · pass ends in {formatCountdown(selectedPassStatus.remainingMs)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">
                        <Timer className="h-3.5 w-3.5" />
                        {formatCountdown(selectedPassStatus.remainingMs)}
                      </span>
                      <Link
                        to={`/customer/country/${selectedCountry.id}`}
                        className="rounded-xl bg-[#0847BA] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#06358E]"
                      >
                        Country page →
                      </Link>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    {selectedCountryAgents.map((ag) => (
                      <AgentCard
                        key={ag.id}
                        agent={ag}
                        countries={countries}
                        onOpen={(agent) => navigate(`/specialists/${agent.id}`)}
                        onChat={(agent) =>
                          openChat({
                            agent,
                            country: selectedCountry,
                            packageInfo: selectedCountry.packages?.[0],
                          })
                        }
                        chatLabel="Open chat"
                      />
                    ))}
                  </div>
                </div>
              ) : (
                /* LOCKED OR EXPIRED STATE: NO AGENTS SHOWN UNTIL a IS PAID FOR THIS COUNTRY */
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
                          <Clock className="h-3.5 w-3.5" /> Your {passDaysLabel} access has expired
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5" /> Specialist Directory Locked for {selectedCountry.name}
                        </>
                      )}
                    </div>

                    <h3 className="font-display text-2xl font-medium text-[#0a0a0b]">
                      {selectedPassStatus.expired
                        ? `Renew your ${selectedCountry.name} plan (₹${passFeeInr}) to view agents again`
                        : `Pay ₹${passFeeInr} to view verified ${selectedCountry.name} agents for ${passDaysLabel}`}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#5d6270] sm:text-sm">
                      We have <strong className="text-[#0a0a0b]">{selectedCountryAgents.length} active visa consultants</strong> verified specifically for {selectedCountry.name}. To protect advisor quality and keep leads genuine, specialist profiles and in-app chat stay locked until you unlock this {passDaysLabel} country pass.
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
                                  Hidden • Unlock pass to open chat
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
                        {selectedPassStatus.expired ? 'Plan Renewal Checkout' : `${passDaysLabel} pass checkout`}
                      </span>
                      <span className="rounded-[15px] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#FE9203] ring-1 ring-[#FE9203]/25">
                        {passDaysLabel} validity
                      </span>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="font-display text-4xl font-medium text-[#0a0a0b]">
                        ₹{passFeeInr}
                      </span>
                      <span className="text-xs text-[#5d6270]">
                        one-time for {selectedCountry.name} ({passDaysLabel})
                      </span>
                    </div>
                    <ul className="mt-4 space-y-2 text-xs text-[#0a0a0b]">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span>Unlocks ONLY {selectedCountry.name} verified agents</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span>In-app chat with trusted verified agents</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span>Expires automatically after {passDaysLabel} (renewable)</span>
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
                          ? `Renew ${passDaysLabel} plan (Pay ₹${passFeeInr}) →`
                          : `Pay ₹${passFeeInr} & Unlock ${selectedCountry.name} Agents →`}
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
                <span className="text-xs text-[#5d6270]">Active country passes</span>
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
                  Only countries with an active {passDaysLabel} ₹{passFeeInr} pass reveal their verified agents.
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
                    {cat === 'All' ? 'All Tracks' : (VISA_TYPE_LABELS[cat] || cat)}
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
                  className={`destination-card group flex flex-col overflow-hidden rounded-[15px] border border-[#e1e9f4] bg-white ${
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
                          <Clock className="h-3 w-3" /> Pass expired
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-[15px] bg-black/55 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md">
                          <Lock className="h-3 w-3 text-[#FE9203]" /> {openAgentsCount} Agents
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
                          {cPass.expired ? 'Review renewal' : 'Select country'}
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
      {dashTab === 'chats' && (
        <div className="space-y-3">
          <div>
            <h2 className="font-display text-xl font-medium text-[#0a0a0b]">Chats</h2>
            <p className="text-xs text-[#5d6270]">Message specialists while your country pass is active.</p>
          </div>
          <ChatShell
            role="customer"
            listUrl="/api/chat/threads"
            messagesUrl={(id) => `/api/chat/threads/${id}/messages`}
            sendUrl={(id) => `/api/chat/threads/${id}/messages`}
            token={localStorage.getItem('visaigo_customer_token')}
            initialThreadId={chatThreadFromUrl}
            showPassCountdown
            onNotify={showToast}
          />
        </div>
      )}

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
                      Every registration, ₹{passFeeInr} pass payment, and in-app chat is tracked here.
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
                      Select your target country and activate a {passDaysLabel} ₹{passFeeInr} pass to start.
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
                                {cPass.active ? 'Open Active Desk' : `Renew ₹${passFeeInr}`}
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
                      className="destination-card flex flex-col overflow-hidden rounded-[15px] border border-[#e1e9f4] bg-white"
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
                              {cPass.active ? 'Unlocked' : cPass.expired ? 'Expired' : 'Locked'}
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
                          {cPass.active ? 'View Agents' : 'Select country'}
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
                    <p className="text-[11px] text-[#5d6270]">Mobile Number</p>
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
    </PortalWorkspace>
  );
}
