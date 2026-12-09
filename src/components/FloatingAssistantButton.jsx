import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Maximize2,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import { generateVisaAnswer } from '../utils/visaAssistantEngine';

const QUICK_PROMPTS = [
  'Canada SDS student visa',
  'Germany Opportunity Card',
  'Student loan & blocked account',
  'Tatkal passport & PCC help',
];

export default function FloatingAssistantButton() {
  const { pathname } = useLocation();
  const { countries } = useDemo();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Hi! Ask me about visas across 195 countries, student loans, Tatkal passports, or verified flight itineraries.',
      highlights: ['English & Hindi supported', 'Instant checklist & specialist routing'],
    },
  ]);

  const scrollRef = useRef(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  if (
    pathname === '/customer' ||
    pathname.startsWith('/agent') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/assistant')
  ) {
    return null;
  }

  const handleAsk = (questionText) => {
    const q = (questionText ?? input).trim();
    if (!q) return;

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: q };
    const reply = generateVisaAnswer(q, countries);
    const botMsg = {
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      text: reply.text,
      highlights: reply.highlights || [],
      portalLink: reply.portalLink,
      countryId: reply.countryId,
      countryName: reply.countryName,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!questionText) setInput('');
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 hidden flex-col items-end gap-3 md:flex">
      {/* Sleek Glassmorphic Floating AI Assistant Drawer */}
      {open && (
        <div className="flex h-[500px] w-[380px] flex-col overflow-hidden rounded-[22px] border border-white/60 bg-white/95 shadow-[0_24px_64px_rgba(8,71,186,0.28)] ring-1 ring-[#0847BA]/15 backdrop-blur-2xl transition-all duration-200">
          {/* Header */}
          <div className="bg-royal-navy relative flex items-center justify-between px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FE9203] to-[#f97316] text-white shadow-md">
                <Bot className="h-5 w-5" />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#072663]" />
              </div>
              <div>
                <p className="font-display text-sm font-medium leading-tight text-white">
                  VISAIGO AI Assistant
                </p>
                <p className="text-[10px] text-blue-200">
                  195 Countries • Instant Visa &amp; Loan Guide
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Link
                to="/assistant"
                onClick={() => setOpen(false)}
                title="Open Full AI Workspace"
                className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-[10px] font-medium text-white transition hover:bg-white/20"
              >
                <Maximize2 className="h-3 w-3" />
                <span>Full</span>
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI Assistant"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-blue-100 transition hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[#f6f8fc] p-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                    m.sender === 'user'
                      ? 'bg-[#0847BA] text-white'
                      : 'border border-[#e7e8ec] bg-white text-[#0a0a0b]'
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>

                  {m.highlights && m.highlights.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1 border-t border-[#f0f1f4] pt-2">
                      {m.highlights.slice(0, 3).map((hl) => (
                        <span
                          key={hl}
                          className="rounded-md bg-[#eaf1ff] px-2 py-0.5 text-[10px] font-medium text-[#0847BA]"
                        >
                          {hl}
                        </span>
                      ))}
                    </div>
                  )}

                  {(m.portalLink || m.countryId) && (
                    <Link
                      to={m.countryId ? `/customer/country/${m.countryId}` : m.portalLink.to}
                      onClick={() => setOpen(false)}
                      className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-[#FE9203] px-2.5 py-1 text-[10px] font-medium text-white hover:bg-[#e58200]"
                    >
                      <span>
                        {m.countryName
                          ? `Explore ${m.countryName}`
                          : m.portalLink?.label || 'Open Guide'}
                      </span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </div>
            ))}

            {/* Quick Suggestion Chips */}
            <div className="pt-1">
              <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
                Quick Topics
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleAsk(prompt)}
                    className="rounded-xl border border-[#d6e4ff] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0847BA] transition hover:border-[#0847BA] hover:bg-[#eaf1ff] cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk();
            }}
            className="flex items-center gap-2 border-t border-[#e7e8ec] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about visa, student loan, or passport..."
              className="flex-1 rounded-xl border border-[#e7e8ec] bg-[#f8fafc] px-3 py-2 text-xs text-[#0a0a0b] outline-none focus:border-[#0847BA] focus:bg-white"
            />
            <button
              type="submit"
              aria-label="Send question"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0847BA] text-white shadow-sm transition hover:bg-[#06358E] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* ICON-ONLY FLOATING AI BUTTON (Top-Class Squircle Emblem) */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close AI Immigration Assistant' : 'Open AI Immigration Assistant'}
        className="group relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0847BA] via-[#0B54DA] to-[#063288] text-white shadow-[0_14px_34px_rgba(8,71,186,0.42)] ring-2 ring-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(8,71,186,0.52)] active:scale-95 cursor-pointer"
      >
        {/* Subtle Hover Tooltip */}
        {!open && (
          <span className="pointer-events-none absolute right-16 whitespace-nowrap rounded-xl bg-[#0a0a0b] px-3 py-1.5 text-[11px] font-medium text-white opacity-0 shadow-lg transition-all duration-200 group-hover:opacity-100">
            AI Assistant
          </span>
        )}

        {/* Inner Glow Emblem */}
        {open ? (
          <X className="h-6 w-6 text-white transition-transform duration-200" />
        ) : (
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FE9203] to-[#f97316] shadow-inner transition-transform duration-300 group-hover:scale-105">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
        )}

        {/* Live Status Dot */}
        {!open && (
          <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
          </span>
        )}
      </button>
    </div>
  );
}
