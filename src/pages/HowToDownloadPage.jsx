import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Bell,
  CheckCircle2,
  Download,
  FileCheck2,
  Globe2,
  Laptop,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';

const PLATFORM_GUIDES = {
  android: {
    name: 'Android (Play Store & Web App)',
    badge: 'Android 10+ • 24 MB',
    primaryBtn: 'Download VisaConnect APK / Play Store',
    steps: [
      {
        num: '01',
        title: 'Open VisaConnect in Chrome or Play Store',
        desc: 'Visit VisaConnect on Google Chrome for Android or tap "Get on Google Play" from the button below.',
      },
      {
        num: '02',
        title: 'Tap "Install App" or "Add to Home Screen"',
        desc: 'Open Chrome’s top-right menu (⋮) and select "Install App" to pin VisaConnect directly to your app drawer.',
      },
      {
        num: '03',
        title: 'Enable Passport & WhatsApp Alerts',
        desc: 'Sign in once, upload your passport bio-page to your encrypted vault, and receive real-time embassy & specialist updates.',
      },
    ],
  },
  ios: {
    name: 'iPhone & iPad (App Store & Safari PWA)',
    badge: 'iOS 15+ • 28 MB',
    primaryBtn: 'Download on iOS App Store',
    steps: [
      {
        num: '01',
        title: 'Launch Safari or App Store on iPhone',
        desc: 'Open VisaConnect in Apple Safari (required on iOS for Web App installation) or use the App Store link.',
      },
      {
        num: '02',
        title: 'Tap the Share Icon → "Add to Home Screen"',
        desc: 'Tap the bottom Share button (□↑), scroll down, tap "Add to Home Screen", and confirm "VisaConnect".',
      },
      {
        num: '03',
        title: 'Launch Full-Screen Visa Dashboard',
        desc: 'Open VisaConnect from your iPhone Home Screen with native bottom navigation, offline checklists, and 1-tap WhatsApp connect.',
      },
    ],
  },
  desktop: {
    name: 'Windows & macOS Desktop App',
    badge: 'Chrome / Edge • Instant Install',
    primaryBtn: 'Install Desktop Web App',
    steps: [
      {
        num: '01',
        title: 'Open VisaConnect in Chrome or Microsoft Edge',
        desc: 'Navigate to VisaConnect on your Windows laptop or Mac.',
      },
      {
        num: '02',
        title: 'Click the Install Icon in the Address Bar',
        desc: 'Click the small monitor/download icon on the right side of your URL bar and click "Install".',
      },
      {
        num: '03',
        title: 'Manage Files, Agent Leads & Admin Console',
        desc: 'Runs as a dedicated standalone desktop window for fast document uploads, passport checks, and WhatsApp Web handoffs.',
      },
    ],
  },
};

