import React from 'react';
import { BadgeCheck, Globe, ShieldCheck } from 'lucide-react';

export default function PassportPreviewCard({
  fullName = 'ALEX MORGAN',
  passportNumber = 'DEMO842910',
  nationality = 'UNITED STATES',
  dob = '1996-05-14',
  expiry = '2031-08-22',
  status = 'not_submitted',
}) {
  const isVerified = status === 'verified';
  const isPending = status === 'pending';

  return (
    <div className="bg-royal-navy relative overflow-hidden rounded-2xl border border-blue-900/40 p-5 text-white shadow-xl">
      {/* Subtle geometric watermark */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -right-4 -top-4 h-28 w-28 rounded-full border border-amber-400/20" />

      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-amber-400" />
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
            Passport Bio Preview
          </span>
        </div>
        {isVerified ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/40">
            <BadgeCheck className="h-3.5 w-3.5" /> Verified
          </span>
        ) : isPending ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/40">
            Pending Review
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-700 px-2.5 py-0.5 text-xs font-medium text-slate-300">
            Demo Draft
          </span>
        )}
      </div>

      <div className="mt-4 flex min-w-0 items-start gap-3 sm:gap-4">
        {/* Photo placeholder */}
        <div className="flex h-20 w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-white/15 bg-white/5 text-center sm:h-24 sm:w-20">
          <ShieldCheck className="h-6 w-6 text-amber-300/80 sm:h-7 sm:w-7" />
          <span className="mt-1 text-[8px] uppercase tracking-wider text-slate-400 sm:text-[9px]">
            Biometric
          </span>
        </div>

        <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-2.5 gap-y-2 text-xs sm:gap-x-3">
          <div className="col-span-2 min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Full Name</p>
            <p className="truncate font-mono text-sm font-bold tracking-wide text-white">
              {(fullName || 'SAMPLE TRAVELER').toUpperCase()}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Passport No.</p>
            <p className="truncate font-mono font-semibold text-amber-300">
              {(passportNumber || 'DEMO000000').toUpperCase()}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Nationality</p>
            <p className="truncate font-mono font-semibold text-white">
              {(nationality || 'USA').toUpperCase()}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Date of Birth</p>
            <p className="truncate font-mono text-slate-200">{dob || '1996-05-14'}</p>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Expiry Date</p>
            <p className="truncate font-mono text-slate-200">{expiry || '2031-08-22'}</p>
          </div>
        </div>
      </div>

      {/* MRZ Strip */}
      <div className="mt-4 overflow-hidden break-all rounded-lg bg-black/35 px-3 py-2 font-mono text-[9px] leading-relaxed tracking-[0.08em] text-slate-400 sm:text-[10px] sm:tracking-[0.14em]">
        P&lt;DEMO&lt;&lt;{(fullName || 'TRAVELER').replace(/\s+/g, '<').toUpperCase()}
        &lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
        <br />
        {(passportNumber || 'DEMO842910').toUpperCase()}0DEMO9605148M3108224&lt;&lt;&lt;&lt;&lt;04
      </div>
    </div>
  );
}
