import React, { useState } from 'react';
import {
  BadgeCheck,
  CheckCheck,
  ExternalLink,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import CountryFlag from './CountryFlag';

export default function WhatsAppModal() {
  const { whatsappModal, setWhatsappModal, showToast } = useDemo();
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState(null);

  if (!whatsappModal) return null;

  const { agent, customer, country, packageTitle, message, initiator } = whatsappModal;

  const thread = messages || [
    {
      id: 1,
      sender: 'me',
      text: message,
      time: 'Just now',
    },
    {
      id: 2,
      sender: 'them',
      text:
        initiator === 'customer'
          ? `Hi ${customer?.name || 'there'}! Thanks for reaching out on VISAIGO. I've received your ${country?.name || ''} (${packageTitle}) inquiry. Would you like to schedule a quick review today?`
          : `Hi ${agent?.name}! Yes, I'm available today at 4:00 PM to review my documents.`,
      time: 'Just now',
    },
  ];

  const cleanPhone = (
    (initiator === 'customer' ? agent?.whatsapp : customer?.phone) || '+12025550142'
  ).replace(/[^\d]/g, '');

  const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

  const handleSendSim = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    const next = [
      ...thread,
      { id: Date.now(), sender: 'me', text: draft.trim(), time: 'Just now' },
    ];
    setMessages(next);
    setDraft('');
    setTimeout(() => {
      setMessages((curr) => [
        ...(curr || next),
        {
          id: Date.now() + 1,
          sender: 'them',
          text: 'Got it! Sending you the official VISAIGO checklist right here on WhatsApp.',
          time: 'Just now',
        },
      ]);
    }, 650);
  };

  const handleClose = () => {
    setMessages(null);
    setDraft('');
    setWhatsappModal(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-slate-200">
        {/* WhatsApp-themed Header */}
        <div className="flex items-center justify-between bg-[#075E54] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <img
              src={agent?.avatar || '/images/agent-1.jpg'}
              alt={agent?.name}
              className="h-11 w-11 rounded-full border-2 border-emerald-300 object-cover"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold">
                  {initiator === 'customer' ? agent?.name : customer?.name}
                </h3>
                <BadgeCheck className="h-4 w-4 text-emerald-300" />
              </div>
              <p className="text-xs text-emerald-100">
                {initiator === 'customer'
                  ? `${agent?.agency} • ${agent?.whatsappDisplay}`
                  : `Verified Traveler • ${country?.name}`}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="rounded-full p-1.5 text-emerald-100 transition hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Context Banner */}
        <div className="flex items-center justify-between border-b border-emerald-100 bg-emerald-50 px-5 py-2.5 text-xs text-emerald-900">
          <span className="inline-flex items-center gap-1.5">
            <strong>VISAIGO Bridge:</strong>
            <CountryFlag country={country} size="xs" />
            <span>{country?.name} — {packageTitle}</span>
          </span>
          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
            Passport Verified
          </span>
        </div>

        {/* WhatsApp Inquiry Bridge */}
        <div
          className="h-72 space-y-3 overflow-y-auto bg-[#ECE5DD] p-4"
          style={{
            backgroundImage:
              'radial-gradient(rgba(7,94,84,0.06) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        >
          {thread.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.sender === 'me' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                  m.sender === 'me'
                    ? 'rounded-tr-sm bg-[#DCF8C6] text-slate-900'
                    : 'rounded-tl-sm bg-white text-slate-900'
                }`}
              >
                <p>{m.text}</p>
                <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-500">
                  <span>{m.time}</span>
                  {m.sender === 'me' && <CheckCheck className="h-3 w-3 text-sky-500" />}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick reply input */}
        <form
          onSubmit={handleSendSim}
          className="flex items-center gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type a quick inquiry note for WhatsApp..."
            className="flex-1 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs text-slate-900 outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#128C7E] text-white transition hover:bg-[#075E54] cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

        {/* Action Footer: Launch Real WhatsApp */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-3.5">
          <span className="text-xs text-slate-500">
            Connection logged in Agent & Admin panels.
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleClose}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Done
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => showToast('Opening WhatsApp with pre-filled VISAIGO brief!')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-[#20bd5a]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Launch Real WhatsApp</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