export default function HowToDownloadPage() {
  const { showToast } = useDemo();
  const [platform, setPlatform] = useState('android');
  const [downloadTriggered, setDownloadTriggered] = useState(false);

  const guide = PLATFORM_GUIDES[platform];

  const handleTriggerInstall = () => {
    setDownloadTriggered(true);
    showToast(`Preparing ${guide.name} installer package...`);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 md:pb-16">
      {/* Top Breadcrumb */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-[15px] py-3 md:px-[30px]">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to VisaConnect Home
          </Link>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800">
            v2.4 • Updated Dec 2026
          </span>
        </div>
      </div>

      {/* HERO BANNER */}
      <section className="bg-royal-navy px-[15px] py-14 text-white md:px-[30px]">
        <div className="mx-auto grid w-full max-w-[1440px] items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Smartphone className="h-3.5 w-3.5" /> Mobile & Desktop Companion App
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">
              How to Download & Install{' '}
              <span className="font-editorial italic text-amber-400">VisaConnect</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300">
              Carry your verified passport badge, embassy document checklists, visa timeline tracker, and direct specialist WhatsApp bridge in your pocket—on Android, iPhone, and Desktop.
            </p>

            {/* Platform Switcher Pills */}
            <div className="mt-7 flex flex-wrap gap-2">
              <button
                onClick={() => setPlatform('android')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                  platform === 'android'
                    ? 'bg-amber-500 text-slate-950 shadow-lg'
                    : 'bg-white/10 text-slate-200 hover:bg-white/15'
                }`}
              >
                <Smartphone className="h-4 w-4" /> Android
              </button>
              <button
                onClick={() => setPlatform('ios')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                  platform === 'ios'
                    ? 'bg-amber-500 text-slate-950 shadow-lg'
                    : 'bg-white/10 text-slate-200 hover:bg-white/15'
                }`}
              >
                <Smartphone className="h-4 w-4" /> iPhone / iOS
              </button>
              <button
                onClick={() => setPlatform('desktop')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                  platform === 'desktop'
                    ? 'bg-amber-500 text-slate-950 shadow-lg'
                    : 'bg-white/10 text-slate-200 hover:bg-white/15'
                }`}
              >
                <Laptop className="h-4 w-4" /> Windows / Mac
              </button>
            </div>
          </div>

          {/* Right QR + Phone Mini Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Scan to Open on Phone
                  </span>
                  <h2 className="mt-0.5 text-lg font-extrabold text-white">Instant Mobile Access</h2>
                </div>
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white p-2 text-slate-950 shadow-md">
                  <QrCode className="h-12 w-12" />
                </div>
              </div>

              <div className="mt-4 space-y-2.5 text-xs text-slate-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>Full mobile bottom-bar navigation</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>Camera / PDF upload for passport & agent KYC</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>1-tap handoff to native WhatsApp on your phone</span>
                </div>
              </div>

              <button
                onClick={handleTriggerInstall}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-3.5 text-xs font-extrabold text-slate-950 shadow-lg transition hover:bg-emerald-400 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>{guide.primaryBtn}</span>
              </button>

              {downloadTriggered && (
                <div className="mt-3 rounded-xl bg-emerald-500/20 px-3.5 py-2.5 text-[11px] font-semibold text-emerald-200 ring-1 ring-emerald-400/30">
                  ✓ Installer link triggered! Follow the 3 steps below for {guide.name}.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* STEP-BY-STEP GUIDE */}
      <section className="mx-auto w-full max-w-[1440px] px-[15px] py-12 md:px-[30px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Installation Walkthrough
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {guide.name}
            </h2>
          </div>
          <span className="rounded-full bg-slate-200 px-3.5 py-1.5 text-xs font-bold text-slate-800">
            {guide.badge}
          </span>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {guide.steps.map((step) => (
            <div
              key={step.num}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 font-mono text-sm font-extrabold text-amber-400">
                {step.num}
              </span>
              <h3 className="mt-4 text-base font-extrabold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{step.desc}</p>
            </div>
          ))}
        </div>

        {/* APP CAPABILITIES */}
        <div className="mt-14 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
                Built for Travelers & Consultants
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Everything Inside the Mobile App
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Whether you are an applicant tracking your Canada study permit or a licensed RCIC/MARA consultant managing client leads, the mobile layout adapts like a native app.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  {
                    icon: FileCheck2,
                    title: 'Mobile Passport Scanner',
                    desc: 'Snap or attach passport bio-pages directly from your phone camera or files.',
                  },
                  {
                    icon: Bell,
                    title: 'Verification Push Alerts',
                    desc: 'Instant notification when Admin approves your passport or agent KYC.',
                  },
                  {
                    icon: MessageCircle,
                    title: 'Direct WhatsApp Bridge',
                    desc: 'Opens native WhatsApp on iOS/Android with pre-filled visa case details.',
                  },
                  {
                    icon: WifiOff,
                    title: 'Offline Document Checklists',
                    desc: 'Access embassy document checklists even while traveling or at VFS centers.',
                  },
                ].map((feat) => (
                  <div
                    key={feat.title}
                    className="rounded-2xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <feat.icon className="h-5 w-5 text-amber-600" />
                    <h3 className="mt-2.5 text-sm font-bold text-slate-900">{feat.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{feat.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Phone Mockup */}
            <div className="flex justify-center lg:col-span-5">
              <div className="w-full max-w-[300px] overflow-hidden rounded-[15px] border-[6px] border-slate-900 bg-slate-950 p-3 text-white shadow-2xl">
                <div className="mx-auto mb-3 h-4 w-24 rounded-full bg-slate-800" />
                <div className="rounded-3xl bg-white p-4 text-slate-900">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-amber-400">
                        <Globe2 className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-extrabold">VisaConnect App</span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-800">
                      <BadgeCheck className="h-3 w-3" /> Verified
                    </span>
                  </div>

                  <div className="mt-3 rounded-2xl bg-slate-900 p-3 text-white">
                    <p className="text-[10px] uppercase tracking-wider text-amber-300">
                      Active Application
                    </p>
                    <p className="mt-0.5 text-sm font-bold">🇨🇦 Canada Study Permit</p>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-700">
                      <div className="h-full w-4/5 rounded-full bg-emerald-400" />
                    </div>
                    <p className="mt-1.5 text-[10px] text-slate-300">
                      Passport Verified • 4/5 Docs Ready
                    </p>
                  </div>

                  <div className="mt-3 space-y-2">
                    <Link
                      to="/customer"
                      className="flex items-center justify-between rounded-xl bg-slate-100 px-3 py-2 text-[11px] font-bold text-slate-800 hover:bg-slate-200"
                    >
                      <span>Open Customer Dashboard</span>
                      <span>→</span>
                    </Link>
                    <Link
                      to="/agent"
                      className="flex items-center justify-between rounded-xl bg-amber-100 px-3 py-2 text-[11px] font-bold text-amber-950 hover:bg-amber-200"
                    >
                      <span>Open Agent Lead Inbox</span>
                      <span>→</span>
                    </Link>
                  </div>

                  <div className="mt-3 flex items-center justify-center gap-1 rounded-xl bg-[#25D366] py-2 text-[11px] font-extrabold text-slate-950">
                    <MessageCircle className="h-3.5 w-3.5" /> Chat Specialist on WhatsApp
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Security Assurance */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-emerald-400" />
            <div>
              <h3 className="text-sm font-bold">Verified Checksums & Browser-Safe Preview</h3>
              <p className="text-xs text-slate-400">
                Try the full mobile app view right now by resizing your browser or opening this URL on your smartphone.
              </p>
            </div>
          </div>
          <Link
            to="/customer"
            className="rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400"
          >
            Launch Mobile Experience →
          </Link>
        </div>
      </section>
    </div>
  );
}
