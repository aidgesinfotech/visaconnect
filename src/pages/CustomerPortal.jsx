import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Bookmark,
  CheckCircle2,
  Clock,
  FileText,
  LogOut,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  User,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import PassportPreviewCard from '../components/PassportPreviewCard';

export default function CustomerPortal() {
  const {
    activeCustomer,
    countries,
    leads,
    loginCustomer,
    registerDemoCustomer,
    logoutCustomer,
    submitCustomerPassport,
    toggleSavedDestination,
    updateCustomerProfile,
    resetDemo,
    showToast,
  } = useDemo();

  const navigate = useNavigate();

  // Auth view state
  const [authTab, setAuthTab] = useState('login');
  const [emailInput, setEmailInput] = useState('alex.morgan@visaconnect.demo');
  const [passwordInput, setPasswordInput] = useState('Demo@123');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');

  // Passport verification form state
  const [passportForm, setPassportForm] = useState({
    name: activeCustomer?.name || 'Alex Morgan',
    passportNumber: activeCustomer?.passportNumber || 'DEMO842910',
    nationality: activeCustomer?.nationality || 'United States',
    issuingCountry: activeCustomer?.issuingCountry || 'United States',
    dob: activeCustomer?.dob || '1996-05-14',
    passportExpiry: activeCustomer?.passportExpiry || '2031-08-22',
    uploadedFile: activeCustomer?.uploadedFile || '',
  });
  const [isScanning, setIsScanning] = useState(false);

  // Dashboard sub-tab
  const [dashTab, setDashTab] = useState('overview'); // 'overview' | 'profile'
  const [regionFilter, setRegionFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Profile edit state
  const [profileName, setProfileName] = useState(activeCustomer?.name || '');
  const [profilePhone, setProfilePhone] = useState(activeCustomer?.phone || '');

  // --- 1. NOT LOGGED IN: LOGIN / REGISTER SCREEN ---
  if (!activeCustomer) {
    const handleDemoRegFill = () => {
      setRegName('Rohan Verma');
      setRegEmail('rohan.verma@visaconnect.demo');
      setRegPhone('+91 98111 22334');
      showToast('Demo registration details filled!', 'info');
    };

    const handleRegSubmit = (e) => {
      e.preventDefault();
      registerDemoCustomer(
        regName || 'Rohan Verma',
        regEmail || 'rohan.verma@visaconnect.demo',
        regPhone || '+91 98111 22334'
      );
    };

    return (
      <div className="min-h-[calc(100vh-110px)] bg-[#f4f7fb]">
        <div className="mx-auto grid w-full max-w-[1440px] lg:grid-cols-12">
          {/* Left Visual Banner */}
          <div className="bg-royal-navy relative hidden overflow-hidden text-white lg:col-span-5 lg:flex lg:min-h-[680px] lg:flex-col lg:justify-between lg:p-10">
            <img
              src="/images/visa-passport.jpg"
              alt="International aviation and passport verification"
              className="absolute inset-0 h-full w-full object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/30" />

            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300 ring-1 ring-amber-400/30">
                <Sparkles className="h-3.5 w-3.5" /> Customer Travel Portal
              </span>
              <h1 className="mt-6 text-4xl font-extrabold leading-tight">
                Good things start with a{' '}
                <span className="font-editorial italic text-amber-400">verified plan.</span>
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Sign in, verify your sample passport in one click, explore detailed country visa packages, and chat directly with verified specialists on WhatsApp.
              </p>
            </div>

            <div className="relative space-y-3 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Customer Flow Preview
              </p>
              <div className="space-y-2 text-xs text-slate-200">
                <p>1. Sign in / Register with 1-Click Demo</p>
                <p>2. Upload & Verify Demo Passport</p>
                <p>3. View Country Requirements & Fees</p>
                <p>4. Connect with Country Agent on WhatsApp</p>
              </div>
            </div>
          </div>

          {/* Right Auth Form */}
          <div className="flex items-center justify-center px-4 py-12 sm:px-8 lg:col-span-7">
            <div className="w-full max-w-md">
              {/* Auth Tabs */}
              <div className="mb-6 grid grid-cols-2 rounded-2xl bg-slate-200/80 p-1">
                <button
                  onClick={() => setAuthTab('login')}
                  className={`rounded-xl py-2.5 text-xs font-bold transition cursor-pointer ${
                    authTab === 'login'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => setAuthTab('register')}
                  className={`rounded-xl py-2.5 text-xs font-bold transition cursor-pointer ${
                    authTab === 'register'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Create Account (Register)
                </button>
              </div>

              {authTab === 'login' ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                  <h2 className="text-2xl font-extrabold text-slate-900">Welcome back</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Sign in to verify your passport and explore destination packages.
                  </p>

                  {/* Highlighted 1-Click Demo Box */}
                  <div className="mt-5 rounded-2xl border border-amber-300 bg-amber-50/80 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-900">
                        ⚡ 1-Click Demo Customer Access
                      </span>
                      <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-950">
                        Recommended
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-amber-800">
                      Account: <strong>Alex Morgan</strong> (alex.morgan@visaconnect.demo)
                    </p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <button
                        onClick={() => loginCustomer('cust-alex', false)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 cursor-pointer"
                      >
                        <span>Demo + Passport Step</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => loginCustomer('cust-alex', true)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-400 bg-white px-3 py-2.5 text-xs font-bold text-amber-950 transition hover:bg-amber-100 cursor-pointer"
                      >
                        <span>Skip to Verified</span>
                        <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                      </button>
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      loginCustomer('cust-alex', false);
                    }}
                    className="mt-5 space-y-4"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Password
                      </label>
                      <input
                        type="password"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-slate-900 py-3 text-sm font-bold text-white transition hover:bg-slate-800 cursor-pointer"
                    >
                      Sign In to Customer Panel
                    </button>
                  </form>
                </div>
              ) : (
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-2xl font-extrabold text-slate-900">
                        Create Traveler Account
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        Register in demo mode to test passport verification & agent chat.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleDemoRegFill}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-950 transition hover:bg-amber-100 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                    Auto-Fill Demo Registration Details
                  </button>

                  <form onSubmit={handleRegSubmit} className="mt-4 space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Full Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Rohan Verma"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Email Address
                      </label>
                      <input
                        type="email"
                        placeholder="rohan.verma@visaconnect.demo"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        WhatsApp / Phone Number
                      </label>
                      <input
                        type="text"
                        placeholder="+91 98111 22334"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-amber-500 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-400 cursor-pointer"
                    >
                      Register & Continue to Passport Check →
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- 2. LOGGED IN BUT PASSPORT NOT YET VERIFIED ---
  if (activeCustomer.verificationStatus !== 'verified') {
    const handleLoadSamplePassport = () => {
      setPassportForm({
        name: activeCustomer.name,
        passportNumber: 'DEMO842910',
        nationality: 'India',
        issuingCountry: 'India',
        dob: '1996-05-14',
        passportExpiry: '2032-08-22',
        uploadedFile: 'Demo_Passport_Bio_Scan.pdf',
      });
      showToast('Sample passport details & scan attached!', 'info');
    };

    const handleFileSelect = (e) => {
      const file = e.target.files?.[0];
      if (file) {
        setPassportForm((prev) => ({ ...prev, uploadedFile: file.name }));
        showToast(`Attached ${file.name}`);
      }
    };

    const runVerification = (instantVerify) => {
      setIsScanning(true);
      setTimeout(() => {
        submitCustomerPassport(
          activeCustomer.id,
          {
            ...passportForm,
            uploadedFile: passportForm.uploadedFile || 'Demo_Passport_Bio_Scan.pdf',
          },
          instantVerify
        );
        setIsScanning(false);
      }, 900);
    };

    return (
      <div className="min-h-[calc(100vh-110px)] bg-[#f4f7fb] px-[15px] py-10 md:px-[30px]">
        <div className="mx-auto w-full max-w-[1440px]">
          {/* Top Customer Bar */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-600">
                Step 2 of 4 • Account Verification
              </span>
              <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                Welcome, {activeCustomer.name}. Upload & Verify Your Passport
              </h1>
            </div>
            <button
              onClick={logoutCustomer}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left Form */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Passport & Identity Document
                  </h2>
                  <p className="text-xs text-slate-500">
                    Upload a document or click "Load Demo Passport" for instant browser testing.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLoadSamplePassport}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 px-3.5 py-2 text-xs font-bold text-amber-950 transition hover:bg-amber-200 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-700" /> Load Demo Passport
                </button>
              </div>

              {/* Upload Dropzone */}
              <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-amber-400 hover:bg-amber-50/30">
                <UploadCloud className="h-8 w-8 text-amber-600" />
                {passportForm.uploadedFile ? (
                  <div className="mt-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                      <FileText className="h-3.5 w-3.5" /> {passportForm.uploadedFile}
                    </span>
                    <p className="mt-1 text-[11px] text-slate-500">Click to replace file</p>
                  </div>
                ) : (
                  <>
                    <p className="mt-2 text-sm font-semibold text-slate-800">
                      Drop passport bio-page or click to browse
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      PDF, JPG, or PNG • Browser-only demo simulation
                    </p>
                  </>
                )}
                <input type="file" onChange={handleFileSelect} className="hidden" />
              </label>

              {/* Fields */}
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Passport Number
                  </label>
                  <input
                    type="text"
                    value={passportForm.passportNumber}
                    onChange={(e) =>
                      setPassportForm({ ...passportForm, passportNumber: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Full Name (as on passport)
                  </label>
                  <input
                    type="text"
                    value={passportForm.name}
                    onChange={(e) => setPassportForm({ ...passportForm, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Nationality
                  </label>
                  <input
                    type="text"
                    value={passportForm.nationality}
                    onChange={(e) =>
                      setPassportForm({ ...passportForm, nationality: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Issuing Country
                  </label>
                  <input
                    type="text"
                    value={passportForm.issuingCountry}
                    onChange={(e) =>
                      setPassportForm({ ...passportForm, issuingCountry: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={passportForm.dob}
                    onChange={(e) => setPassportForm({ ...passportForm, dob: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Passport Expiry Date
                  </label>
                  <input
                    type="date"
                    value={passportForm.passportExpiry}
                    onChange={(e) =>
                      setPassportForm({ ...passportForm, passportExpiry: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  disabled={isScanning}
                  onClick={() => runVerification(true)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span>
                    {isScanning ? 'Scanning Biometric MRZ...' : 'Verify Demo Passport & Unlock →'}
                  </span>
                </button>
                <button
                  disabled={isScanning}
                  onClick={() => runVerification(false)}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Send to Admin Review
                </button>
              </div>
            </div>

            {/* Right Live Preview & Status */}
            <div className="space-y-5 lg:col-span-5">
              <PassportPreviewCard
                fullName={passportForm.name}
                passportNumber={passportForm.passportNumber}
                nationality={passportForm.nationality}
                dob={passportForm.dob}
                expiry={passportForm.passportExpiry}
                status={activeCustomer.verificationStatus}
              />

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Verification Status
                  </span>
                  {activeCustomer.verificationStatus === 'pending' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                      <Clock className="h-3.5 w-3.5" /> Pending Admin Approval
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                      Not Submitted
                    </span>
                  )}
                </div>

                {activeCustomer.verificationStatus === 'pending' ? (
                  <div className="mt-3 space-y-3">
                    <p className="text-xs leading-relaxed text-slate-600">
                      Your passport is queued in the <strong>Admin Panel → Customer Verifications</strong> tab. You can approve it from Admin or click Instant Demo Verify below.
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => runVerification(true)}
                        className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 cursor-pointer"
                      >
                        Instant Demo Verify
                      </button>
                      <Link
                        to="/admin"
                        className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100"
                      >
                        Open Admin →
                      </Link>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-xs leading-relaxed text-slate-600">
                    Once verified, your traveler badge unlocks full country immigration requirements, visa consultation packages, and direct WhatsApp connect with country specialists.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- 3. VERIFIED CUSTOMER DASHBOARD ---
  const regions = ['All', 'Europe', 'North America', 'Oceania', 'Middle East', 'Asia'];
  const filteredCountries = countries.filter((c) => {
    const matchRegion = regionFilter === 'All' || c.region === regionFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchQ =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      c.visaCategories.some((v) => v.toLowerCase().includes(q));
    return matchRegion && matchQ;
  });

  const customerLeads = leads.filter((l) => l.customerId === activeCustomer.id);

  return (
    <div className="min-h-[calc(100vh-110px)] bg-[#f4f7fb] pb-16">
      {/* Customer Sub-header */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 px-[15px] py-4 md:px-[30px]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 font-bold text-amber-400">
              {activeCustomer.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold text-slate-900">
                  {activeCustomer.name}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  <BadgeCheck className="h-3.5 w-3.5" /> Passport Verified
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {activeCustomer.email} • Passport {activeCustomer.passportNumber}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setDashTab('overview')}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                dashTab === 'overview'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Destinations ({countries.length})
            </button>
            <button
              onClick={() => {
                setProfileName(activeCustomer.name);
                setProfilePhone(activeCustomer.phone);
                setDashTab('profile');
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                dashTab === 'profile'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <User className="h-3.5 w-3.5" /> Profile & Chats ({customerLeads.length})
            </button>
            <button
              onClick={logoutCustomer}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </div>

      {dashTab === 'overview' ? (
        <div className="mx-auto w-full max-w-[1440px] px-[15px] pt-8 md:px-[30px]">
          {/* Welcome Hero Banner */}
          <div className="bg-royal-navy relative overflow-hidden rounded-3xl p-7 text-white shadow-xl sm:p-10">
            <img
              src="/images/visa-hero.jpg"
              alt="International departure lounge"
              className="absolute inset-0 h-full w-full object-cover opacity-25"
            />
            <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Verified Traveler Workspace
                </span>
                <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                  Welcome, {activeCustomer.name.split(' ')[0]}.
                </h2>
                <p className="mt-2 max-w-xl text-sm text-slate-300">
                  Select any destination below to inspect visa categories, checklist documents, transparent package fees, and connect directly with a verified specialist on WhatsApp.
                </p>
              </div>

              {/* Search box */}
              <div className="w-full max-w-md rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur-md">
                <div className="flex items-center gap-2 px-3">
                  <Search className="h-4 w-4 text-amber-300" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search country, city, or Student / Work..."
                    className="w-full bg-transparent py-2 text-sm text-white placeholder-slate-300 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Region Filters */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {regions.map((r) => (
                <button
                  key={r}
                  onClick={() => setRegionFilter(r)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                    regionFilter === r
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <span className="text-xs font-medium text-slate-500">
              Showing {filteredCountries.length} destinations
            </span>
          </div>

          {/* Country Grid */}
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredCountries.map((country) => {
              const isSaved = activeCustomer.savedDestinations?.includes(country.id);
              return (
                <div
                  key={country.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={country.image}
                      alt={country.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />
                    <button
                      onClick={() => toggleSavedDestination(country.id)}
                      title="Save destination"
                      className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition cursor-pointer ${
                        isSaved
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-white/85 text-slate-700 hover:bg-white'
                      }`}
                    >
                      <Bookmark className="h-4 w-4" />
                    </button>
                    <div className="absolute bottom-3 left-4 text-white">
                      <p className="flex items-center gap-1 text-[11px] text-slate-200">
                        <MapPin className="h-3 w-3 text-amber-300" /> {country.city}
                      </p>
                      <h3 className="text-lg font-bold">
                        {country.flag} {country.name}
                      </h3>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="line-clamp-2 text-xs text-slate-600">{country.tagline}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {country.visaCategories.map((cat) => (
                          <span
                            key={cat}
                            className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            {cat}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <div>
                        <span className="text-[10px] uppercase text-slate-400">From</span>
                        <p className="text-sm font-extrabold text-slate-900">
                          ${country.startingPrice}
                        </p>
                      </div>
                      <button
                        onClick={() => navigate(`/customer/country/${country.id}`)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-amber-500 hover:text-slate-950 cursor-pointer"
                      >
                        <span>View Country & Agent</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* PROFILE & SAVED VIEW */
        <div className="mx-auto w-full max-w-[1440px] px-[15px] pt-8 md:px-[30px]">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Personal Information
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">
                      WhatsApp Phone
                    </label>
                    <input
                      type="text"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                </div>
                <button
                  onClick={() =>
                    updateCustomerProfile(activeCustomer.id, {
                      name: profileName,
                      phone: profilePhone,
                    })
                  }
                  className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>

              {/* WhatsApp Connection History */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-extrabold text-slate-900">
                  My WhatsApp Agent Connections
                </h2>
                {customerLeads.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">
                    You haven’t connected with a specialist yet. Open any country to start a WhatsApp consultation!
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {customerLeads.map((l) => (
                      <div
                        key={l.id}
                        className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-4"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {l.countryName} — {l.packageTitle}
                          </p>
                          <p className="text-xs text-slate-500">
                            Agent: {l.agentName} • {l.createdAt}
                          </p>
                        </div>
                        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                          {l.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <PassportPreviewCard
                fullName={activeCustomer.name}
                passportNumber={activeCustomer.passportNumber}
                nationality={activeCustomer.nationality}
                dob={activeCustomer.dob}
                expiry={activeCustomer.passportExpiry}
                status={activeCustomer.verificationStatus}
              />

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900">Demo Account Controls</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Reset the browser demo state to re-test passport verification or switch roles.
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={resetDemo}
                    className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    Reset Demo Data
                  </button>
                  <button
                    onClick={logoutCustomer}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Sign Out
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
