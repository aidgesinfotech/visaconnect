/* global self, clients */

self.addEventListener('push', (event) => {
  let data = { title: 'VISAIGO', body: 'You have a new message.', url: '/agent?tab=messages' };
  try {
    if (event.data) data = { ...data, ...event.data.json() };
  } catch {
    try {
      data.body = event.data?.text() || data.body;
    } catch {
      /* ignore */
    }
  }

  const threadQuery = data.threadId ? `&thread=${encodeURIComponent(data.threadId)}` : '';
  const targetUrl = data.url || `/agent?tab=messages${threadQuery}`;

  event.waitUntil(
    self.registration.showNotification(data.title || 'VISAIGO', {
      body: data.body || 'New chat message',
      icon: '/logo.png',
      badge: '/logo.png',
      data: { url: targetUrl },
      renotify: true,
      tag: data.threadId ? `chat-${data.threadId}` : 'visaigo-chat',
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification?.data?.url || '/agent?tab=messages';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ('focus' in client) {
          client.navigate?.(url);
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(url);
      return undefined;
    })
  );
});
