import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bot,
  CheckCheck,
  Lightbulb,
  MessageCircle,
  Mic,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import {
  ALL_DEFAULT_PROMPTS,
  PROMPT_CATEGORIES,
  generateVisaAnswer,
} from '../utils/visaAssistantEngine';

function formatTimeNow() {
  try {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'Now';
  }
}

export default function AssistantPage() {
  const { countries, agents, activeCustomer, initiateWhatsAppConnection, showToast } = useDemo();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      time: formatTimeNow(),
      text: 'Hello! 👋 Welcome to VISAIGO AI Immigration Desk. Ask me anything about Tourist, Student, Work, or PR visas across 12 countries—or tap any prompt below!',
      highlights: [
        'Supports English & Hinglish questions',
        'Fees, IELTS, funds, SOP & study gap advice',
        'Instant country checklists & WhatsApp specialists',
      ],
      followUps: [
        'How do I plan a Canada SDS student visa?',
        'How does Germany Opportunity Card (Chancenkarte) work?',
        'How much bank balance & ITR is needed for tourist visa?',
      ],
    },
  ]);

  const [input, setInput] = useState('');
  const [activePromptCat, setActivePromptCat] = useState('Student');
  const [mobilePromptsOpen, setMobilePromptsOpen] = useState(false);
  const [voiceLang, setVoiceLang] = useState('en-IN');
  const [speakAloud, setSpeakAloud] = useState(false);
  const [listening, setListening] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const logRef = useRef(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const speakText = (text) => {
    if (!speakAloud || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = /[\u0900-\u097F]/.test(text) ? 'hi-IN' : voiceLang;
    window.speechSynthesis.speak(utterance);
  };

  const sendMessage = (textToSend) => {
    const clean = textToSend.trim();
    if (!clean || isTyping) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: clean,
      time: formatTimeNow(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setMobilePromptsOpen(false);
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateVisaAnswer(clean, countries);
      const botMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        time: formatTimeNow(),
        text: reply.text,
        highlights: reply.highlights || [],
        countryId: reply.countryId || null,
        countryName: reply.countryName || null,
        portalLink: reply.portalLink || null,
        followUps: reply.followUps || [],
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
      speakText(reply.text);
    }, 380);
  };

  const handleVoiceInput = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('Voice recognition is not supported in this browser.', 'info');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = voiceLang;
    setListening(true);
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || '';
      setInput(transcript);
      setListening(false);
    };
    rec.onerror = () => {
      setListening(false);
      showToast('Voice input unavailable. Please type your question.', 'info');
    };
    rec.onend = () => setListening(false);
    rec.start();
  };

  const handleClear = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setMessages([
      {
        id: Date.now(),
        sender: 'bot',
        time: formatTimeNow(),
        text: 'Chat cleared! Ask me anything about visas, documents, fees, IELTS, or country specialists.',
        followUps: ALL_DEFAULT_PROMPTS.slice(0, 3),
      },
    ]);
  };

  const activeCategoryPrompts =
    PROMPT_CATEGORIES.find((c) => c.id === activePromptCat)?.prompts || [];

  const handleQuickSpecialistChat = (countryId) => {
    const targetCountry = countries.find((c) => c.id === countryId) || countries[0];
    const matchedAgent =
      agents.find(
        (a) =>
          a.verificationStatus === 'verified' &&
          a.subscriptionStatus === 'active' &&
          a.countries.includes(targetCountry.id)
      ) || agents[0];

    initiateWhatsAppConnection({
      customer: activeCustomer || {
        id: 'cust-alex',
        name: 'Alex Morgan (Demo)',
        email: 'alex.morgan@visaconnect.demo',
        phone: '+1 202 555 0142',
        verificationStatus: 'verified',
      },
      agent: matchedAgent,
      country: targetCountry,
      packageInfo: targetCountry.packages[0],
      initiator: 'customer',
    });
  };

  return (
    <div className="h-[100dvh] w-full bg-[#ECE5DD] md:h-auto md:min-h-[calc(100vh-88px)] md:bg-[#f6f9ff] md:py-6">
      <div className="mx-auto flex h-full w-full max-w-[1440px] flex-col md:grid md:grid-cols-12 md:gap-6 md:px-[30px]">
        {/* DESKTOP LEFT PANEL: Categorized 24+ Default Prompts Library */}
        <aside className="hidden space-y-4 md:col-span-4 md:block lg:col-span-4">
          <div className="storsee-card rounded-2xl p-5">
            <div className="flex items-center justify-between border-b border-[#f0f1f4] pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0847BA] text-white">
                  <Sparkles className="h-5 w-5 text-[#FE9203]" />
                </div>
                <div>
                  <h1 className="text-base text-[#0a0a0b]">AI Immigration Assistant</h1>
                  <p className="text-[11px] text-[#5d6270]">26+ Pre-Built Expert Prompts</p>
                </div>
              </div>
              <Link
                to="/"
                className="rounded-xl border border-[#e7e8ec] bg-[#f6f7f9] px-2.5 py-1 text-[11px] text-[#0847BA] hover:bg-[#eaf1ff]"
              >
                Home
              </Link>
            </div>

            {/* Category Tabs */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {PROMPT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActivePromptCat(cat.id)}
                  className={`rounded-xl px-3 py-1.5 text-[11px] transition cursor-pointer ${
                    activePromptCat === cat.id
                      ? 'bg-[#0847BA] text-white'
                      : 'bg-[#f6f7f9] text-[#3a3a42] hover:bg-[#eaf1ff]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Prompt Buttons */}
            <div className="mt-4 max-h-[380px] space-y-2 overflow-y-auto pr-1">
              {activeCategoryPrompts.map((promptText) => (
                <button
                  key={promptText}
                  onClick={() => sendMessage(promptText)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#e7e8ec] bg-[#f6f7f9] px-3.5 py-2.5 text-left text-xs text-[#0a0a0b] transition hover:border-[#0847BA] hover:bg-[#eaf1ff]/60 cursor-pointer"
                >
                  <span>{promptText}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#FE9203]" />
                </button>
              ))}
            </div>
          </div>

          <div className="storsee-card flex items-start gap-2.5 rounded-2xl p-4 text-xs text-[#5d6270]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0847BA]" />
            <p>
              Ask in English or Hinglish (e.g. “Canada study visa fees kitni hai?”). For 1-on-1 filing, use WhatsApp Specialist buttons inside replies.
            </p>
          </div>
        </aside>

        {/* WHATSAPP-GRADE STICKY CHAT INTERFACE (100% Full-Screen Floating Mobile UI, Tall Card on Desktop) */}
        <section className="relative flex h-full w-full flex-col overflow-hidden bg-[#ECE5DD] md:col-span-8 md:h-[calc(100vh-135px)] md:min-h-[620px] md:rounded-2xl md:border md:border-[#e7e8ec] md:shadow-xl">
          {/* 1. FLOATING GLASS WHATSAPP TOP HEADER (Mobile Floating Pill / Desktop Card Header) */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 p-2.5 md:pointer-events-auto md:static md:p-0">
            <div className="pointer-events-auto flex items-center justify-between gap-2 rounded-[15px] border border-white/20 bg-[#075E54]/92 px-2.5 py-2 text-white shadow-[0_12px_32px_rgba(7,94,84,0.32)] backdrop-blur-xl md:rounded-none md:border-0 md:bg-[#075E54] md:px-4 md:py-3 md:shadow-md">
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  aria-label="Go back"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 md:hidden cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>

                <div className="relative shrink-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#0847BA] shadow-sm sm:h-10 sm:w-10">
                    <Bot className="h-5 w-5 text-[#0847BA]" />
                  </div>
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#075E54] bg-[#25D366]" />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <h2 className="truncate text-xs text-white sm:text-sm">
                      VISAIGO AI Assistant
                    </h2>
                    <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#25D366]" />
                  </div>
                  <p className="truncate text-[10px] text-emerald-100 sm:text-[11px]">
                    {isTyping ? 'typing...' : 'online • 24/7 Visa & Immigration Expert'}
                  </p>
                </div>
              </div>

              {/* Compact Glassy Action Dock */}
              <div className="flex shrink-0 items-center gap-1 rounded-[15px] bg-white/10 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setMobilePromptsOpen((o) => !o)}
                  title="All Default Prompts"
                  className={`inline-flex items-center gap-1 rounded-xl px-2 py-1.5 text-[10px] transition md:hidden cursor-pointer ${
                    mobilePromptsOpen
                      ? 'bg-white text-[#075E54]'
                      : 'bg-[#FE9203] text-white shadow-xs'
                  }`}
                >
                  <Lightbulb className="h-3 w-3" />
                  <span>Prompts</span>
                </button>

                <button
                  type="button"
                  onClick={() => setVoiceLang((l) => (l === 'en-IN' ? 'hi-IN' : 'en-IN'))}
                  title="Toggle Voice Language (English / Hindi)"
                  className="rounded-xl px-2 py-1.5 text-[10px] text-white transition hover:bg-white/15 cursor-pointer"
                >
                  {voiceLang === 'en-IN' ? 'EN' : 'HI'}
                </button>

                <button
                  type="button"
                  onClick={() => setSpeakAloud((s) => !s)}
                  title={speakAloud ? 'Mute voice replies' : 'Read replies aloud'}
                  className={`flex h-7 w-7 items-center justify-center rounded-xl transition cursor-pointer ${
                    speakAloud
                      ? 'bg-[#25D366] text-slate-950'
                      : 'text-white hover:bg-white/15'
                  }`}
                >
                  {speakAloud ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                </button>

                <button
                  type="button"
                  onClick={handleClear}
                  title="Clear chat"
                  className="flex h-7 w-7 items-center justify-center rounded-xl text-white transition hover:bg-white/15 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* FLOATING MOBILE PROMPTS POPOVER CARD */}
          {mobilePromptsOpen && (
            <div className="absolute inset-x-2.5 top-[78px] z-30 rounded-[15px] border border-[#e7e8ec] bg-white/95 p-3.5 shadow-2xl backdrop-blur-xl md:hidden">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs text-[#0847BA]">All Pre-Default Visa Prompts</span>
                <button
                  onClick={() => setMobilePromptsOpen(false)}
                  className="rounded-lg bg-[#f6f7f9] p-1 text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
                {PROMPT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActivePromptCat(cat.id)}
                    className={`shrink-0 rounded-xl px-2.5 py-1 text-[11px] ${
                      activePromptCat === cat.id
                        ? 'bg-[#0847BA] text-white'
                        : 'bg-[#f6f7f9] text-slate-700'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <div className="max-h-48 space-y-1.5 overflow-y-auto">
                {activeCategoryPrompts.map((p) => (
                  <button
                    key={p}
                    onClick={() => sendMessage(p)}
                    className="flex w-full items-center justify-between rounded-xl border border-[#e7e8ec] bg-[#f6f7f9] px-3 py-2 text-left text-xs text-[#0a0a0b]"
                  >
                    <span>{p}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#FE9203]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 2. WHATSAPP WALLPAPER MESSAGE SCROLL AREA */}
          <div
            ref={logRef}
            className="flex-1 space-y-3 overflow-y-auto px-3 pb-[118px] pt-[80px] sm:px-5 md:py-4"
            style={{
              backgroundImage:
                'radial-gradient(rgba(7, 94, 84, 0.08) 1.2px, transparent 1.2px)',
              backgroundSize: '20px 20px',
            }}
          >
            {/* Today Date Pill */}
            <div className="flex justify-center">
              <span className="rounded-xl bg-[#E1F3FB] px-3 py-1 text-[10px] uppercase tracking-wider text-slate-600 shadow-xs">
                TODAY • ENCRYPTED VISA DESK
              </span>
            </div>

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm sm:max-w-[78%] ${
                    m.sender === 'user'
                      ? 'bg-[#DCF8C6] text-[#0a0a0b]'
                      : 'bg-white text-[#0a0a0b]'
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>

                  {m.highlights?.length > 0 && (
                    <ul className="mt-2.5 space-y-1 border-t border-slate-100 pt-2 text-[11px] text-[#3a3a42]">
                      {m.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-1.5">
                          <span className="text-[#0847BA]">•</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Inline Action Buttons inside Bot Bubble */}
                  {(m.countryId || m.portalLink) && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2">
                      {m.countryId && (
                        <>
                          <Link
                            to={`/customer/country/${m.countryId}`}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#0847BA] px-3 py-1.5 text-[11px] text-white hover:bg-[#06358E]"
                          >
                            View {m.countryName} →
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleQuickSpecialistChat(m.countryId)}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#25D366] px-3 py-1.5 text-[11px] text-slate-950 hover:bg-[#20bd5a] cursor-pointer"
                          >
                            <MessageCircle className="h-3 w-3" /> WhatsApp Specialist
                          </button>
                        </>
                      )}
                      {m.portalLink && (
                        <Link
                          to={m.portalLink.to}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#FE9203] px-3 py-1.5 text-[11px] text-white hover:bg-[#e07e00]"
                        >
                          {m.portalLink.label}
                        </Link>
                      )}
                    </div>
                  )}

                  {/* Timestamp + WhatsApp Double Tick */}
                  <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-500">
                    <span>{m.time}</span>
                    {m.sender === 'user' && <CheckCheck className="h-3.5 w-3.5 text-[#34B7F1]" />}
                  </div>
                </div>

                {/* Contextual Follow-Up Prompt Chips right below Bot Reply */}
                {m.sender === 'bot' && m.followUps?.length > 0 && (
                  <div className="mt-2 flex max-w-[92%] flex-wrap gap-1.5">
                    {m.followUps.map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => sendMessage(f)}
                        className="rounded-xl border border-[#075E54]/20 bg-white/95 px-2.5 py-1 text-[11px] text-[#075E54] shadow-xs transition hover:bg-[#075E54] hover:text-white cursor-pointer"
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Animated WhatsApp Typing Bubble */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-3 shadow-sm">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
                  <span
                    className="h-2 w-2 animate-bounce rounded-full bg-slate-400"
                    style={{ animationDelay: '0.15s' }}
                  />
                  <span
                    className="h-2 w-2 animate-bounce rounded-full bg-slate-400"
                    style={{ animationDelay: '0.3s' }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 3. FLOATING BOTTOM QUICK PROMPTS + WHATSAPP COMPOSER BAR */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-2.5 pb-2.5 pt-2 md:pointer-events-auto md:static md:border-t md:border-black/5 md:bg-[#F0F2F5] md:px-4 md:py-2.5">
            {/* Swipeable Pre-Default Prompt Chips Strip */}
            <div className="pointer-events-auto mb-2 flex gap-1.5 overflow-x-auto pb-1">
              {ALL_DEFAULT_PROMPTS.slice(0, 12).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => sendMessage(p)}
                  className="shrink-0 rounded-xl border border-slate-200/80 bg-white/95 px-3 py-1 text-[11px] text-[#075E54] shadow-sm backdrop-blur-sm transition hover:border-[#075E54] hover:bg-[#DCF8C6] cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Floating WhatsApp Pill Input + Mic + Send */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="pointer-events-auto flex items-center gap-2 rounded-[15px] bg-white/95 p-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.14)] ring-1 ring-black/5 backdrop-blur-xl md:bg-transparent md:p-0 md:shadow-none md:ring-0"
            >
              <div className="flex flex-1 items-center gap-2 rounded-2xl bg-transparent px-2.5 py-1 md:bg-white md:px-3 md:py-1.5 md:shadow-xs md:ring-1 md:ring-black/5">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Message VISAIGO AI (English / Hinglish)..."
                  className="w-full bg-transparent py-1.5 text-xs text-[#0a0a0b] placeholder-slate-400 outline-none sm:text-sm"
                />
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  title="Voice input"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition cursor-pointer ${
                    listening
                      ? 'bg-[#FE9203] text-white'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-[#075E54]'
                  }`}
                >
                  <Mic className="h-4 w-4" />
                </button>
              </div>

              <button
                type="submit"
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#00A884] text-white shadow-md transition hover:bg-[#075E54] md:h-11 md:w-11 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
