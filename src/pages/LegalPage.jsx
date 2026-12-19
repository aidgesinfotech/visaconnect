import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, RefreshCw, ShieldCheck } from 'lucide-react';

const POLICIES = {
  privacy: {
    title: 'Privacy Policy',
    icon: ShieldCheck,
    updated: 'December 2026',
    intro:
      'VISAIGO respects applicant and partner privacy. Account credentials, passport metadata, and media documents are stored securely via encrypted MySQL and verified Hostinger asset storage.',
    sections: [
      {
        heading: '1. Passport & Identity Verification',
        body: 'Uploaded passport scans, license documents, face selfies, office videos, and bank details are encrypted in transit and stored strictly for KYC verification and compliance audits.',
      },
      {
        heading: '2. In-app chat consultations',
        body: 'When you start a consultation with a verified specialist, messaging happens inside VISAIGO chat. Your verified profile, destination, and selected requirement stay attached to the conversation while your country pass is active.',
      },
      {
        heading: '3. Data Retention & Deletion',
        body: 'Users and verified partners may request updates or asset removal directly through their portal settings or by contacting support.',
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
        body: 'VISAIGO is a marketplace that connects customers with independent verified agents. We do not provide visas. Visa decisions are issued only by embassies, high commissions, and immigration ministries.',
      },
      {
        heading: '2. Partner Verification & Subscriptions',
        body: 'Agents must complete partner verification and maintain an active membership to appear for customers who unlock their country with a pass.',
      },
      {
        heading: '3. Platform fees vs visa fees',
        body: 'Country pass fees unlock access to trusted verified agents on VISAIGO. We do not publish visa/embassy fees or agent consultation prices as platform information.',
      },
    ],
  },
  refunds: {
    title: 'Refund & Cancellation Policy',
    icon: RefreshCw,
    updated: 'December 2026',
    intro:
      'Transparent cancellation and refund guidelines for Country Access passes and Agent Partner subscriptions.',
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
      <div className="border-b border-[#dce8f8] bg-linear-to-b from-[#0b2f6b] via-[#0847BA] to-[#eaf2ff] px-[15px] pt-24 pb-8 md:px-[30px] md:pt-28 md:pb-10">
        <div className="mx-auto w-full max-w-[1440px]">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-white/70 bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#142a49] shadow-[0_12px_32px_-16px_rgba(8,40,96,.45)] backdrop-blur-2xl transition hover:bg-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#0847BA]" /> Back to Home
            </Link>
            <div className="inline-flex gap-1 rounded-2xl border border-white/70 bg-white/80 p-1 text-xs shadow-[0_12px_32px_-16px_rgba(8,40,96,.45)] backdrop-blur-2xl">
              <Link to="/privacy" className={`rounded-xl px-3 py-1.5 font-semibold transition ${type === 'privacy' ? 'bg-[#0847BA] text-white' : 'text-[#52647b] hover:bg-white'}`}>
                Privacy
              </Link>
              <Link to="/terms" className={`rounded-xl px-3 py-1.5 font-semibold transition ${type === 'terms' ? 'bg-[#0847BA] text-white' : 'text-[#52647b] hover:bg-white'}`}>
                Terms
              </Link>
              <Link to="/refunds" className={`rounded-xl px-3 py-1.5 font-semibold transition ${type === 'refunds' ? 'bg-[#0847BA] text-white' : 'text-[#52647b] hover:bg-white'}`}>
                Refunds
              </Link>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-3 text-white">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 backdrop-blur-md">
              <IconComp className="h-5 w-5 text-[#FE9203]" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{doc.title}</h1>
              <p className="text-xs text-blue-100">Last updated: {doc.updated}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1440px] px-[15px] pt-8 md:px-[30px]">
        <div className="storsee-card mx-auto max-w-4xl rounded-2xl p-6 sm:p-10">
          <p className="text-sm leading-relaxed text-slate-600">{doc.intro}</p>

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

