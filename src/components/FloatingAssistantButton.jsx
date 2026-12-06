import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export default function FloatingAssistantButton() {
  const { pathname } = useLocation();

  if (
    pathname === '/customer' ||
    pathname.startsWith('/agent') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/assistant')
  ) {
    return null;
  }

  return (
    <Link
      to="/assistant"
      className="fixed bottom-6 right-6 z-30 hidden items-center gap-2 rounded-2xl bg-[#0847BA] px-4 py-3 text-xs text-white shadow-[0_10px_28px_rgba(8,71,186,0.35)] ring-2 ring-white transition hover:-translate-y-0.5 hover:bg-[#06358E] md:inline-flex"
    >
      <span className="flex h-6 w-6 items-center justify-center rounded-xl bg-[#FE9203] text-white">
        <Sparkles className="h-3.5 w-3.5" />
      </span>
      <span>AI Immigration Assistant</span>
    </Link>
  );
}
