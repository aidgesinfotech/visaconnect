import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Briefcase,
  Download,
  Home,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

export default function MobileBottomBar() {
  const { pathname } = useLocation();

  const items = [
    { to: '/', label: 'Home', icon: Home, match: (p) => p === '/' },
    {
      to: '/customer',
      label: 'Customer',
      icon: UserCheck,
      match: (p) => p.startsWith('/customer'),
    },
    {
      to: '/agent',
      label: 'Agent',
      icon: Briefcase,
      match: (p) => p.startsWith('/agent'),
    },
    {
      to: '/admin',
      label: 'Admin',
      icon: ShieldCheck,
      match: (p) => p.startsWith('/admin'),
    },
    {
      to: '/how-to-download',
      label: 'Get App',
      icon: Download,
      match: (p) => p.startsWith('/how-to-download'),
    },
  ];

  return (
    <nav
      aria-label="Mobile app navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 px-2 pb-2 pt-1.5 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] backdrop-blur-lg md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        {items.map((item) => {
          const active = item.match(pathname);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center rounded-2xl py-1.5 text-[10px] font-bold transition ${
                active
                  ? 'bg-slate-900 text-amber-400 shadow-sm'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <item.icon className={`h-4 w-4 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
              <span className="mt-1 tracking-tight">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
