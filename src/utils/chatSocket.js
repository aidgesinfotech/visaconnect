import { io } from 'socket.io-client';
import { API_BASE } from './apiBase';

const TOKEN_KEYS = {
  customer: 'visaigo_customer_token',
  agent: 'visaigo_agent_token',
};

let socket = null;
let socketRole = null;

export function getChatToken(role) {
  if (role === 'admin') return null;
  return localStorage.getItem(TOKEN_KEYS[role]) || null;
}

export function connectChatSocket(role) {
  const token = getChatToken(role);
  if (role !== 'admin' && !token) return null;
  if (socket && socketRole === role && socket.connected) return socket;

  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }

  socketRole = role;
  socket = io(API_BASE || undefined, {
    path: '/socket.io',
    auth: token ? { token } : {},
    withCredentials: role === 'admin',
    transports: ['websocket', 'polling'],
    autoConnect: true,
  });

  return socket;
}

export function getChatSocket() {
  return socket;
}

export function disconnectChatSocket() {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
    socketRole = null;
  }
}

export function joinChatThread(threadId) {
  return new Promise((resolve) => {
    if (!socket?.connected) {
      resolve({ ok: false, error: 'Not connected' });
      return;
    }
    socket.emit('thread:join', { threadId }, (ack) => resolve(ack || { ok: true }));
  });
}

export function sendChatMessage(threadId, body) {
  return new Promise((resolve) => {
    if (!socket?.connected) {
      resolve({ ok: false, error: 'Not connected' });
      return;
    }
    socket.emit('message:send', { threadId, body }, (ack) => resolve(ack || { ok: false }));
  });
}

export function emitTyping(threadId, typing) {
  socket?.emit('typing', { threadId, typing: Boolean(typing) });
}

export function emitRead(threadId) {
  socket?.emit('read', { threadId });
}

export function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i);
  return output;
}

export async function registerAgentPushSubscription(token) {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    throw new Error('Chrome notifications are not available in this browser.');
  }
  if (Notification.permission === 'denied') {
    throw new Error('Notifications are blocked. Allow them in Chrome site settings, then try again.');
  }
  if (Notification.permission !== 'granted') {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      throw new Error('Notification permission is required to use the agent workspace.');
    }
  }

  const reg = await navigator.serviceWorker.register('/push-sw.js');
  await navigator.serviceWorker.ready;

  const keyRes = await fetch('/api/push/vapid-public-key');
  const keyData = await keyRes.json().catch(() => ({}));
  if (!keyRes.ok) throw new Error(keyData.error || 'Could not load push configuration.');

  let subscription = await reg.pushManager.getSubscription();
  if (!subscription) {
    subscription = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(keyData.publicKey),
    });
  }

  const payload = subscription.toJSON();
  const res = await fetch('/api/push/subscribe', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      endpoint: payload.endpoint,
      keys: payload.keys,
      userAgent: navigator.userAgent,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not save notification subscription.');
  return true;
}

export function notificationsSupported() {
  return typeof window !== 'undefined'
    && 'Notification' in window
    && 'serviceWorker' in navigator
    && 'PushManager' in window
    && (window.isSecureContext || location.hostname === 'localhost' || location.hostname === '127.0.0.1');
}
