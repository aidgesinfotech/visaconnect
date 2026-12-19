import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, LogIn, ShieldCheck, UserPlus } from 'lucide-react';

export default function PortalSplitAuth({
  eyebrow,
  heroImage,
  heroAlt,
  headline,
  description,
  badges = [],
  formTitle,
  formSubtitle,
  tabs = null, // optional [{ id, label, icon }]
  activeTab,
  onTabChange,
  backTo = null,
  backLabel = 'Back to website',
  children,
}) {
  return (
    <div className="min-h-screen w-full bg-white p-2.5 sm:p-4 lg:grid lg:grid-cols-2 lg:gap-0">
      {/* LEFT DARK 3D VISUAL CARD */}
      <div className="relative flex min-h-[240px] flex-col justify-between overflow-hidden rounded-[15px] bg-[#040817] p-6 text-white shadow-xl sm:p-10 lg:min-h-[calc(100vh-2rem)]">
        <img
          src={heroImage}
          alt={heroAlt}
          className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#030714] via-[#040a1e]/35 to-[#040a1e]/60" />

        {/* Top Micro Tagline */}
        <div className="relative">
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-blue-100/80">
            {eyebrow}
          </p>
        </div>

        {/* Bottom Headline & Outlined Pills */}
        <div className="relative mt-16 lg:mt-0">
          <h1 className="font-display max-w-md text-3xl font-medium leading-[1.06] tracking-tight text-white sm:text-5xl">
            {headline}
          </h1>
          <p className="mt-3.5 max-w-md text-xs leading-relaxed text-blue-100/80 sm:text-sm">
            {description}
          </p>

          {badges.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {badges.map((b) => (
                <span
                  key={b}
                  className="rounded-[15px] border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/95 backdrop-blur-md"
                >
                  {b}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PURE WHITE AUTH FORM COLUMN */}
      <div className="flex items-center justify-center bg-white px-3 py-8 sm:px-10 lg:px-14">
        <div className="w-full max-w-[400px]">
          {backTo ? (
            <div className="mb-5 flex justify-start lg:justify-end">
              <Link
                to={backTo}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#f4f7fb] px-3.5 py-2 text-xs font-semibold text-[#0847BA] ring-1 ring-[#e3ebf7] transition hover:bg-[#edf4ff]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {backLabel}
              </Link>
            </div>
          ) : null}
          <div className="text-center">
            <h2 className="font-display text-2xl font-medium tracking-tight text-[#0a0a0b] sm:text-[30px]">
              {formTitle}
            </h2>
            <p className="mt-1.5 text-xs text-[#5d6270]">{formSubtitle}</p>
          </div>

          {tabs && tabs.length > 0 && (
            <div className="mt-6 grid grid-cols-2 gap-1 rounded-[15px] border border-[#e7e8ec] bg-[#f8f9fb] p-1">
              {tabs.map((t) => {
                const active = activeTab === t.id;
                const Icon =
                  t.id === 'register' ? UserPlus : t.id === 'admin' ? ShieldCheck : LogIn;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onTabChange?.(t.id)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-[15px] py-2 text-xs font-medium transition cursor-pointer ${
                      active
                        ? 'bg-white text-[#0a0a0b] shadow-xs'
                        : 'text-[#5d6270] hover:text-[#0a0a0b]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
