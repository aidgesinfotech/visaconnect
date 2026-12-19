import { useEffect, useState } from 'react';
import { ArrowLeft, MessageCircle, X } from 'lucide-react';

export default function AdminAgentCustomerChats({ agent, onClose, adminFetch }) {
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeThread, setActiveThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  useEffect(() => {
    if (!agent?.id) return undefined;
    let live = true;
    setLoading(true);
    setError('');
    adminFetch(`/api/admin/agents/${encodeURIComponent(agent.id)}/customer-chats`)
      .then((data) => {
        if (!live) return;
        setThreads(data.threads || []);
      })
      .catch((err) => {
        if (live) setError(err.message || 'Could not load customer chats');
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [agent?.id, adminFetch]);

  async function openThread(thread) {
    setActiveThread(thread);
    setLoadingMessages(true);
    try {
      const data = await adminFetch(`/api/admin/agent-chats/${encodeURIComponent(thread.id)}`);
      setMessages(data.messages || []);
    } catch (err) {
      setError(err.message || 'Could not load messages');
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-[#102647]/45 p-0 backdrop-blur-sm sm:place-items-center sm:p-4">
      <div className="flex h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-[#dce7f6] bg-white shadow-2xl sm:h-[min(86dvh,720px)] sm:rounded-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-[#e8eef8] px-4 py-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#0847BA]">Customer Chats</p>
            <h2 className="truncate text-base font-semibold text-[#142a49]">{agent.name}</h2>
            <p className="truncate text-xs text-[#52647b]">{agent.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-[#f5f7fb]"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 md:grid-cols-[280px_minmax(0,1fr)]">
          <div className={`min-h-0 overflow-y-auto border-r border-[#eef2f8] bg-[#f8fbff] p-3 ${activeThread ? 'hidden md:block' : ''}`}>
            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-14 animate-pulse rounded-xl bg-[#e8eef8]" />
                ))}
              </div>
            ) : error && !threads.length ? (
              <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>
            ) : threads.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#dce7f6] bg-white p-6 text-center">
                <MessageCircle className="mx-auto size-8 text-[#0847BA]/40" />
                <p className="mt-2 text-sm font-semibold text-[#142a49]">No customer chats yet</p>
                <p className="mt-1 text-xs text-[#7a8ba3]">This agent has not started chats with customers.</p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {threads.map((thread) => (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => openThread(thread)}
                    className={`w-full cursor-pointer rounded-xl px-3 py-2.5 text-left transition ${
                      activeThread?.id === thread.id ? 'bg-white shadow-sm ring-1 ring-[#d8e5f7]' : 'hover:bg-white'
                    }`}
                  >
                    <p className="truncate text-sm font-semibold text-[#142a49]">{thread.customerName}</p>
                    <p className="mt-0.5 truncate text-[11px] text-[#7a8ba3]">
                      {thread.countryName || '—'} · {thread.status}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-[#9bb0c9]">{thread.lastPreview || 'No messages'}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className={`min-h-0 flex-col ${activeThread ? 'flex' : 'hidden md:flex'}`}>
            {activeThread ? (
              <>
                <div className="flex items-center gap-2 border-b border-[#eef2f8] px-3 py-2.5 md:px-4">
                  <button
                    type="button"
                    className="grid size-8 cursor-pointer place-items-center rounded-lg hover:bg-[#f5f7fb] md:hidden"
                    onClick={() => setActiveThread(null)}
                    aria-label="Back"
                  >
                    <ArrowLeft className="size-4" />
                  </button>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#142a49]">{activeThread.customerName}</p>
                    <p className="truncate text-[11px] text-[#7a8ba3]">
                      {activeThread.customerEmail || activeThread.countryName || '—'}
                    </p>
                  </div>
                </div>
                <div className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-[#fafcff] p-3 md:p-4">
                  {loadingMessages ? (
                    <p className="text-sm text-[#7a8ba3]">Loading messages…</p>
                  ) : messages.length === 0 ? (
                    <p className="text-sm text-[#7a8ba3]">No messages in this thread.</p>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.role === 'agent' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                            msg.role === 'agent'
                              ? 'rounded-br-md bg-[#0847BA] text-white'
                              : msg.role === 'system'
                                ? 'bg-[#f0f4fa] text-[#52647b]'
                                : 'rounded-bl-md border border-[#e8eef8] bg-white text-[#243955]'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{msg.text}</p>
                          {msg.mediaUrl ? (
                            <a
                              href={msg.mediaUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-1 block text-[11px] underline opacity-80"
                            >
                              {msg.mediaName || 'Attachment'}
                            </a>
                          ) : null}
                          <p className={`mt-1 text-[10px] ${msg.role === 'agent' ? 'text-blue-100' : 'text-[#9bb0c9]'}`}>
                            {msg.createdAt ? new Date(msg.createdAt).toLocaleString() : ''}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            ) : (
              <div className="grid flex-1 place-items-center p-6 text-center text-sm text-[#7a8ba3]">
                Select a customer chat to view messages.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
