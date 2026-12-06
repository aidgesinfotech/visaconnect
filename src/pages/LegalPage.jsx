import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, RefreshCw, ShieldCheck } from 'lucide-react';

const POLICIES = {
  privacy: {
    title: 'Privacy Policy',
    icon: ShieldCheck,
    updated: 'December 2026',
    intro:
      'VISAIGO respects applicant and partner privacy. This interactive preview stores sample demonstration data strictly inside your local browser session (localStorage) with no external database collection.',
    sections: [
      {
        heading: '1. Passport & Document Simulation',
        body: 'In demo mode, uploaded passport bio-pages, license certificates, and identity files stay local to your browser preview. Never upload sensitive government IDs when testing public previews.',
      },
      {
        heading: '2. Direct WhatsApp Handoffs',
        body: 'When you initiate a consultation with a verified country specialist, your name, verified passport status badge, target country, and selected visa package are formatted into a pre-filled WhatsApp message.',
      },
      {
        heading: '3. Resetting Session Data',
        body: 'You can clear all sample state, traveler sessions, and admin activity logs at any time using the "Reset" button in the top navigation bar.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    icon: FileText,
    updated: 'December 2026',
    intro:
      'VISAIGO operates as a visa readiness, document pre-audit, and consultant connection marketplace linking verified travelers with independent licensed immigration specialists.',
    sections: [
      {
        heading: '1. Advisory Scope',
        body: 'All visa decisions are issued exclusively by respective national embassies, high commissions, and immigration ministries. VISAIGO consultants provide guidance, document review, and filing preparation.',
      },
      {
        heading: '2. Partner Verification & Subscriptions',
        body: 'Immigration consultants must submit valid regulatory license IDs (such as RCIC, OISC, MARA, or local bar registration) and maintain an active partner subscription to receive applicant leads.',
      },
      {
        heading: '3. Illustrative Timelines & Fees',
        body: 'Processing windows and starting consultation packages displayed in this preview are illustrative benchmarks and may vary by applicant profile and embassy caseload.',
      },
    ],
  },
  refunds: {
    title: 'Refund & Cancellation Policy',
    icon: RefreshCw,
    updated: 'December 2026',
    intro:
      'Transparent cancellation and refund guidelines for 24-hour Country Access passes, visa consultation packages, and Agent Partner subscriptions.',
    sections: [
      {
        heading: '1. Consultation & Country Access Passes',
        body: 'If a scheduled specialist consultation has not yet commenced or no document review deliverable has been issued, applicants may request a refund within 7 days of activation.',
      },
      {
        heading: '2. Agent Partner Subscriptions',
        body: 'Agents may upgrade, downgrade, or cancel Starter, Growth Pro, or Enterprise subscriptions anytime before the next billing cycle renewal.',
      },
      {
        heading: '3. Government & Embassy Fees',
        body: 'Official government visa application fees, biometric center charges (VFS/TLS), and third-party language testing fees are governed by the respective official bodies.',
      },
    ],
  },
};

export default function LegalPage({ type = 'privacy' }) {
  const doc = POLICIES[type] || POLICIES.privacy;
  const IconComp = doc.icon;

  return (
    <div className="min-h-screen bg-[#f6f9ff] pb-20 md:pb-16">
      <div className="border-b border-[#e4ecfa] bg-white">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-[15px] py-3 md:px-[30px]">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#0847BA] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </Link>
          <div className="flex gap-3 text-xs">
            <Link to="/privacy" className={type === 'privacy' ? 'text-[#0847BA]' : 'text-slate-500'}>
              Privacy
            </Link>
            <Link to="/terms" className={type === 'terms' ? 'text-[#0847BA]' : 'text-slate-500'}>
              Terms
            </Link>
            <Link to="/refunds" className={type === 'refunds' ? 'text-[#0847BA]' : 'text-slate-500'}>
              Refunds
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1440px] px-[15px] pt-10 md:px-[30px]">
        <div className="storsee-card mx-auto max-w-4xl rounded-2xl p-6 sm:p-10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0847BA] text-white">
              <IconComp className="h-5 w-5 text-[#FE9203]" />
            </div>
            <div>
              <h1 className="text-2xl text-slate-900 sm:text-3xl">{doc.title}</h1>
              <p className="text-xs text-slate-500">Last updated: {doc.updated}</p>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-slate-600">{doc.intro}</p>

          <div className="mt-8 space-y-6">
            {doc.sections.map((sec) => (
              <div
                key={sec.heading}
                className="rounded-2xl border border-[#e4ecfa] bg-[#f6f9ff] p-5"
              >
                <h2 className="text-base text-[#0847BA]">{sec.heading}</h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{sec.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

