import React from 'react';
import { Link } from 'react-router-dom';
import { Download, Globe2, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#071126] pb-24 text-slate-300 md:pb-12">
      <div className="mx-auto w-full max-w-[1440px] px-[15px] py-12 md:px-[30px]">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-slate-950">
                <Globe2 className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold text-white">
                Visa<span className="text-amber-400">Connect</span>
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              Global visa readiness, passport pre-verification, and licensed immigration advisory connecting applicants directly with RCIC, OISC, and MARA-verified specialists on WhatsApp.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs text-slate-300">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Encrypted Document Preview
              </span>
              <Link
                to="/how-to-download"
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
              >
                <Download className="h-3.5 w-3.5" />
                Get Mobile App
              </Link>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Visa Pathways
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/customer/country/canada" className="hover:text-amber-400 transition">
                  Canada Study & Express Entry
                </Link>
              </li>
              <li>
                <Link to="/customer/country/united-kingdom" className="hover:text-amber-400 transition">
                  UK Skilled Worker & CAS
                </Link>
              </li>
              <li>
                <Link to="/customer/country/australia" className="hover:text-amber-400 transition">
                  Australia Subclass 500 & 189
                </Link>
              </li>
              <li>
                <Link to="/customer/country/germany" className="hover:text-amber-400 transition">
                  Germany Opportunity Card
                </Link>
              </li>
              <li>
                <Link to="/customer/country/united-states" className="hover:text-amber-400 transition">
                  USA F-1 & B1/B2 Consular
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Platform Portals
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/customer" className="hover:text-amber-400 transition">
                  Applicant Portal (Customer)
                </Link>
              </li>
              <li>
                <Link to="/agent" className="hover:text-amber-400 transition">
                  Consultant Portal (Agent)
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-amber-400 transition">
                  Compliance Console (Admin)
                </Link>
              </li>
              <li>
                <Link to="/how-to-download" className="hover:text-amber-400 transition">
                  How to Download App
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Advisory Standards
            </h4>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-400">
              <li>• Passport MRZ Format Check</li>
              <li>• RCIC / MARA / OISC License Audit</li>
              <li>• Transparent Fixed Package Fees</li>
              <li>• Instant WhatsApp Case Handoff</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© 2026 VisaConnect Advisory Platform. Preview build with sample visa & passport records.</p>
          <p>Customer • Agent • Admin • Mobile App Experience</p>
        </div>
      </div>
    </footer>
  );
}
