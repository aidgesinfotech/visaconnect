import React from 'react';
import { Link } from 'react-router-dom';
import { Download, ShieldCheck, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[#e4ecfa] bg-[#062b73] pb-24 text-blue-100 md:pb-12">
      <div className="mx-auto w-full max-w-[1440px] px-[15px] py-12 md:px-[30px]">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link
              to="/"
              className="inline-flex items-center rounded-2xl bg-white px-4 py-2 shadow-sm"
            >
              <img
                src="/logo.png"
                alt="VISAIGO — Fly Travel Settle Thrive"
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-blue-100/85">
              Global visa readiness, passport verification, AI immigration guidance, and direct WhatsApp connections with regulated specialists across 12 countries.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs text-white">
                <ShieldCheck className="h-3.5 w-3.5 text-[#FE9203]" />
                Encrypted Document Preview
              </span>
              <Link
                to="/how-to-download"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FE9203] px-3 py-1.5 text-xs text-white hover:bg-[#e07e00]"
              >
                <Download className="h-3.5 w-3.5" />
                Get Mobile App
              </Link>
            </div>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-wider text-white">Destinations</h4>
            <ul className="mt-3 space-y-2 text-sm text-blue-100/80">
              <li>
                <Link to="/destinations" className="hover:text-[#FE9203] transition">
                  All 12 Destinations
                </Link>
              </li>
              <li>
                <Link to="/customer/country/canada" className="hover:text-[#FE9203] transition">
                  Canada Study & Express Entry
                </Link>
              </li>
              <li>
                <Link to="/customer/country/united-kingdom" className="hover:text-[#FE9203] transition">
                  UK Skilled Worker & CAS
                </Link>
              </li>
              <li>
                <Link to="/customer/country/australia" className="hover:text-[#FE9203] transition">
                  Australia Subclass 500 & 189
                </Link>
              </li>
              <li>
                <Link to="/customer/country/germany" className="hover:text-[#FE9203] transition">
                  Germany Opportunity Card
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-wider text-white">Traveler Tools</h4>
            <ul className="mt-3 space-y-2 text-sm text-blue-100/80">
              <li>
                <Link to="/customer" className="hover:text-[#FE9203] transition">
                  Customer Visa Portal
                </Link>
              </li>
              <li>
                <Link to="/destinations" className="hover:text-[#FE9203] transition">
                  Browse 12 Countries
                </Link>
              </li>
              <li>
                <Link
                  to="/assistant"
                  className="inline-flex items-center gap-1 hover:text-[#FE9203] transition"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#FE9203]" /> AI Assistant
                </Link>
              </li>
              <li>
                <Link to="/how-to-download" className="hover:text-[#FE9203] transition">
                  How to Download App
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-wider text-white">Legal & Policies</h4>
            <ul className="mt-3 space-y-2 text-sm text-blue-100/80">
              <li>
                <Link to="/privacy" className="hover:text-[#FE9203] transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#FE9203] transition">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/refunds" className="hover:text-[#FE9203] transition">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-blue-200/80 sm:flex-row">
          <p>© 2026 VISAIGO® — Fly • Travel • Settle • Thrive. Immigration Advisory Demo Platform.</p>
          <div className="flex items-center gap-3">
            <Link to="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <span>·</span>
            <Link to="/terms" className="hover:text-white">
              Terms
            </Link>
            <span>·</span>
            <Link to="/refunds" className="hover:text-white">
              Refunds
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
