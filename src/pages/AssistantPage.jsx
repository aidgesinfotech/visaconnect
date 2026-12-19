import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  ArrowUp,
  LogIn,
  Menu,
  MessageSquarePlus,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import { ALL_DEFAULT_PROMPTS } from '../utils/visaAssistantEngine';

const TOKEN_KEY = 'visaigo_customer_token';
const WELCOME = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hey — how can I assist with VISAIGO today?',
  highlights: ['Select a country', 'Pay the pass', 'Chat with verified agents'],
  followUps: ALL_DEFAULT_PROMPTS.slice(0, 4),
};

const QUICK_CHIPS = [
  'How does VISAIGO work?',
  'How do I unlock agents?',
  'Does VISAIGO provide visas?',
  'Where do I start?',
];

function formatTime(value) {
  try {
    return new Date(value || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function groupThreads(threads) {
  const startToday = new Date();
  startToday.setHours(0, 0, 0, 0);
  const startYesterday = new Date(startToday);
  startYesterday.setDate(startYesterday.getDate() - 1);

  const groups = { Today: [], Yesterday: [], Earlier: [] };
  for (const thread of threads) {
    const t = new Date(thread.updatedAt || thread.createdAt).getTime();
    if (t >= startToday.getTime()) groups.Today.push(thread);
    else if (t >= startYesterday.getTime()) groups.Yesterday.push(thread);
    else groups.Earlier.push(thread);
  }
  return groups;
}

async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(path, {
    method,
    headers,
    credentials: 'include',
    cache: 'no-store',
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export default function AssistantPage() {
  const { countries, activeCustomer, showToast } = useDemo();
  const loggedIn = Boolean(activeCustomer);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopSidebar, setDesktopSidebar] = useState(true);
  const [threads, setThreads] = useState([]);
  const [activeThreadId, setActiveThreadId] = useState(null);
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loadingThreads, setLoadingThreads] = useState(false);
  const logRef = useRef(null);
  const inputRef = useRef(null);

  const filteredThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter((t) => `${t.title} ${t.lastPreview}`.toLowerCase().includes(q));
  }, [threads, search]);

  const grouped = useMemo(() => groupThreads(filteredThreads), [filteredThreads]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, isTyping]);

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [sidebarOpen]);

  const loadThreads = useCallback(async () => {
    if (!loggedIn) {
      setThreads([]);
      setActiveThreadId(null);
      setMessages([WELCOME]);
      return;
    }
    setLoadingThreads(true);
    try {
      const data = await api('/api/customer/ai-chats');
      setThreads(data.threads || []);
      if (!activeThreadId && data.threads?.[0]) {
        await openThread(data.threads[0].id, data.threads);
      } else if (activeThreadId) {
        const stillThere = (data.threads || []).some((t) => t.id === activeThreadId);
        if (!stillThere) {
          setActiveThreadId(null);
          setMessages([WELCOME]);
        }
      }
    } catch (error) {
      showToast(error.message || 'Could not load chats', 'error');
    } finally {
      setLoadingThreads(false);
    }
  }, [loggedIn, activeThreadId, showToast]);

  useEffect(() => {
    loadThreads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loggedIn, activeCustomer?.id]);

  async function openThread(threadId, list = threads) {
    if (!loggedIn) return;
    setActiveThreadId(threadId);
    setSidebarOpen(false);
    try {
      const data = await api(`/api/customer/ai-chats/${encodeURIComponent(threadId)}`);
      const mapped = (data.messages || []).map((m) => ({
        id: m.id,
        role: m.role,
        text: m.text,
        highlights: m.highlights || [],
        followUps: m.followUps || [],
        portalLink: m.portalLink || null,
        time: formatTime(m.createdAt),
      }));
      setMessages(mapped.length ? mapped : [WELCOME]);
      if (list !== threads) setThreads(list);
    } catch (error) {
      showToast(error.message || 'Could not open chat', 'error');
    }
  }

  async function createThread() {
    if (!loggedIn) {
      setMessages([WELCOME]);
      setActiveThreadId(null);
      setSidebarOpen(false);
      inputRef.current?.focus();
      return;
    }
    try {
      const data = await api('/api/customer/ai-chats', { method: 'POST', body: { title: 'New chat' } });
      setThreads((prev) => [data.thread, ...prev.filter((t) => t.id !== data.thread.id)]);
      setActiveThreadId(data.thread.id);
      setMessages([WELCOME]);
      setSidebarOpen(false);
      inputRef.current?.focus();
    } catch (error) {
      showToast(error.message || 'Could not start chat', 'error');
    }
  }

  async function deleteThread(threadId, event) {
    event?.stopPropagation();
    if (!loggedIn) return;
    try {
      await api(`/api/customer/ai-chats/${encodeURIComponent(threadId)}`, { method: 'DELETE' });
      setThreads((prev) => prev.filter((t) => t.id !== threadId));
      if (activeThreadId === threadId) {
        setActiveThreadId(null);
        setMessages([WELCOME]);
      }
    } catch (error) {
      showToast(error.message || 'Could not delete chat', 'error');
    }
  }

  async function sendMessage(textToSend) {
    const clean = String(textToSend || '').trim();
    if (!clean || isTyping) return;

    let threadId = activeThreadId;
    if (loggedIn && !threadId) {
      try {
        const data = await api('/api/customer/ai-chats', { method: 'POST', body: { title: clean } });
        threadId = data.thread.id;
        setActiveThreadId(threadId);
        setThreads((prev) => [data.thread, ...prev]);
      } catch (error) {
        showToast(error.message || 'Could not start chat', 'error');
        return;
      }
    }

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
      time: formatTime(),
    };
    setMessages((prev) => {
      const base = prev.length === 1 && prev[0].id === 'welcome' ? [] : prev;
      return [...base, userMsg];
    });
    setInput('');
    setIsTyping(true);

    try {
      const countryBrief = (countries || []).slice(0, 24).map((c) => ({ id: c.id, name: c.name, city: c.city }));
      const headers = { 'Content-Type': 'application/json' };
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch('/api/assistant/ask', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          question: clean,
          countries: countryBrief,
          threadId: loggedIn ? threadId : undefined,
        }),
      });
      const reply = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(reply.error || 'Assistant unavailable.');

      const botMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: reply.text,
        highlights: reply.highlights || [],
        followUps: reply.followUps || [],
        portalLink: reply.portalLink || null,
        time: formatTime(),
      };
      setMessages((prev) => [...prev, botMsg]);

      if (loggedIn && threadId) {
        setThreads((prev) => {
          const next = prev.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  title: reply.threadTitle || t.title,
                  lastPreview: String(reply.text || '').slice(0, 120),
                  updatedAt: new Date().toISOString(),
                }
              : t,
          );
          return next.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        });
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: 'I could not reach the assistant just now. Please try again, or open Destinations to browse specialists.',
          followUps: ALL_DEFAULT_PROMPTS.slice(0, 3),
          portalLink: { to: '/destinations', label: 'Browse destinations →' },
          time: formatTime(),
        },
      ]);
      showToast(error.message || 'Assistant unavailable.', 'error');
    } finally {
      setIsTyping(false);
    }
  }

  const showEmptyHero = messages.length === 0 || (messages.length === 1 && messages[0].id === 'welcome' && !isTyping);

  const glassPanel =
    'rounded-2xl border-0 bg-white/80 shadow-[0_14px_44px_-18px_rgba(16,45,88,.42)] backdrop-blur-2xl';

  const Sidebar = (
    <aside className={`flex h-full min-h-0 w-full flex-col overflow-hidden ${glassPanel}`}>
      <div className="flex shrink-0 items-center justify-between gap-2 px-3.5 pb-1 pt-3.5 sm:px-4 sm:pt-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#0847BA] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,.28),inset_0_-3px_6px_rgba(5,34,94,.3)]">
            <Sparkles className="size-4 text-[#FE9203]" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight text-[#142a49]">VISAIGO AI</p>
            <p className="truncate text-[11px] text-[#7a8ba3]">{activeCustomer?.name || 'Your chats'}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setDesktopSidebar(false)}
            className="hidden size-9 cursor-pointer place-items-center rounded-[11px] text-[#52647b] transition hover:bg-[#edf4ff] hover:text-[#0847BA] lg:grid"
            aria-label="Collapse chats"
          >
            <PanelLeftClose className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="grid size-9 cursor-pointer place-items-center rounded-[11px] text-[#52647b] transition hover:bg-[#edf4ff] hover:text-[#0847BA] lg:hidden"
            aria-label="Close chats"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      <div className="shrink-0 space-y-2 px-3 pb-2.5 pt-2 sm:px-3.5">
        <button
          type="button"
          onClick={createThread}
          className="btn-brand-blue inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] text-xs font-semibold shadow-[inset_0_1px_1px_rgba(255,255,255,.28),inset_0_-3px_6px_rgba(5,34,94,.3)]"
        >
          <MessageSquarePlus className="size-4" /> New chat
        </button>
        <div className="flex items-center gap-2 rounded-[12px] bg-[#f3f7fd]/90 px-3 py-2.5 ring-1 ring-[#e3ebf7]/80">
          <Search className="size-3.5 shrink-0 text-[#8a97ab]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search chats"
            className="w-full bg-transparent text-sm text-[#142a49] outline-none placeholder:text-[#9bb0c9]"
          />
        </div>
      </div>

      <div className="mx-3 mb-1 h-px bg-gradient-to-r from-transparent via-[#d8e5f7] to-transparent sm:mx-3.5" />

      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-2.5 pb-3.5 pt-2 sm:px-3">
        {loadingThreads ? (
          <div className="space-y-2 px-1 py-1">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-12 animate-pulse rounded-[12px] bg-[#edf4ff]/70" />
            ))}
          </div>
        ) : filteredThreads.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-3 py-10 text-center">
            <div className="grid size-11 place-items-center rounded-[14px] bg-[#edf4ff] text-[#0847BA]">
              <MessageSquarePlus className="size-5" />
            </div>
            <p className="mt-3 text-xs font-medium text-[#52647b]">No chats yet</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#9bb0c9]">Start one — it syncs to your account.</p>
          </div>
        ) : (
          Object.entries(grouped).map(([label, items]) =>
            items.length ? (
              <div key={label} className="mb-3">
                <p className="px-2.5 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-[#8a97ab] uppercase">
                  {label}
                </p>
                <div className="space-y-1">
                  {items.map((thread) => (
                    <button
                      key={thread.id}
                      type="button"
                      onClick={() => openThread(thread.id)}
                      className={`group flex w-full cursor-pointer items-start gap-2 rounded-[12px] px-2.5 py-2.5 text-left transition ${
                        activeThreadId === thread.id
                          ? 'bg-[#edf4ff] shadow-[0_8px_20px_-14px_rgba(8,71,186,.45)]'
                          : 'hover:bg-[#f3f7fd]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-[13px] font-semibold ${
                            activeThreadId === thread.id ? 'text-[#0847BA]' : 'text-[#142a49]'
                          }`}
                        >
                          {thread.title}
                        </p>
                        {thread.lastPreview ? (
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-[#7a8ba3]">{thread.lastPreview}</p>
                        ) : null}
                      </div>
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => deleteThread(thread.id, e)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') deleteThread(thread.id, e);
                        }}
                        className="grid size-7 shrink-0 place-items-center rounded-[9px] text-[#9bb0c9] opacity-0 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
                        aria-label="Delete chat"
                      >
                        <Trash2 className="size-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null,
          )
        )}
      </div>
    </aside>
  );

  return (
    <div className="relative h-full w-full overflow-hidden bg-[linear-gradient(165deg,#e8f0fb_0%,#f5f8fc_45%,#eef3fa_100%)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(8,71,186,0.07),transparent_55%)]" />
      <div className="relative flex h-full w-full flex-col pt-[4.75rem] sm:pt-[5.5rem]">
        <div className="flex min-h-0 w-full flex-1 gap-3 overflow-hidden px-[15px] pb-3 md:px-[30px] md:pb-4">
          {/* Floating chat history — same glass language as site header */}
          {loggedIn && desktopSidebar ? (
            <div className="hidden h-full w-[min(30vw,292px)] shrink-0 animate-[fadeIn_.28s_ease-out] lg:block xl:w-[300px]">
              {Sidebar}
            </div>
          ) : null}

          {loggedIn && sidebarOpen
            ? createPortal(
                <div
                  className="fixed inset-0 z-[80] lg:hidden"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Chat history"
                >
                  <button
                    type="button"
                    className="absolute inset-0 bg-[#041438]/50 backdrop-blur-[3px]"
                    aria-label="Close chats"
                    onClick={() => setSidebarOpen(false)}
                  />
                  <div className="absolute bottom-3 left-3 top-3 flex w-[min(calc(100dvw-1.5rem),300px)] flex-col animate-[slideInLeft_.24s_ease-out]">
                    {Sidebar}
                  </div>
                </div>,
                document.body,
              )
            : null}

          {/* Main chat — matching floating glass card */}
          <section className={`relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden ${glassPanel}`}>
            {loggedIn ? (
              <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-3 sm:p-3.5">
                <div className="pointer-events-auto flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(true)}
                    className="grid size-10 cursor-pointer place-items-center rounded-[12px] bg-white/90 text-[#0847BA] shadow-[0_10px_28px_-16px_rgba(16,45,88,.5)] ring-1 ring-[#e3ebf7]/80 backdrop-blur-md lg:hidden"
                    aria-label="Open chats"
                  >
                    <Menu className="size-4" />
                  </button>
                  {!desktopSidebar ? (
                    <button
                      type="button"
                      onClick={() => setDesktopSidebar(true)}
                      className="hidden size-10 cursor-pointer place-items-center rounded-[12px] bg-white/90 text-[#0847BA] shadow-[0_10px_28px_-16px_rgba(16,45,88,.5)] ring-1 ring-[#e3ebf7]/80 backdrop-blur-md lg:grid"
                      aria-label="Open chats sidebar"
                    >
                      <PanelLeftOpen className="size-4" />
                    </button>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={createThread}
                  className="pointer-events-auto inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[12px] bg-white/90 px-3 text-xs font-semibold text-[#0847BA] shadow-[0_10px_28px_-16px_rgba(16,45,88,.5)] ring-1 ring-[#e3ebf7]/80 backdrop-blur-md"
                >
                  <MessageSquarePlus className="size-3.5" /> New chat
                </button>
              </div>
            ) : null}

            <div ref={logRef} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-3 py-4 sm:px-6 lg:px-8">
              {showEmptyHero ? (
                <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-center px-2 text-center">
                  <div className="grid size-16 place-items-center rounded-[22px] bg-[#0847BA] text-white shadow-[0_18px_40px_-18px_rgba(8,71,186,.55)]">
                    <Sparkles className="size-7 text-[#FE9203]" />
                  </div>
                  <h2 className="mt-6 font-display text-3xl font-semibold tracking-tight text-[#142a49] sm:text-4xl">
                    Hey, how can I assist?
                  </h2>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#52647b] sm:text-[15px]">
                    {loggedIn
                      ? 'Ask how VISAIGO works — select a country, pay the pass, and connect with verified agents in-app.'
                      : 'Ask anything now. Guest chats clear on refresh — login anytime to keep your history.'}
                  </p>
                  {!loggedIn ? (
                    <Link
                      to={`/customer?next=${encodeURIComponent('/assistant')}`}
                      className="mt-5 inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#edf4ff] px-4 text-xs font-semibold text-[#0847BA]"
                    >
                      <LogIn className="size-3.5" /> Login to save chats
                    </Link>
                  ) : null}
                  <div className="mt-7 flex flex-wrap justify-center gap-2">
                    {QUICK_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => sendMessage(chip)}
                        className="cursor-pointer rounded-full bg-white/90 px-3.5 py-2 text-xs font-medium text-[#24456c] shadow-[0_8px_20px_-14px_rgba(16,45,88,.35)] ring-1 ring-[#e3ebf7] transition hover:text-[#0847BA] hover:ring-[#0847BA]/35"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className={`mx-auto w-full max-w-3xl space-y-4 pb-4 ${loggedIn ? 'pt-12' : 'pt-2'}`}>
                  {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[78%] ${
                          msg.role === 'user'
                            ? 'rounded-br-md bg-[#0847BA] text-white shadow-[0_12px_28px_-16px_rgba(8,71,186,.55)]'
                            : 'rounded-bl-md bg-[#f7f9fc] text-[#243955] ring-1 ring-[#e8eef8]'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                        {msg.role === 'assistant' && msg.highlights?.length ? (
                          <ul className="mt-2 space-y-1 border-t border-[#e8eef8] pt-2 text-xs text-[#45607f]">
                            {msg.highlights.map((h) => (
                              <li key={h}>• {h}</li>
                            ))}
                          </ul>
                        ) : null}
                        {msg.role === 'assistant' && msg.portalLink?.to ? (
                          <Link to={msg.portalLink.to} className="mt-2 inline-flex text-xs font-semibold text-[#0847BA] hover:underline">
                            {msg.portalLink.label || 'Open in VISAIGO →'}
                          </Link>
                        ) : null}
                        {msg.role === 'assistant' && msg.followUps?.length ? (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {msg.followUps.map((f) => (
                              <button
                                key={f}
                                type="button"
                                onClick={() => sendMessage(f)}
                                className="cursor-pointer rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-[#0847BA] ring-1 ring-[#dce7f6]"
                              >
                                {f}
                              </button>
                            ))}
                          </div>
                        ) : null}
                        {msg.time ? (
                          <p className={`mt-1.5 text-[10px] ${msg.role === 'user' ? 'text-blue-100' : 'text-[#9bb0c9]'}`}>{msg.time}</p>
                        ) : null}
                      </div>
                    </div>
                  ))}
                  {isTyping ? (
                    <div className="flex justify-start">
                      <div className="rounded-2xl rounded-bl-md bg-[#f7f9fc] px-4 py-3 text-sm text-[#7a8ba3] ring-1 ring-[#e8eef8]">
                        Thinking…
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            <div className="shrink-0 px-3 pb-3 pt-1 sm:px-5 sm:pb-4 lg:px-8">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(input);
                }}
                className="mx-auto w-full max-w-3xl"
              >
                <div className="rounded-[20px] bg-white/95 p-2.5 shadow-[0_16px_40px_-24px_rgba(8,71,186,.45)] ring-1 ring-[#dce7f6] backdrop-blur-xl focus-within:ring-[#0847BA]/50">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    rows={1}
                    placeholder="Ask me anything about VISAIGO…"
                    className="max-h-36 min-h-[48px] w-full resize-none bg-transparent px-3 py-2.5 text-sm text-[#142a49] outline-none placeholder:text-[#9bb0c9]"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage(input);
                      }
                    }}
                  />
                  <div className="flex items-center justify-between gap-2 px-1 pb-0.5">
                    <div className="flex min-w-0 items-center gap-2">
                      <p className="truncate text-[10px] text-[#9bb0c9]">
                        {isTyping ? 'Thinking…' : loggedIn ? 'Chats sync to your account' : 'Guest · clears on refresh'}
                      </p>
                      {!loggedIn ? (
                        <Link
                          to={`/customer?next=${encodeURIComponent('/assistant')}`}
                          className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-[#0847BA] hover:underline"
                        >
                          <LogIn className="size-3" /> Login
                        </Link>
                      ) : null}
                    </div>
                    <button
                      type="submit"
                      disabled={!input.trim() || isTyping}
                      className="grid size-10 cursor-pointer place-items-center rounded-full bg-[#0847BA] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,.28),inset_0_-3px_6px_rgba(5,34,94,.3)] transition disabled:cursor-not-allowed disabled:bg-[#c5d3e8] disabled:shadow-none"
                      aria-label="Send"
                    >
                      <ArrowUp className="size-4" />
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
