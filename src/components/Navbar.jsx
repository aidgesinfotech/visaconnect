import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Briefcase, ChevronDown, Download, FileCheck2, Globe2, House, Landmark, Menu, Plane, Scale, ShieldCheck, Sparkles, UserCheck, X } from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import CountryFlag from './CountryFlag';

const services = [
  { path: '/student-loan-agents', label: 'Student Loans', description: 'Funding and loan paperwork', icon: Landmark },
  { path: '/passport-agents', label: 'Passport Assistance', description: 'Applications, renewals and Tatkal', icon: ShieldCheck },
  { path: '/flight-ticket-agents', label: 'Flight Tickets', description: 'Student fares and international routes', icon: Plane },
  { path: '/visa-verifiers', label: 'Visa Verifiers', description: 'Application and document review', icon: FileCheck2 },
  { path: '/legal-advisors', label: 'Legal Advisors', description: 'Immigration guidance and appeals', icon: Scale },
];
const tools = [
  { path: '/assistant', label: 'AI Assistant', icon: Sparkles },
  { path: '/how-to-download', label: 'Get App', icon: Download },
];
const popularIds = ['canada', 'united-kingdom', 'united-states', 'australia', 'germany', 'united-arab-emirates'];
const navLink = 'inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] px-3 text-[13px] font-semibold text-[#344b69] transition-colors hover:bg-[#edf4ff] hover:text-[#0847BA] focus-visible:outline-2 focus-visible:outline-[#0847BA] aria-current:bg-[#eaf2ff] aria-current:text-[#0847BA]';
const rowLink = 'flex min-h-11 items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-sm font-semibold text-[#24456c] transition-colors hover:bg-[#edf4ff] focus-visible:outline-2 focus-visible:outline-[#0847BA] aria-current:bg-[#eaf2ff] aria-current:text-[#0847BA]';

