import React from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';

export default function Footer() {
  const { siteSettings, countries } = useDemo();

  const socialLinks = [
    { label: 'Instagram', url: siteSettings?.socialInstagram },
    { label: 'LinkedIn', url: siteSettings?.socialLinkedin },
    { label: 'YouTube', url: siteSettings?.socialYoutube },
    { label: 'Facebook', url: siteSettings?.socialFacebook },
    { label: 'X / Twitter', url: siteSettings?.socialX },
  ].filter((s) => Boolean(s.url && s.url.trim()));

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
                src={siteSettings?.logoUrl || '/logo.png'}
                alt={`${siteSettings?.brandName || 'VISAIGO'} — ${siteSettings?.tagline || ''}`}
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-blue-100/85">
              {siteSettings?.footerDescription}
            </p>

            {/* Business Contact Details (Admin-editable) */}
            <div className="mt-4 space-y-1.5 text-xs text-blue-100/90">
              {siteSettings?.supportEmail && (
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#FE9203]" />
                  <span>{siteSettings.supportEmail}</span>
                </p>
              )}
              {siteSettings?.supportPhone && (
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[#FE9203]" />
                  <span>{siteSettings.supportPhone}</span>
                </p>
              )}
              {siteSettings?.officeAddress && (
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#FE9203]" />
                  <span>{siteSettings.officeAddress}</span>
                </p>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs text-white">
                <ShieldCheck className="h-3.5 w-3.5 text-[#FE9203]" />
                Encrypted KYC &amp; Verified Specialists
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
                <Link to="/destinations" className="transition hover:text-[#FE9203]">
                  All {countries.length || 195} Countries
                </Link>
              </li>
              <li>
                <Link to="/customer/country/canada" className="transition hover:text-[#FE9203]">
                  Canada Study &amp; Express Entry
                </Link>
              </li>
              <li>
                <Link
                  to="/customer/country/united-kingdom"
                  className="transition hover:text-[#FE9203]"
                >
                  UK Skilled Worker &amp; CAS
                </Link>
              </li>
              <li>
                <Link to="/customer/country/australia" className="transition hover:text-[#FE9203]">
                  Australia Subclass 500 &amp; 189
                </Link>
              </li>
              <li>
                <Link to="/customer/country/germany" className="transition hover:text-[#FE9203]">
                  Germany Opportunity Card
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-wider text-white">Services</h4>
            <ul className="mt-3 space-y-2 text-sm text-blue-100/80">
              <li>
                <Link to="/customer" className="transition hover:text-[#FE9203]">
                  Customer Visa Portal
                </Link>
              </li>
              <li>
                <Link to="/student-loan-agents" className="transition hover:text-[#FE9203]">
                  Student Loan Agents (Free)
                </Link>
              </li>
              <li>
                <Link to="/passport-agents" className="transition hover:text-[#FE9203]">
                  Passport Agents (Free)
                </Link>
              </li>
              <li>
                <Link to="/flight-ticket-agents" className="transition hover:text-[#FE9203]">
                  Flight Ticket Agents (Free)
                </Link>
              </li>
              <li>
                <Link
                  to="/assistant"
                  className="inline-flex items-center gap-1 transition hover:text-[#FE9203]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#FE9203]" /> AI Assistant
                </Link>
              </li>
              <li>
                <Link to="/how-to-download" className="transition hover:text-[#FE9203]">
                  How to Download App
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-wider text-white">Legal &amp; Social</h4>
            <ul className="mt-3 space-y-2 text-sm text-blue-100/80">
              <li>
                <Link to="/privacy" className="transition hover:text-[#FE9203]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition hover:text-[#FE9203]">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/refunds" className="transition hover:text-[#FE9203]">
                  Refund Policy
                </Link>
              </li>
            </ul>

            {socialLinks.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {socialLinks.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] text-white transition hover:bg-[#FE9203]"
                  >
                    <span>{s.label}</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-blue-200/80 sm:flex-row">
          <p>
            © 2026 {siteSettings?.brandName || 'VISAIGO'}® — {siteSettings?.tagline || 'Fly · Travel · Settle · Thrive'}.
          </p>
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
