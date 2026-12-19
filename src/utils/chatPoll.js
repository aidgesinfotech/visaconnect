/** Silent background chat sync — feels realtime, Hostinger-safe (no WebSockets). */

export const CHAT_POLL_ACTIVE_MS = 1000;
export const CHAT_POLL_BOOST_MS = 650;
export const CHAT_POLL_IDLE_MS = 3500;
export const CHAT_POLL_HIDDEN_MS = 15000;

export function chatSyncUrlFor(listUrl = '') {
  if (listUrl.includes('/agent/chat/threads')) return '/api/agent/chat/sync';
  if (listUrl.includes('/admin/chat/threads')) return '/api/admin/chat/sync';
  return '/api/chat/sync';
}

export function chatUploadUrlFor(listUrl = '') {
  if (listUrl.includes('/agent/chat/threads')) return '/api/agent/chat/upload';
  return '/api/chat/upload';
}

export function chatMediaPreviewLabel({ body, mediaType, mediaName }) {
  const text = String(body || '').trim();
  if (mediaType === 'image') return text ? `📷 ${text}` : '📷 Photo';
  if (mediaType === 'video') return text ? `🎥 ${text}` : '🎥 Video';
  if (mediaType === 'file') return text ? `📎 ${text}` : `📎 ${mediaName || 'Attachment'}`;
  return text;
}

export function mergeChatThreads(prev, incoming) {
  if (!incoming?.length) return prev;
  const map = new Map(prev.map((t) => [t.id, t]));
  for (const thread of incoming) {
    const existing = map.get(thread.id);
    map.set(thread.id, existing ? { ...existing, ...thread } : thread);
  }
  return [...map.values()].sort((a, b) => (b.lastMessageAt || 0) - (a.lastMessageAt || 0));
}

export function appendChatMessages(prev, incoming) {
  if (!incoming?.length) return prev;
  let next = [...prev];

  for (const message of incoming) {
    const pendingIdx = next.findIndex(
      (m) =>
        String(m.id).startsWith('pending:')
        && m.senderRole === message.senderRole
        && (m.body || '') === (message.body || '')
        && (m.mediaType || null) === (message.mediaType || null)
        && (!m.mediaType || (m.mediaName || '') === (message.mediaName || ''))
    );
    if (pendingIdx >= 0) {
      next[pendingIdx] = message;
      continue;
    }
    if (next.some((m) => m.id === message.id)) continue;
    next.push(message);
  }

  return next.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}

export function nextPollDelayMs({ hasActiveThread, documentHidden, boosted }) {
  if (documentHidden) return CHAT_POLL_HIDDEN_MS;
  if (boosted) return CHAT_POLL_BOOST_MS;
  if (hasActiveThread) return CHAT_POLL_ACTIVE_MS;
  return CHAT_POLL_IDLE_MS;
}