export default function Navbar() {
  const { activeCustomer, countries, siteSettings } = useDemo();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(null);
  const header = useRef(null);
  const opener = useRef(null);
  const popular = popularIds.map((id) => countries.find((country) => country.id === id)).filter(Boolean);

  function toggleMenu(event, id) {
    opener.current = event.currentTarget;
    setMenu((previous) => previous === id ? null : id);
  }

  useEffect(() => {
    if (!menu) return;
    function outside(event) {
      if (!header.current?.contains(event.target)) setMenu(null);
    }
    function escape(event) {
      if (event.key === 'Escape') {
        setMenu(null);
        opener.current?.focus();
      }
    }
    const desktop = window.matchMedia('(min-width: 1024px)');
    function closeOnDesktop(event) {
      if (event.matches) setMenu(null);
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    desktop.addEventListener('change', closeOnDesktop);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
      desktop.removeEventListener('change', closeOnDesktop);
    };
  }, [menu]);

  useEffect(() => {
    if (menu !== 'mobile') return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menu]);

  const close = () => setMenu(null);
  const active = (path) => pathname === path ? 'page' : undefined;
  const destinationsActive = pathname === '/destinations' || pathname.startsWith('/customer/country/') || pathname.startsWith('/country/');
  const servicesActive = services.some(({ path }) => pathname === path) || pathname.startsWith('/specialists/') || pathname === '/join-as-agent';
  const joinLink = <Link to="/join-as-agent" onClick={close} aria-current={active('/join-as-agent')} className={rowLink}>
    <Briefcase aria-hidden="true" className="size-4 shrink-0 text-[#0847BA]" /> Join as an agent
  </Link>;

  return (
    <header ref={header} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }} className="pointer-events-none fixed inset-x-0 top-0 z-50 bg-transparent px-[15px] pt-3 md:px-[30px]">
      <div className="pointer-events-auto relative mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between gap-2 rounded-2xl border-0 bg-white/80 px-2.5 shadow-[0_14px_44px_-18px_rgba(16,45,88,.42)] backdrop-blur-2xl sm:h-16 sm:gap-4 sm:px-4">
        <Link to="/" onClick={close} className="flex min-w-0 shrink items-center rounded-[12px] focus-visible:outline-2 focus-visible:outline-[#0847BA]">
          <img src={siteSettings?.logoUrl || '/logo.png'} alt={siteSettings?.brandName || 'VISAIGO'} className="h-[57px] w-auto max-w-full object-contain object-left" />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-0.5 lg:flex">
          {[
            { id: 'destinations', label: 'Destinations', current: destinationsActive },
            { id: 'services', label: 'Specialists', current: servicesActive },
          ].map(({ id, label, current }) => (
            <div key={id}>
              <button type="button" aria-expanded={menu === id} aria-controls={`nav-${id}`} onClick={(event) => toggleMenu(event, id)} className={`${navLink} cursor-pointer ${current || menu === id ? 'bg-[#eaf2ff] text-[#0847BA]' : ''}`}>
                {label} <ChevronDown aria-hidden="true" className={`size-3.5 transition-transform ${menu === id ? 'rotate-180' : ''}`} />
              </button>
              {menu === id && (
                <div id={`nav-${id}`} className="absolute inset-x-4 top-full mx-auto mt-2 max-w-[680px] rounded-[15px] border border-[#dfe9f8] bg-white p-3.5 shadow-[0_18px_40px_-14px_rgba(16,45,88,.32)]">
                  <div className="mb-2 flex items-center justify-between gap-3 border-b border-[#e9eff8] px-2 pb-2">
                    <p className="text-sm font-semibold text-[#142a49]">{id === 'destinations' ? 'Popular destinations' : 'Find a specialist · free for customers'}</p>
                    {id === 'destinations' && <Link to="/destinations" onClick={close} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0847BA] hover:underline">All {countries.length || 195} countries <ArrowUpRight aria-hidden="true" className="size-4" /></Link>}
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {id === 'destinations' ? popular.map((country) => (
                      <Link key={country.id} to={`/customer/country/${country.id}`} onClick={close} className={rowLink}>
                        <span aria-hidden="true"><CountryFlag country={country} size="md" /></span>
                        <span className="min-w-0">{country.name}</span>
                      </Link>
                    )) : services.map(({ path, label: name, description, icon: Icon }) => (
                      <Link key={path} to={path} onClick={close} aria-current={active(path)} className={rowLink}>
                        <span className="grid size-9 shrink-0 place-items-center rounded-[9px] bg-[#edf4ff] text-[#0847BA]"><Icon aria-hidden="true" className="size-4" /></span>
                        <span className="min-w-0">{name}<span className="mt-0.5 block text-xs font-normal text-[#52647b]">{description}</span></span>
                      </Link>
                    ))}
                    {id === 'services' && joinLink}
                  </div>
                </div>
              )}
            </div>
          ))}
          <a href="/#how-it-works" onClick={close} className={navLink}>How it works</a>
          <a href="/#visa-categories" onClick={close} className={navLink}>Visa Types</a>
          {tools.map(({ path, label, icon: Icon }) => (
            <Link key={path} to={path} onClick={close} aria-current={active(path)} className={navLink}><Icon aria-hidden="true" className="size-4 text-[#0847BA]" /> {label}</Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link to="/customer" onClick={close} className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-[12px] bg-[#0847BA] px-3 text-xs font-semibold text-white shadow-[inset_0_1px_1px_rgba(255,255,255,.28),inset_0_-3px_6px_rgba(5,34,94,.3)] transition-colors hover:bg-[#063b9d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0847BA] sm:px-4 sm:text-sm">
            <UserCheck aria-hidden="true" className="size-4 shrink-0" /> {activeCustomer ? 'Dashboard' : 'Sign In'}
          </Link>
          <button type="button" onClick={(event) => toggleMenu(event, 'mobile')} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-[11px] border border-[#dce8f8] bg-[#f3f7fd] text-[#0847BA] focus-visible:outline-2 focus-visible:outline-[#0847BA] lg:hidden" aria-label="Toggle navigation" aria-expanded={menu === 'mobile'} aria-controls="nav-mobile">
            {menu === 'mobile' ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </div>

      {menu === 'mobile' ? (
        <div className="pointer-events-auto fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-[#041438]/40 backdrop-blur-[2px]"
            aria-label="Close menu"
            onClick={close}
          />
          <aside
            id="nav-mobile"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="absolute inset-y-0 right-0 flex h-dvh w-[min(100dvw,16.5rem)] animate-[slideInRight_.24s_ease-out] flex-col overflow-hidden border-l border-[#e6edf7] bg-white shadow-[-12px_0_36px_-18px_rgba(8,35,90,.4)]"
          >
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#eef2f8] px-3 py-2.5">
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8a97ab] uppercase">Menu</p>
              <button
                type="button"
                onClick={close}
                className="grid size-8 cursor-pointer place-items-center rounded-lg text-[#52647b] hover:bg-[#f3f7fd] hover:text-[#0847BA]"
                aria-label="Close menu"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>

            <nav className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-2 py-3">
              <div className="space-y-0.5">
                {[
                  { to: '/', label: 'Home', icon: House, current: active('/') },
                  { to: '/destinations', label: 'Destinations', icon: Globe2, current: destinationsActive ? 'page' : undefined },
                  { href: '/#how-it-works', label: 'How it works', icon: Sparkles },
                  { href: '/#visa-categories', label: 'Visa Types', icon: FileCheck2 },
                ].map((item) => {
                  const Icon = item.icon;
                  const cls = 'flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-semibold text-[#24456c] transition-colors hover:bg-[#f4f8fd] aria-current:bg-[#edf4ff] aria-current:text-[#0847BA]';
                  const inner = (
                    <>
                      <Icon aria-hidden="true" className="size-3.5 shrink-0 text-[#0847BA]" />
                      <span className="truncate">{item.label}</span>
                    </>
                  );
                  return item.href ? (
                    <a key={item.label} href={item.href} onClick={close} className={cls}>{inner}</a>
                  ) : (
                    <Link key={item.label} to={item.to} onClick={close} aria-current={item.current} className={cls}>{inner}</Link>
                  );
                })}
              </div>

              <div>
                <p className="px-2.5 pb-1 text-[10px] font-semibold tracking-[0.16em] text-[#9bb0c9] uppercase">Specialists</p>
                <div className="space-y-0.5">
                  {services.map(({ path, label, icon: Icon }) => (
                    <Link
                      key={path}
                      to={path}
                      onClick={close}
                      aria-current={active(path)}
                      className="flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-semibold text-[#24456c] transition-colors hover:bg-[#f4f8fd] aria-current:bg-[#edf4ff] aria-current:text-[#0847BA]"
                    >
                      <Icon aria-hidden="true" className="size-3.5 shrink-0 text-[#0847BA]" />
                      <span className="truncate">{label}</span>
                    </Link>
                  ))}
                  <Link
                    to="/join-as-agent"
                    onClick={close}
                    aria-current={active('/join-as-agent')}
                    className="flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-semibold text-[#24456c] transition-colors hover:bg-[#f4f8fd] aria-current:bg-[#edf4ff] aria-current:text-[#0847BA]"
                  >
                    <Briefcase aria-hidden="true" className="size-3.5 shrink-0 text-[#0847BA]" />
                    <span className="truncate">Join as agent</span>
                  </Link>
                </div>
              </div>

              {popular.length ? (
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2 px-2.5">
                    <p className="text-[10px] font-semibold tracking-[0.16em] text-[#9bb0c9] uppercase">Popular</p>
                    <Link to="/destinations" onClick={close} className="text-[11px] font-semibold text-[#0847BA]">
                      All
                    </Link>
                  </div>
                  <div className="space-y-0.5">
                    {popular.slice(0, 4).map((country) => (
                      <Link
                        key={country.id}
                        to={`/customer/country/${country.id}`}
                        onClick={close}
                        className="flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-semibold text-[#24456c] transition-colors hover:bg-[#f4f8fd]"
                      >
                        <span aria-hidden="true" className="shrink-0"><CountryFlag country={country} size="sm" /></span>
                        <span className="truncate">{country.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}

              <div>
                <p className="px-2.5 pb-1 text-[10px] font-semibold tracking-[0.16em] text-[#9bb0c9] uppercase">Tools</p>
                <div className="space-y-0.5">
                  {tools.map(({ path, label, icon: Icon }) => (
                    <Link
                      key={path}
                      to={path}
                      onClick={close}
                      aria-current={active(path)}
                      className="flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-semibold text-[#24456c] transition-colors hover:bg-[#f4f8fd] aria-current:bg-[#edf4ff] aria-current:text-[#0847BA]"
                    >
                      <Icon aria-hidden="true" className="size-3.5 shrink-0 text-[#0847BA]" />
                      <span className="truncate">{label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </nav>

            <div className="shrink-0 border-t border-[#eef2f8] p-2.5">
              <Link
                to="/customer"
                onClick={close}
                className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0847BA] text-xs font-semibold text-white"
              >
                <UserCheck aria-hidden="true" className="size-3.5" />
                {activeCustomer ? 'Dashboard' : 'Sign In'}
              </Link>
            </div>
          </aside>
        </div>
      ) : null}
    </header>
  );
}
