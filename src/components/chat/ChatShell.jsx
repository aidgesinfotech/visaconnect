import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Clock3,
  Download,
  FileText,
  MessageSquare,
  Paperclip,
  Search,
  SendHorizonal,
  X,
} from 'lucide-react';
import {
  appendChatMessages,
  chatMediaPreviewLabel,
  chatSyncUrlFor,
  chatUploadUrlFor,
  mergeChatThreads,
  nextPollDelayMs,
} from '../../utils/chatPoll';

const ACCEPT_MEDIA = 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime,application/pdf,.doc,.docx';
const MAX_CHAT_BYTES = 25 * 1024 * 1024;

function formatTime(ms) {
  if (!ms) return '';
  const d = new Date(ms);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatCountdown(ms) {
  if (ms <= 0) return 'Expired';
  const totalSec = Math.floor(ms / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

function formatBytes(n) {
  const size = Number(n) || 0;
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function mediaKindFromFile(file) {
  if (!file) return null;
  if (file.type?.startsWith('image/')) return 'image';
  if (file.type?.startsWith('video/')) return 'video';
  return 'file';
}

function threadTitle(thread, role) {
  if (role === 'customer') return thread.agentName || thread.agentAgency || 'Specialist';
  if (role === 'agent') return thread.customerName || 'Customer';
  return `${thread.customerName || 'Customer'} ↔ ${thread.agentName || 'Agent'}`;
}

function threadSubtitle(thread) {
  const parts = [thread.countryName, thread.agentAgency].filter(Boolean);
  return parts.join(' · ');
}

function MessageMedia({ message, mine }) {
  const src = message.localPreview || message.mediaUrl;
  if (!src || !message.mediaType) return null;

  if (message.mediaType === 'image') {
    return (
      <a href={message.mediaUrl || src} target="_blank" rel="noreferrer" className="mb-1.5 block overflow-hidden rounded-xl">
        <img
          src={src}
          alt={message.mediaName || 'Photo'}
          className="max-h-64 w-full max-w-[260px] object-cover"
          loading="lazy"
        />
      </a>
    );
  }

  if (message.mediaType === 'video') {
    return (
      <div className="mb-1.5 overflow-hidden rounded-xl">
        <video
          src={src}
          controls
          preload="metadata"
          className="max-h-64 w-full max-w-[280px] bg-black"
        />
      </div>
    );
  }

  return (
    <a
      href={message.mediaUrl || src}
      target="_blank"
      rel="noreferrer"
      download={message.mediaName || undefined}
      className={`mb-1.5 flex max-w-[260px] items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
        mine ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-[#eef4ff] text-[#0847BA] hover:bg-[#e0ecff]'
      }`}
    >
      <FileText className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 truncate">{message.mediaName || 'Attachment'}</span>
      <Download className="size-3.5 shrink-0 opacity-80" />
      {message.mediaSize ? (
        <span className={`shrink-0 text-[10px] font-normal ${mine ? 'text-blue-100' : 'text-[#71839d]'}`}>
          {formatBytes(message.mediaSize)}
        </span>
      ) : null}
    </a>
  );
}

export default function ChatShell({
  role = 'customer',
  listUrl,
  messagesUrl,
  sendUrl,
  syncUrl,
  uploadUrl,
  token,
  initialThreadId = null,
  readOnly = false,
  showPassCountdown = false,
  onNotify,
}) {
  const resolvedSyncUrl = syncUrl || chatSyncUrlFor(listUrl);
  const resolvedUploadUrl = uploadUrl || chatUploadUrlFor(listUrl);
  const [threads, setThreads] = useState([]);
  const [activeId, setActiveId] = useState(initialThreadId);
  const [messages, setMessages] = useState([]);
  const [activeThread, setActiveThread] = useState(null);
  const [draft, setDraft] = useState('');
  const [attach, setAttach] = useState(null);
  const [search, setSearch] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [nowMs, setNowMs] = useState(Date.now());
  const [mobileShowThread, setMobileShowThread] = useState(Boolean(initialThreadId));
  const [live, setLive] = useState(true);
  const bottomRef = useRef(null);
  const listRef = useRef(null);
  const fileInputRef = useRef(null);
  const sinceRef = useRef(0);
  const activeIdRef = useRef(activeId);
  const pollTimer = useRef(null);
  const boostUntilRef = useRef(0);
  const pendingScrollRef = useRef(true);

  activeIdRef.current = activeId;

  const bumpRealtime = useCallback((ms = 4000) => {
    boostUntilRef.current = Date.now() + ms;
  }, []);

  const headers = useMemo(() => {
    const h = { 'Content-Type': 'application/json' };
    if (token) h.Authorization = `Bearer ${token}`;
    return h;
  }, [token]);

  const authHeaders = useMemo(() => {
    const h = {};
    if (token) h.Authorization = `Bearer ${token}`;
    return h;
  }, [token]);

  const clearAttach = useCallback(() => {
    setAttach((prev) => {
      if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const fetchJson = useCallback(async (url, options = {}) => {
    const res = await fetch(url, {
      credentials: 'include',
      cache: 'no-store',
      ...options,
      headers: { ...headers, ...(options.headers || {}) },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }, [headers]);

  const loadThreads = useCallback(async () => {
    setLoadingList(true);
    try {
      const q = search.trim() ? `?q=${encodeURIComponent(search.trim())}` : '';
      const data = await fetchJson(`${listUrl}${q}`);
      const next = data.threads || [];
      setThreads(next);
      const maxAt = next.reduce((max, t) => Math.max(max, Number(t.lastMessageAt) || 0), 0);
      if (maxAt > sinceRef.current) sinceRef.current = maxAt;
    } catch (error) {
      onNotify?.(error.message, 'error');
    } finally {
      setLoadingList(false);
    }
  }, [fetchJson, listUrl, onNotify, search]);

  const loadMessages = useCallback(async (threadId) => {
    if (!threadId) return;
    setLoadingMessages(true);
    try {
      const data = await fetchJson(messagesUrl(threadId));
      setActiveThread(data.thread);
      const nextMessages = data.messages || [];
      setMessages(nextMessages);
      setThreads((prev) => prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0, ...data.thread } : t)));
      const maxMsg = nextMessages.reduce((max, m) => Math.max(max, Number(m.createdAt) || 0), 0);
      const threadAt = Number(data.thread?.lastMessageAt) || 0;
      sinceRef.current = Math.max(sinceRef.current, maxMsg, threadAt);
    } catch (error) {
      onNotify?.(error.message, 'error');
    } finally {
      setLoadingMessages(false);
    }
  }, [fetchJson, messagesUrl, onNotify]);

  const applySync = useCallback((data) => {
    if (!data) return;
    setLive(true);
    if (Array.isArray(data.threads) && data.threads.length) {
      setThreads((prev) => {
        const merged = mergeChatThreads(prev, data.threads);
        return merged.map((t) => (t.id === activeIdRef.current ? { ...t, unreadCount: 0 } : t));
      });
    }
    if (data.thread && data.thread.id === activeIdRef.current) {
      setActiveThread(data.thread);
    }
    if (Array.isArray(data.messages) && data.messages.length && activeIdRef.current) {
      const forActive = data.messages.filter((m) => m.threadId === activeIdRef.current);
      if (forActive.length) {
        const nearBottom = (() => {
          const el = listRef.current;
          if (!el) return true;
          return el.scrollHeight - el.scrollTop - el.clientHeight < 120;
        })();
        pendingScrollRef.current = nearBottom;
        setMessages((prev) => appendChatMessages(prev, forActive));
        bumpRealtime();
      }
    }
    const msgMax = (data.messages || []).reduce((max, m) => Math.max(max, Number(m.createdAt) || 0), 0);
    const threadMax = (data.threads || []).reduce((max, t) => Math.max(max, Number(t.lastMessageAt) || 0), 0);
    const bump = Math.max(msgMax, threadMax);
    if (bump > sinceRef.current) sinceRef.current = bump;
    else if (!sinceRef.current && data.serverTime) sinceRef.current = Number(data.serverTime) || Date.now();
  }, [bumpRealtime]);

  useEffect(() => {
    loadThreads();
  }, [loadThreads]);

  useEffect(() => {
    if (!showPassCountdown) return undefined;
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [showPassCountdown]);

  useEffect(() => {
    let cancelled = false;

    const schedule = (ms) => {
      clearTimeout(pollTimer.current);
      pollTimer.current = setTimeout(run, ms);
    };

    async function run() {
      if (cancelled) return;
      const hasActive = Boolean(activeIdRef.current);
      const boosted = Date.now() < boostUntilRef.current;
      try {
        if (!document.hidden) {
          const params = new URLSearchParams();
          params.set('since', String(sinceRef.current || 0));
          if (activeIdRef.current) params.set('threadId', activeIdRef.current);
          const data = await fetchJson(`${resolvedSyncUrl}?${params.toString()}`);
          if (!cancelled) applySync(data);
        }
      } catch {
        if (!cancelled) setLive(false);
      }
      if (!cancelled) {
        schedule(nextPollDelayMs({
          hasActiveThread: hasActive,
          documentHidden: typeof document !== 'undefined' && document.hidden,
          boosted: Date.now() < boostUntilRef.current || boosted,
        }));
      }
    }

    const onVisibility = () => {
      if (!document.hidden) {
        bumpRealtime(2500);
        run();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    bumpRealtime(3000);
    run();

    return () => {
      cancelled = true;
      clearTimeout(pollTimer.current);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [applySync, bumpRealtime, fetchJson, resolvedSyncUrl]);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      setActiveThread(null);
      clearAttach();
      return;
    }
    pendingScrollRef.current = true;
    bumpRealtime(3500);
    loadMessages(activeId);
    setMobileShowThread(true);
  }, [activeId, bumpRealtime, clearAttach, loadMessages]);

  useEffect(() => {
    if (initialThreadId) setActiveId(initialThreadId);
  }, [initialThreadId]);

  useEffect(() => {
    if (!pendingScrollRef.current) return;
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    pendingScrollRef.current = false;
  }, [messages]);

  useEffect(() => () => {
    if (attach?.previewUrl) URL.revokeObjectURL(attach.previewUrl);
  }, [attach]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter((t) =>
      threadTitle(t, role).toLowerCase().includes(q)
      || threadSubtitle(t).toLowerCase().includes(q)
      || (t.lastMessagePreview || '').toLowerCase().includes(q)
    );
  }, [threads, search, role]);

  const expired = activeThread && (activeThread.status === 'expired' || (showPassCountdown && activeThread.expiresAtMs <= nowMs));
  const canSend = !readOnly && !expired && activeThread?.status !== 'closed' && Boolean(activeId);
  const canSubmit = canSend && !sending && (Boolean(draft.trim()) || Boolean(attach));

  const onPickFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_CHAT_BYTES) {
      onNotify?.('File is too large (max 25 MB).', 'error');
      event.target.value = '';
      return;
    }
    const mediaType = mediaKindFromFile(file);
    setAttach((prev) => {
      if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
      return {
        file,
        mediaType,
        mediaName: file.name,
        mediaMime: file.type || '',
        mediaSize: file.size,
        previewUrl: (mediaType === 'image' || mediaType === 'video')
          ? URL.createObjectURL(file)
          : '',
      };
    });
  };

  const handleSend = async (event) => {
    event.preventDefault();
    const body = draft.trim();
    if (!canSubmit || !sendUrl) return;

    const pendingId = `pending:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`;
    const attachSnapshot = attach;
    const optimistic = {
      id: pendingId,
      threadId: activeId,
      senderRole: role,
      senderId: '',
      body,
      mediaUrl: '',
      mediaType: attachSnapshot?.mediaType || null,
      mediaName: attachSnapshot?.mediaName || '',
      mediaMime: attachSnapshot?.mediaMime || '',
      mediaSize: attachSnapshot?.mediaSize || null,
      localPreview: attachSnapshot?.previewUrl || '',
      createdAt: Date.now(),
      pending: true,
    };
    const preview = chatMediaPreviewLabel({
      body,
      mediaType: optimistic.mediaType,
      mediaName: optimistic.mediaName,
    });

    setSending(true);
    setDraft('');
    setAttach(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    pendingScrollRef.current = true;
    setMessages((prev) => appendChatMessages(prev, [optimistic]));
    setThreads((prev) => mergeChatThreads(prev, [{
      id: activeId,
      lastMessageAt: optimistic.createdAt,
      lastMessagePreview: preview,
      unreadCount: 0,
    }]));
    bumpRealtime(5000);

    try {
      let mediaPayload = null;
      if (attachSnapshot?.file) {
        const form = new FormData();
        form.append('file', attachSnapshot.file);
        const upRes = await fetch(resolvedUploadUrl, {
          method: 'POST',
          credentials: 'include',
          cache: 'no-store',
          headers: authHeaders,
          body: form,
        });
        const upData = await upRes.json().catch(() => ({}));
        if (!upRes.ok) throw new Error(upData.error || 'Upload failed.');
        mediaPayload = {
          mediaUrl: upData.mediaUrl,
          mediaType: upData.mediaType,
          mediaName: upData.mediaName,
          mediaMime: upData.mediaMime,
          mediaSize: upData.mediaSize,
        };
      }

      const data = await fetchJson(sendUrl(activeId), {
        method: 'POST',
        body: JSON.stringify({
          body,
          ...(mediaPayload || {}),
        }),
      });

      if (data.message) {
        setMessages((prev) => {
          const without = prev.filter((m) => m.id !== pendingId);
          return appendChatMessages(without, [data.message]);
        });
        sinceRef.current = Math.max(sinceRef.current, Number(data.message.createdAt) || 0);
        setThreads((prev) => mergeChatThreads(prev, [{
          id: activeId,
          lastMessageAt: data.message.createdAt,
          lastMessagePreview: chatMediaPreviewLabel({
            body: data.message.body,
            mediaType: data.message.mediaType,
            mediaName: data.message.mediaName,
          }),
          unreadCount: 0,
        }]));
      }
      if (attachSnapshot?.previewUrl) URL.revokeObjectURL(attachSnapshot.previewUrl);
    } catch (error) {
      setMessages((prev) => prev.filter((m) => m.id !== pendingId));
      setDraft(body);
      if (attachSnapshot?.file) {
        setAttach(attachSnapshot);
      } else if (attachSnapshot?.previewUrl) {
        URL.revokeObjectURL(attachSnapshot.previewUrl);
      }
      onNotify?.(error.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[min(68dvh,720px)] min-h-[380px] overflow-hidden rounded-xl border border-[#e3ebf7] bg-white shadow-sm sm:min-h-[460px]">
      <aside className={`w-full border-r border-[#e7eef8] md:w-[280px] md:block ${mobileShowThread ? 'hidden' : 'block'}`}>
        <div className="border-b border-[#e7eef8] p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8a97ab]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chats"
              className="w-full rounded-xl border border-[#d8e5f7] bg-[#f8fbff] py-2.5 pr-3 pl-9 text-sm text-[#142a49] outline-none focus:border-[#0847BA] focus:ring-2 focus:ring-[#e0ecff]"
            />
          </div>
        </div>
        <div className="h-[calc(100%-61px)] overflow-y-auto">
          {loadingList && !filtered.length ? (
            <p className="p-4 text-sm text-[#5d6270]">Loading chats…</p>
          ) : filtered.length === 0 ? (
            <div className="p-6 text-center">
              <MessageSquare className="mx-auto size-8 text-[#9db0c9]" />
              <p className="mt-2 text-sm font-medium text-[#142a49]">No chats yet</p>
              <p className="mt-1 text-xs text-[#5d6270]">Open chat from a specialist or destination page.</p>
            </div>
          ) : (
            filtered.map((thread) => {
              const selected = thread.id === activeId;
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => setActiveId(thread.id)}
                  className={`flex w-full cursor-pointer gap-3 border-b border-[#f0f4fa] px-3 py-3 text-left transition hover:bg-[#f5f9ff] ${selected ? 'bg-[#eef4ff]' : ''}`}
                >
                  <div className="grid size-11 shrink-0 place-items-center rounded-full bg-[#0847BA] text-sm font-semibold text-white">
                    {threadTitle(thread, role).slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-[#142a49]">{threadTitle(thread, role)}</p>
                      <span className="shrink-0 text-[10px] text-[#8a97ab]">{formatTime(thread.lastMessageAt)}</span>
                    </div>
                    <p className="truncate text-[11px] text-[#71839d]">{threadSubtitle(thread)}</p>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p className="truncate text-xs text-[#5d6270]">{thread.lastMessagePreview || 'No messages yet'}</p>
                      {thread.unreadCount > 0 && (
                        <span className="rounded-md bg-[#0847BA] px-1.5 text-[10px] font-semibold text-white">{thread.unreadCount}</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      <section className={`flex min-w-0 flex-1 flex-col bg-[#f4f7fb] ${mobileShowThread ? 'flex' : 'hidden md:flex'}`}>
        {!activeId ? (
          <div className="grid flex-1 place-items-center p-8 text-center">
            <div>
              <MessageSquare className="mx-auto size-10 text-[#9db0c9]" />
              <p className="mt-3 text-sm font-medium text-[#142a49]">Select a conversation</p>
              <p className="mt-1 text-xs text-[#5d6270]">{readOnly ? 'Admin view is read-only.' : 'Messages appear here instantly.'}</p>
            </div>
          </div>
        ) : (
          <>
            <header className="flex items-center gap-3 border-b border-[#e7eef8] bg-white px-3 py-3">
              <button
                type="button"
                className="grid size-9 cursor-pointer place-items-center rounded-lg text-[#445977] hover:bg-[#edf4ff] md:hidden"
                onClick={() => {
                  setMobileShowThread(false);
                  setActiveId(null);
                }}
                aria-label="Back to chats"
              >
                <ArrowLeft className="size-4" />
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#142a49]">{threadTitle(activeThread || { id: activeId }, role)}</p>
                <p className="flex items-center gap-1.5 truncate text-[11px] text-[#71839d]">
                  <span className={`inline-block size-1.5 shrink-0 rounded-full ${live ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                  <span className="truncate">{live ? 'Online' : 'Reconnecting…'}{threadSubtitle(activeThread || {}) ? ` · ${threadSubtitle(activeThread || {})}` : ''}</span>
                </p>
              </div>
              {showPassCountdown && activeThread?.expiresAtMs ? (
                <div className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium ${expired ? 'bg-[#fff1f0] text-[#b42318]' : 'bg-[#eef6ff] text-[#0847BA]'}`}>
                  <Clock3 className="size-3.5" />
                  {expired ? 'Pass expired' : formatCountdown(activeThread.expiresAtMs - nowMs)}
                </div>
              ) : null}
              {activeThread?.status && activeThread.status !== 'open' ? (
                <span className="rounded-lg bg-[#fff6ea] px-2 py-1 text-[11px] font-semibold text-[#b54708] capitalize">{activeThread.status}</span>
              ) : null}
            </header>

            <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto px-3 py-4">
              {loadingMessages && !messages.length ? (
                <p className="text-center text-sm text-[#5d6270]">Loading messages…</p>
              ) : (
                messages.map((message) => {
                  const mine = message.senderRole === role;
                  const system = message.senderRole === 'system';
                  const pending = Boolean(message.pending) || String(message.id).startsWith('pending:');
                  if (system) {
                    return (
                      <div key={message.id} className="mx-auto max-w-[85%] rounded-xl bg-[#e8eef7] px-3 py-2 text-center text-[11px] text-[#445977]">
                        {message.body}
                      </div>
                    );
                  }
                  return (
                    <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm shadow-sm transition ${mine ? 'rounded-br-md bg-[#0847BA] text-white' : 'rounded-bl-md bg-white text-[#142a49]'} ${pending ? 'opacity-80' : ''}`}>
                        <MessageMedia message={message} mine={mine} />
                        {message.body ? (
                          <p className="whitespace-pre-wrap break-words">{message.body}</p>
                        ) : null}
                        <p className={`mt-1 text-[10px] ${mine ? 'text-blue-100' : 'text-[#8a97ab]'}`}>
                          {pending ? 'Sending…' : formatTime(message.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {readOnly ? (
              <div className="border-t border-[#e7eef8] bg-white px-4 py-3 text-center text-xs text-[#71839d]">
                Admin monitor is read-only.
              </div>
            ) : (
              <form onSubmit={handleSend} className="border-t border-[#e7eef8] bg-white p-3">
                {attach ? (
                  <div className="mb-2 flex items-center gap-2 rounded-xl border border-[#d8e5f7] bg-[#f8fbff] p-2">
                    {attach.mediaType === 'image' && attach.previewUrl ? (
                      <img src={attach.previewUrl} alt="" className="size-12 rounded-lg object-cover" />
                    ) : attach.mediaType === 'video' && attach.previewUrl ? (
                      <div className="grid size-12 place-items-center rounded-lg bg-[#142a49] text-[10px] font-semibold text-white">
                        VIDEO
                      </div>
                    ) : (
                      <div className="grid size-12 place-items-center rounded-lg bg-[#eef4ff] text-[#0847BA]">
                        <FileText className="size-5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-[#142a49]">{attach.mediaName}</p>
                      <p className="text-[10px] text-[#71839d]">{formatBytes(attach.mediaSize)} · ready to send</p>
                    </div>
                    <button
                      type="button"
                      onClick={clearAttach}
                      className="grid size-8 cursor-pointer place-items-center rounded-lg text-[#71839d] hover:bg-white hover:text-[#142a49]"
                      aria-label="Remove attachment"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                ) : null}

                <div className="flex items-end gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ACCEPT_MEDIA}
                    className="hidden"
                    onChange={onPickFile}
                  />
                  <button
                    type="button"
                    disabled={!canSend || sending}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex size-11 cursor-pointer items-center justify-center rounded-xl border border-[#d8e5f7] bg-[#f8fbff] text-[#445977] hover:border-[#0847BA] hover:text-[#0847BA] disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label="Attach file"
                    title="Photo, video or document"
                  >
                    <Paperclip className="size-4" />
                  </button>
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    rows={1}
                    maxLength={2000}
                    disabled={!canSend}
                    placeholder={expired ? 'Pass expired — renew to continue chatting' : attach ? 'Add a caption (optional)' : 'Type a message'}
                    className="max-h-28 min-h-11 flex-1 resize-none rounded-xl border border-[#d8e5f7] bg-[#f8fbff] px-3 py-2.5 text-sm text-[#142a49] outline-none focus:border-[#0847BA] focus:ring-2 focus:ring-[#e0ecff] disabled:cursor-not-allowed disabled:opacity-60"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if (canSubmit) e.currentTarget.form?.requestSubmit();
                      }
                    }}
                  />
                  <button
                    type="submit"
                    disabled={!canSubmit}
                    className="inline-flex size-11 cursor-pointer items-center justify-center rounded-xl bg-[#0847BA] text-white disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label="Send message"
                  >
                    <SendHorizonal className="size-4" />
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </section>
    </div>
  );
}
