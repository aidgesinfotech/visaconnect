import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import multer from 'multer';
import { pool, safeJsonParse } from './db.js';
import { extractToken, requireRole, verifyToken } from './middleware/auth.js';
import { requireAdmin } from './middleware/adminSession.js';
import { expireMemberships } from './billing.js';
import { uploadBufferToFtp } from './ftp.js';
import { env, corsOriginOption } from './env.js';

const require = createRequire(import.meta.url);
const webpush = require('web-push');

const MAX_BODY = 2000;
const MAX_CHAT_UPLOAD = 25 * 1024 * 1024;
const ALLOWED_CHAT_MIME = new Set([
  'image/jpeg', 'image/png', 'image/webp', 'image/gif',
  'video/mp4', 'video/webm', 'video/quicktime',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);
const chatUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_CHAT_UPLOAD },
  fileFilter(_req, file, cb) {
    if (ALLOWED_CHAT_MIME.has(file.mimetype)) cb(null, true);
    else cb(new Error('Only images, videos, PDF or Word docs are allowed.'));
  },
});
const agentSockets = new Map();

function mediaKindFromMime(mime = '') {
  if (String(mime).startsWith('image/')) return 'image';
  if (String(mime).startsWith('video/')) return 'video';
  if (mime) return 'file';
  return 'none';
}

function mediaPreviewLabel({ body, mediaType, mediaName }) {
  const text = String(body || '').trim();
  if (mediaType === 'image') return text ? `📷 ${text}` : '📷 Photo';
  if (mediaType === 'video') return text ? `🎥 ${text}` : '🎥 Video';
  if (mediaType === 'file') return text ? `📎 ${text}` : `📎 ${mediaName || 'Attachment'}`;
  return text;
}

function isSafeMediaUrl(url) {
  return typeof url === 'string'
    && url.length <= 500
    && /^(https?:\/\/[^\s]+|\/(images|videos|uploads|chat)\/[^\s]+)/i.test(url);
}

function adminCookieToken(reqOrCookie) {
  const cookie = typeof reqOrCookie === 'string' ? reqOrCookie : reqOrCookie?.headers?.cookie;
  return cookie?.match(/(?:^|;\s*)visaigo_admin_session=([a-f0-9]{64})(?:;|$)/)?.[1] || null;
}

function mapThread(row) {
  return {
    id: row.id,
    customerId: row.customer_id,
    customerName: row.customer_name || '',
    agentId: row.agent_id,
    agentName: row.agent_name || '',
    agentAgency: row.agent_agency || '',
    agentAvatar: row.agent_avatar || '',
    countryId: row.country_id,
    countryName: row.country_name || '',
    leadId: row.lead_id || null,
    status: row.status,
    expiresAtMs: Number(row.expires_at_ms || 0),
    lastMessageAt: row.last_message_at ? Number(row.last_message_at) : null,
    lastMessagePreview: row.last_message_preview || '',
    unreadCount: Number(row.unread_count || 0),
    createdAt: row.created_at,
  };
}

function mapMessage(row) {
  const mediaType = row.media_type && row.media_type !== 'none' ? row.media_type : (row.media_url ? mediaKindFromMime(row.media_mime) : 'none');
  return {
    id: row.id,
    threadId: row.thread_id,
    senderRole: row.sender_role,
    senderId: row.sender_id,
    body: row.body || '',
    mediaUrl: row.media_url || '',
    mediaType: mediaType === 'none' ? null : mediaType,
    mediaName: row.media_name || '',
    mediaMime: row.media_mime || '',
    mediaSize: Number(row.media_size || 0) || null,
    createdAt: Number(row.created_at_ms || 0),
    readAt: row.read_at_ms ? Number(row.read_at_ms) : null,
  };
}

export async function initChat() {
  await pool.query(`CREATE TABLE IF NOT EXISTS chat_threads (
    id VARCHAR(64) PRIMARY KEY,
    customer_id VARCHAR(64) NOT NULL,
    agent_id VARCHAR(64) NOT NULL,
    country_id VARCHAR(80) NOT NULL,
    lead_id VARCHAR(64) DEFAULT NULL,
    status ENUM('open','expired','closed') NOT NULL DEFAULT 'open',
    expires_at_ms BIGINT NOT NULL,
    last_message_at BIGINT DEFAULT NULL,
    last_message_preview VARCHAR(220) DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_chat_customer (customer_id, last_message_at),
    INDEX idx_chat_agent (agent_id, last_message_at),
    INDEX idx_chat_expiry (expires_at_ms, status)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

  await pool.query(`CREATE TABLE IF NOT EXISTS chat_messages (
    id VARCHAR(64) PRIMARY KEY,
    thread_id VARCHAR(64) NOT NULL,
    sender_role ENUM('customer','agent','system') NOT NULL,
    sender_id VARCHAR(64) NOT NULL DEFAULT '',
    body VARCHAR(2000) NOT NULL,
    media_url VARCHAR(500) NOT NULL DEFAULT '',
    media_type ENUM('none','image','video','file') NOT NULL DEFAULT 'none',
    media_name VARCHAR(255) NOT NULL DEFAULT '',
    media_mime VARCHAR(120) NOT NULL DEFAULT '',
    media_size INT NOT NULL DEFAULT 0,
    created_at_ms BIGINT NOT NULL,
    read_at_ms BIGINT DEFAULT NULL,
    INDEX idx_chat_msg_thread (thread_id, created_at_ms)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

  // Upgrade older chat_messages tables that predate media columns
  for (const ddl of [
    `ALTER TABLE chat_messages ADD COLUMN media_url VARCHAR(500) NOT NULL DEFAULT ''`,
    `ALTER TABLE chat_messages ADD COLUMN media_type ENUM('none','image','video','file') NOT NULL DEFAULT 'none'`,
    `ALTER TABLE chat_messages ADD COLUMN media_name VARCHAR(255) NOT NULL DEFAULT ''`,
    `ALTER TABLE chat_messages ADD COLUMN media_mime VARCHAR(120) NOT NULL DEFAULT ''`,
    `ALTER TABLE chat_messages ADD COLUMN media_size INT NOT NULL DEFAULT 0`,
  ]) {
    try {
      await pool.query(ddl);
    } catch {
      /* column already exists */
    }
  }

  await pool.query(`CREATE TABLE IF NOT EXISTS agent_push_subscriptions (
    id VARCHAR(64) PRIMARY KEY,
    agent_id VARCHAR(64) NOT NULL,
    endpoint VARCHAR(512) NOT NULL,
    p256dh VARCHAR(255) NOT NULL,
    auth VARCHAR(255) NOT NULL,
    user_agent VARCHAR(255) DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_push_endpoint (endpoint),
    INDEX idx_push_agent (agent_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

  const publicKey = env.vapid.publicKey;
  const privateKey = env.vapid.privateKey;
  const subject = env.vapid.subject;
  if (publicKey && privateKey) {
    webpush.setVapidDetails(subject, publicKey, privateKey);
  } else {
    console.warn('VAPID keys missing — agent web push disabled until configured.');
  }
}

async function resolveCustomerPass(customerId, agent, countryId) {
  const now = Date.now();
  if (!agent || agent.agent_type === 'visa_verifier') {
    return { error: 'This specialist is not available for chat.', status: 404 };
  }
  if (agent.subscription_status !== 'active') {
    return { error: 'This specialist is unavailable.', status: 404 };
  }

  const linked = safeJsonParse(agent.countries, []);
  if (agent.agent_type === 'visa') {
    const dest = countryId || linked[0] || '';
    if (!dest || (linked.length && !linked.includes(dest))) {
      return { error: 'This specialist does not cover that destination.', status: 400 };
    }
    const [[pass]] = await pool.query(
      `SELECT id, country_id, expires_at_ms, amount_paid FROM customer_country_passes
       WHERE customer_id = ? AND country_id = ? AND expires_at_ms > ?
       ORDER BY expires_at_ms DESC LIMIT 1`,
      [customerId, dest, now]
    );
    if (!pass) return { error: 'An active destination pass is required to chat.', status: 403 };
    return { pass, countryId: dest };
  }

  let dest = countryId || '';
  if (dest) {
    const [[pass]] = await pool.query(
      `SELECT id, country_id, expires_at_ms, amount_paid FROM customer_country_passes
       WHERE customer_id = ? AND country_id = ? AND expires_at_ms > ?
       ORDER BY expires_at_ms DESC LIMIT 1`,
      [customerId, dest, now]
    );
    if (pass) return { pass, countryId: dest };
  }

  const [[anyPass]] = await pool.query(
    `SELECT id, country_id, expires_at_ms, amount_paid FROM customer_country_passes
     WHERE customer_id = ? AND expires_at_ms > ?
     ORDER BY expires_at_ms DESC LIMIT 1`,
    [customerId, now]
  );
  if (!anyPass) return { error: 'An active country pass is required to chat.', status: 403 };
  return { pass: anyPass, countryId: dest || anyPass.country_id };
}

async function loadThreadAccess(threadId, auth) {
  const [[thread]] = await pool.query('SELECT * FROM chat_threads WHERE id = ?', [threadId]);
  if (!thread) return { error: 'Chat not found.', status: 404 };
  if (auth.role === 'admin') return { thread };
  if (auth.role === 'customer' && thread.customer_id === auth.id) return { thread };
  if (auth.role === 'agent' && thread.agent_id === auth.id) return { thread };
  return { error: 'You do not have access to this chat.', status: 403 };
}

async function enrichThreads(rows, auth) {
  if (!rows.length) return [];
  const customerIds = [...new Set(rows.map((r) => r.customer_id))];
  const agentIds = [...new Set(rows.map((r) => r.agent_id))];
  const countryIds = [...new Set(rows.map((r) => r.country_id).filter(Boolean))];

  const [[customers], [agents], [countries]] = await Promise.all([
    pool.query(`SELECT id, name FROM customers WHERE id IN (${customerIds.map(() => '?').join(',')})`, customerIds),
    pool.query(
      `SELECT id, name, agency, avatar FROM agents WHERE id IN (${agentIds.map(() => '?').join(',')})`,
      agentIds
    ),
    countryIds.length
      ? pool.query(`SELECT id, name FROM countries WHERE id IN (${countryIds.map(() => '?').join(',')})`, countryIds)
      : Promise.resolve([[]]),
  ]);

  const customerMap = Object.fromEntries(customers.map((c) => [c.id, c]));
  const agentMap = Object.fromEntries(agents.map((a) => [a.id, a]));
  const countryMap = Object.fromEntries(countries.map((c) => [c.id, c]));

  const unreadRole = auth.role === 'customer' ? 'agent' : auth.role === 'agent' ? 'customer' : null;
  let unreadMap = {};
  if (unreadRole) {
    const threadIds = rows.map((r) => r.id);
    const [unreadRows] = await pool.query(
      `SELECT thread_id, COUNT(*) AS cnt FROM chat_messages
       WHERE thread_id IN (${threadIds.map(() => '?').join(',')})
         AND sender_role = ? AND read_at_ms IS NULL
       GROUP BY thread_id`,
      [...threadIds, unreadRole]
    );
    unreadMap = Object.fromEntries(unreadRows.map((r) => [r.thread_id, Number(r.cnt)]));
  }

  return rows.map((row) =>
    mapThread({
      ...row,
      customer_name: customerMap[row.customer_id]?.name,
      agent_name: agentMap[row.agent_id]?.name,
      agent_agency: agentMap[row.agent_id]?.agency,
      agent_avatar: agentMap[row.agent_id]?.avatar,
      country_name: countryMap[row.country_id]?.name,
      unread_count: unreadMap[row.id] || 0,
    })
  );
}

async function expireThreadIfNeeded(thread, io) {
  if (!thread || thread.status !== 'open') return thread;
  if (Number(thread.expires_at_ms) > Date.now()) return thread;
  await pool.query(`UPDATE chat_threads SET status = 'expired' WHERE id = ? AND status = 'open'`, [thread.id]);
  const msg = {
    id: randomUUID(),
    thread_id: thread.id,
    sender_role: 'system',
    sender_id: '',
    body: 'This chat expired when the country pass ended. Purchase a new pass to continue.',
    created_at_ms: Date.now(),
    read_at_ms: null,
  };
  await pool.query(
    `INSERT INTO chat_messages (id, thread_id, sender_role, sender_id, body, created_at_ms)
     VALUES (?, ?, 'system', '', ?, ?)`,
    [msg.id, thread.id, msg.body, msg.created_at_ms]
  );
  await pool.query(
    `UPDATE chat_threads SET last_message_at = ?, last_message_preview = ? WHERE id = ?`,
    [msg.created_at_ms, msg.body.slice(0, 200), thread.id]
  );
  const expired = { ...thread, status: 'expired' };
  io?.to(`thread:${thread.id}`).emit('thread:expired', { threadId: thread.id, message: mapMessage(msg) });
  io?.to(`thread:${thread.id}`).emit('message:new', mapMessage(msg));
  return expired;
}

async function insertMessage({
  thread,
  senderRole,
  senderId,
  body,
  mediaUrl = '',
  mediaType = 'none',
  mediaName = '',
  mediaMime = '',
  mediaSize = 0,
}) {
  const id = randomUUID();
  const createdAt = Date.now();
  const trimmed = String(body || '').trim().slice(0, MAX_BODY);
  const safeUrl = isSafeMediaUrl(mediaUrl) ? String(mediaUrl).slice(0, 500) : '';
  const kind = ['image', 'video', 'file'].includes(mediaType)
    ? mediaType
    : mediaKindFromMime(mediaMime);
  const hasMedia = Boolean(safeUrl && kind !== 'none');
  if (!trimmed && !hasMedia) {
    const err = new Error('Message cannot be empty.');
    err.status = 400;
    throw err;
  }
  const finalType = hasMedia ? kind : 'none';
  const finalName = hasMedia ? String(mediaName || 'Attachment').slice(0, 255) : '';
  const finalMime = hasMedia ? String(mediaMime || '').slice(0, 120) : '';
  const finalSize = hasMedia ? Math.max(0, Number(mediaSize) || 0) : 0;
  const preview = mediaPreviewLabel({
    body: trimmed,
    mediaType: finalType,
    mediaName: finalName,
  }).slice(0, 200);

  await pool.query(
    `INSERT INTO chat_messages
      (id, thread_id, sender_role, sender_id, body, media_url, media_type, media_name, media_mime, media_size, created_at_ms)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, thread.id, senderRole, senderId || '', trimmed, hasMedia ? safeUrl : '', finalType, finalName, finalMime, finalSize, createdAt]
  );
  await pool.query(
    `UPDATE chat_threads SET last_message_at = ?, last_message_preview = ?, status = IF(status = 'closed', 'open', status) WHERE id = ?`,
    [createdAt, preview, thread.id]
  );
  return mapMessage({
    id,
    thread_id: thread.id,
    sender_role: senderRole,
    sender_id: senderId || '',
    body: trimmed,
    media_url: hasMedia ? safeUrl : '',
    media_type: finalType,
    media_name: finalName,
    media_mime: finalMime,
    media_size: finalSize,
    created_at_ms: createdAt,
    read_at_ms: null,
  });
}

async function notifyAgentPush(agentId, payload) {
  if (!env.vapid.publicKey || !env.vapid.privateKey) return;
  const online = agentSockets.get(agentId);
  if (online && online.size > 0) return;

  const [subs] = await pool.query(
    'SELECT id, endpoint, p256dh, auth FROM agent_push_subscriptions WHERE agent_id = ?',
    [agentId]
  );
  if (!subs.length) return;

  const body = JSON.stringify({
    title: payload.title || 'New VISAIGO message',
    body: payload.body || 'You have a new chat message.',
    url: payload.url || '/agent?tab=messages',
    threadId: payload.threadId || null,
  });

  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          body
        );
      } catch (error) {
        if (error.statusCode === 404 || error.statusCode === 410) {
          await pool.query('DELETE FROM agent_push_subscriptions WHERE id = ?', [sub.id]);
        } else {
          console.error('Web push failed:', error.statusCode || error.message);
        }
      }
    })
  );
}

function trackAgentSocket(agentId, socketId, connected) {
  if (!agentId) return;
  let set = agentSockets.get(agentId);
  if (!set) {
    set = new Set();
    agentSockets.set(agentId, set);
  }
  if (connected) set.add(socketId);
  else set.delete(socketId);
  if (!set.size) agentSockets.delete(agentId);
}

async function resolveSocketAuth(socket) {
  const handshakeToken = socket.handshake.auth?.token || socket.handshake.query?.token;
  const bearer = typeof handshakeToken === 'string' ? handshakeToken : null;
  if (bearer) {
    const session = await verifyToken(bearer);
    if (session) return session;
  }
  const adminToken = adminCookieToken(socket.handshake.headers.cookie);
  if (adminToken) {
    const session = await verifyToken(adminToken);
    if (session?.role === 'admin') return session;
  }
  return null;
}

export function createChatHttpServer(app) {
  return createServer(app);
}

function createNoopIo() {
  const chain = { emit() { return chain; } };
  return { to() { return chain; }, use() {}, on() {} };
}

export function registerChat(app, httpServer) {
  const io = httpServer
    ? new Server(httpServer, {
        path: '/socket.io',
        cors: { origin: corsOriginOption(), credentials: true },
      })
    : createNoopIo();

  app.get('/api/push/vapid-public-key', (_req, res) => {
    const key = env.vapid.publicKey;
    if (!key) return res.status(503).json({ error: 'Push notifications are not configured.' });
    res.json({ publicKey: key });
  });

  app.get('/api/agent/push-status', requireRole('agent'), async (req, res) => {
    const [[row]] = await pool.query(
      'SELECT id FROM agent_push_subscriptions WHERE agent_id = ? LIMIT 1',
      [req.auth.id]
    );
    res.json({ required: true, subscribed: Boolean(row) });
  });

  app.post('/api/push/subscribe', requireRole('agent'), async (req, res) => {
    const { endpoint, keys, userAgent = '' } = req.body || {};
    if (!endpoint || !keys?.p256dh || !keys?.auth) {
      return res.status(400).json({ error: 'Invalid push subscription.' });
    }
    const id = randomUUID();
    await pool.query(
      `INSERT INTO agent_push_subscriptions (id, agent_id, endpoint, p256dh, auth, user_agent)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE agent_id = VALUES(agent_id), p256dh = VALUES(p256dh),
         auth = VALUES(auth), user_agent = VALUES(user_agent)`,
      [id, req.auth.id, String(endpoint).slice(0, 512), String(keys.p256dh).slice(0, 255), String(keys.auth).slice(0, 255), String(userAgent).slice(0, 255)]
    );
    res.status(201).json({ ok: true, subscribed: true });
  });

  app.delete('/api/push/subscribe', requireRole('agent'), async (req, res) => {
    const { endpoint } = req.body || {};
    if (endpoint) {
      await pool.query('DELETE FROM agent_push_subscriptions WHERE agent_id = ? AND endpoint = ?', [
        req.auth.id,
        endpoint,
      ]);
    } else {
      await pool.query('DELETE FROM agent_push_subscriptions WHERE agent_id = ?', [req.auth.id]);
    }
    res.json({ ok: true, subscribed: false });
  });

  app.post('/api/chat/threads', requireRole('customer'), async (req, res) => {
    try {
      await expireMemberships();
      const { agentId, countryId = '', packageTitle = 'Consultation', messagePreview = '' } = req.body || {};
      if (typeof agentId !== 'string' || !agentId) {
        return res.status(400).json({ error: 'Choose a specialist.' });
      }

      const [[agent]] = await pool.query('SELECT * FROM agents WHERE id = ?', [agentId]);
      const resolved = await resolveCustomerPass(req.auth.id, agent, typeof countryId === 'string' ? countryId : '');
      if (resolved.error) return res.status(resolved.status || 400).json({ error: resolved.error });

      const [[customer]] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.auth.id]);
      if (!customer) return res.status(401).json({ error: 'Account is unavailable.' });

      const destId = resolved.countryId;
      const [[country]] = await pool.query('SELECT id, name FROM countries WHERE id = ?', [destId]);
      const now = Date.now();

      const [[existing]] = await pool.query(
        `SELECT * FROM chat_threads
         WHERE customer_id = ? AND agent_id = ? AND country_id = ? AND status = 'open' AND expires_at_ms > ?
         ORDER BY last_message_at DESC LIMIT 1`,
        [customer.id, agent.id, destId, now]
      );

      if (existing) {
        const [threads] = await enrichThreads([existing], req.auth);
        return res.json({ thread: threads[0], created: false });
      }

      const threadId = randomUUID();
      const leadId = randomUUID();
      const preview =
        typeof messagePreview === 'string' && messagePreview.trim()
          ? messagePreview.trim().slice(0, 500)
          : `Hello ${agent.name}, I would like guidance via VISAIGO chat.`;

      await pool.query(
        `INSERT INTO leads (id, customer_id, customer_name, customer_email, customer_phone,
          passport_number, passport_verified, country_id, country_name, agent_id, agent_name, agent_type,
          package_title, package_price, pass_fee_paid, status, message_preview)
         VALUES (?, ?, ?, ?, ?, '', ?, ?, ?, ?, ?, ?, ?, 0, ?, 'In Chat', ?)`,
        [
          leadId,
          customer.id,
          customer.name,
          customer.email,
          customer.phone || '',
          customer.verification_status === 'verified' ? 1 : 0,
          destId,
          country?.name || 'Global',
          agent.id,
          agent.name,
          agent.agent_type,
          typeof packageTitle === 'string' ? packageTitle.slice(0, 180) : 'Consultation',
          resolved.pass.amount_paid || 0,
          preview,
        ]
      );

      await pool.query(
        `INSERT INTO chat_threads (id, customer_id, agent_id, country_id, lead_id, status, expires_at_ms, last_message_at, last_message_preview)
         VALUES (?, ?, ?, ?, ?, 'open', ?, ?, ?)`,
        [threadId, customer.id, agent.id, destId, leadId, Number(resolved.pass.expires_at_ms), now, preview.slice(0, 200)]
      );

      const first = await insertMessage({
        thread: { id: threadId },
        senderRole: 'customer',
        senderId: customer.id,
        body: preview.slice(0, MAX_BODY),
      });

      const [[thread]] = await pool.query('SELECT * FROM chat_threads WHERE id = ?', [threadId]);
      const [threads] = await enrichThreads([thread], req.auth);
      io.to(`agent:${agent.id}`).emit('message:new', first);
      io.to(`agent:${agent.id}`).emit('thread:updated', threads[0]);
      await notifyAgentPush(agent.id, {
        title: `New chat from ${customer.name}`,
        body: first.body.slice(0, 120),
        threadId,
        url: `/agent?tab=messages&thread=${threadId}`,
      });

      res.status(201).json({ thread: threads[0], message: first, created: true });
    } catch (error) {
      console.error('Create chat thread failed:', error);
      res.status(error.status || 500).json({ error: error.message || 'Could not start chat.' });
    }
  });

  async function listThreadsHandler(req, res) {
    try {
      const auth = req.admin
        ? { role: 'admin', id: req.admin.id }
        : req.auth;
      const { q = '', status = '', customerId = '', agentId = '', countryId = '' } = req.query || {};
      const clauses = [];
      const params = [];

      if (auth.role === 'customer') {
        clauses.push('customer_id = ?');
        params.push(auth.id);
      } else if (auth.role === 'agent') {
        clauses.push('agent_id = ?');
        params.push(auth.id);
      } else if (auth.role === 'admin') {
        if (customerId) {
          clauses.push('customer_id = ?');
          params.push(String(customerId));
        }
        if (agentId) {
          clauses.push('agent_id = ?');
          params.push(String(agentId));
        }
        if (countryId) {
          clauses.push('country_id = ?');
          params.push(String(countryId));
        }
      } else {
        return res.status(403).json({ error: 'Forbidden.' });
      }

      if (status && ['open', 'expired', 'closed'].includes(String(status))) {
        clauses.push('status = ?');
        params.push(String(status));
      }

      let sql = `SELECT * FROM chat_threads ${clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''} ORDER BY COALESCE(last_message_at, UNIX_TIMESTAMP(created_at)*1000) DESC LIMIT 200`;
      const [rows] = await pool.query(sql, params);
      let threads = await enrichThreads(rows, auth);

      const query = String(q || '').trim().toLowerCase();
      if (query) {
        threads = threads.filter(
          (t) =>
            t.customerName.toLowerCase().includes(query) ||
            t.agentName.toLowerCase().includes(query) ||
            t.agentAgency.toLowerCase().includes(query) ||
            t.countryName.toLowerCase().includes(query) ||
            t.lastMessagePreview.toLowerCase().includes(query)
        );
      }

      res.json({ threads });
    } catch (error) {
      console.error('List chat threads failed:', error);
      res.status(500).json({ error: 'Could not load chats.' });
    }
  }

  app.get('/api/chat/threads', requireRole('customer'), listThreadsHandler);
  app.get('/api/agent/chat/threads', requireRole('agent'), listThreadsHandler);
  app.get('/api/admin/chat/threads', requireAdmin, listThreadsHandler);

  /** Unique customers who have opened chats with this agent — with contact details. */
  app.get('/api/agent/customers', requireRole('agent'), async (req, res) => {
    try {
      const agentId = req.auth.id;
      const q = String(req.query?.q || '').trim().toLowerCase();

      const [rows] = await pool.query(
        `SELECT
           c.id,
           c.name,
           c.email,
           c.phone,
           c.nationality,
           c.passport_number,
           c.verification_status,
           COUNT(t.id) AS thread_count,
           SUM(CASE WHEN t.status = 'open' THEN 1 ELSE 0 END) AS open_thread_count,
           MAX(COALESCE(t.last_message_at, UNIX_TIMESTAMP(t.created_at) * 1000)) AS last_message_at
         FROM chat_threads t
         INNER JOIN customers c ON c.id = t.customer_id
         WHERE t.agent_id = ?
         GROUP BY c.id, c.name, c.email, c.phone, c.nationality, c.passport_number, c.verification_status
         ORDER BY last_message_at DESC
         LIMIT 300`,
        [agentId],
      );

      if (!rows.length) {
        return res.set('Cache-Control', 'no-store').json({ customers: [] });
      }

      const customerIds = rows.map((row) => row.id);
      const [threadRows] = await pool.query(
        `SELECT id, customer_id, country_id, status, last_message_at, last_message_preview, expires_at_ms
         FROM chat_threads
         WHERE agent_id = ? AND customer_id IN (${customerIds.map(() => '?').join(',')})
         ORDER BY COALESCE(last_message_at, UNIX_TIMESTAMP(created_at) * 1000) DESC`,
        [agentId, ...customerIds],
      );

      const countryIds = [...new Set(threadRows.map((row) => row.country_id).filter(Boolean))];
      const countryMap = {};
      if (countryIds.length) {
        const [countries] = await pool.query(
          `SELECT id, name FROM countries WHERE id IN (${countryIds.map(() => '?').join(',')})`,
          countryIds,
        );
        for (const country of countries) countryMap[country.id] = country.name;
      }

      const byCustomer = new Map();
      for (const thread of threadRows) {
        if (!byCustomer.has(thread.customer_id)) byCustomer.set(thread.customer_id, []);
        byCustomer.get(thread.customer_id).push(thread);
      }

      let customers = rows.map((row) => {
        const threads = byCustomer.get(row.id) || [];
        const latest = threads[0] || null;
        const destinations = [];
        const seen = new Set();
        for (const thread of threads) {
          if (!thread.country_id || seen.has(thread.country_id)) continue;
          seen.add(thread.country_id);
          destinations.push({
            id: thread.country_id,
            name: countryMap[thread.country_id] || thread.country_id,
          });
        }
        return {
          id: row.id,
          name: row.name || 'Customer',
          email: row.email || '',
          phone: row.phone || '',
          nationality: row.nationality || '',
          passportNumber: row.passport_number || '',
          verificationStatus: row.verification_status || 'pending',
          threadCount: Number(row.thread_count) || 0,
          openThreadCount: Number(row.open_thread_count) || 0,
          lastMessageAt: row.last_message_at ? Number(row.last_message_at) : null,
          lastMessagePreview: latest?.last_message_preview || '',
          lastThreadId: latest?.id || null,
          lastThreadStatus: latest?.status || null,
          destinations,
        };
      });

      if (q) {
        customers = customers.filter((customer) =>
          [customer.name, customer.email, customer.phone, customer.passportNumber, ...customer.destinations.map((d) => d.name)]
            .join(' ')
            .toLowerCase()
            .includes(q),
        );
      }

      res.set('Cache-Control', 'no-store').json({ customers });
    } catch (error) {
      console.error('List agent customers failed:', error);
      res.status(500).json({ error: 'Could not load customers.' });
    }
  });

  async function getMessagesHandler(req, res) {
    try {
      const auth = req.admin ? { role: 'admin', id: req.admin.id } : req.auth;
      const access = await loadThreadAccess(req.params.id, auth);
      if (access.error) return res.status(access.status).json({ error: access.error });

      let thread = await expireThreadIfNeeded(access.thread, io);
      const before = Number(req.query.before || 0) || null;
      const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
      const params = [thread.id];
      let sql = `SELECT * FROM chat_messages WHERE thread_id = ?`;
      if (before) {
        sql += ' AND created_at_ms < ?';
        params.push(before);
      }
      sql += ' ORDER BY created_at_ms DESC LIMIT ?';
      params.push(limit);
      const [rows] = await pool.query(sql, params);
      const messages = rows.reverse().map(mapMessage);

      if (auth.role === 'customer' || auth.role === 'agent') {
        const otherRole = auth.role === 'customer' ? 'agent' : 'customer';
        await pool.query(
          `UPDATE chat_messages SET read_at_ms = ? WHERE thread_id = ? AND sender_role = ? AND read_at_ms IS NULL`,
          [Date.now(), thread.id, otherRole]
        );
      }

      const [enriched] = await enrichThreads([thread], auth);
      res.json({ thread: enriched, messages });
    } catch (error) {
      console.error('Get chat messages failed:', error);
      res.status(500).json({ error: 'Could not load messages.' });
    }
  }

  app.get('/api/chat/threads/:id/messages', requireRole('customer'), getMessagesHandler);
  app.get('/api/agent/chat/threads/:id/messages', requireRole('agent'), getMessagesHandler);
  app.get('/api/admin/chat/threads/:id/messages', requireAdmin, getMessagesHandler);

  /**
   * Hostinger-safe poll sync — no WebSockets required.
   * Client calls every few seconds with `since` (ms) + optional `threadId`.
   */
  async function syncChatHandler(req, res) {
    try {
      const auth = req.admin ? { role: 'admin', id: req.admin.id } : req.auth;
      const since = Math.max(0, Number(req.query.since) || 0);
      const threadId = typeof req.query.threadId === 'string' ? req.query.threadId.trim() : '';
      const serverTime = Date.now();

      const clauses = [];
      const params = [];
      if (auth.role === 'customer') {
        clauses.push('customer_id = ?');
        params.push(auth.id);
      } else if (auth.role === 'agent') {
        clauses.push('agent_id = ?');
        params.push(auth.id);
      } else if (auth.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden.' });
      }

      if (since > 0) {
        clauses.push('COALESCE(last_message_at, UNIX_TIMESTAMP(created_at)*1000) > ?');
        params.push(since);
      }

      const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
      const [rows] = await pool.query(
        `SELECT * FROM chat_threads ${where}
         ORDER BY COALESCE(last_message_at, UNIX_TIMESTAMP(created_at)*1000) DESC
         LIMIT ${since > 0 ? 50 : 200}`,
        params
      );
      const threads = await enrichThreads(rows, auth);

      let messages = [];
      let thread = null;
      if (threadId) {
        const access = await loadThreadAccess(threadId, auth);
        if (!access.error) {
          const live = await expireThreadIfNeeded(access.thread, io);
          const [enriched] = await enrichThreads([live], auth);
          thread = enriched;

          const msgParams = [live.id];
          let msgSql = 'SELECT * FROM chat_messages WHERE thread_id = ?';
          if (since > 0) {
            msgSql += ' AND created_at_ms > ?';
            msgParams.push(since);
          }
          msgSql += ' ORDER BY created_at_ms ASC LIMIT 100';
          const [msgRows] = await pool.query(msgSql, msgParams);
          messages = msgRows.map(mapMessage);

          if (auth.role === 'customer' || auth.role === 'agent') {
            const otherRole = auth.role === 'customer' ? 'agent' : 'customer';
            await pool.query(
              `UPDATE chat_messages SET read_at_ms = ? WHERE thread_id = ? AND sender_role = ? AND read_at_ms IS NULL`,
              [serverTime, live.id, otherRole]
            );
          }
        }
      }

      const unreadRole = auth.role === 'customer' ? 'agent' : auth.role === 'agent' ? 'customer' : null;
      let inboxUnread = 0;
      if (unreadRole && (auth.role === 'customer' || auth.role === 'agent')) {
        const ownerCol = auth.role === 'customer' ? 'customer_id' : 'agent_id';
        const [[row]] = await pool.query(
          `SELECT COUNT(*) AS n FROM chat_messages m
           INNER JOIN chat_threads t ON t.id = m.thread_id
           WHERE t.${ownerCol} = ? AND m.sender_role = ? AND m.read_at_ms IS NULL
             AND m.created_at_ms > ?`,
          [auth.id, unreadRole, Math.max(0, since - 1)]
        );
        inboxUnread = Number(row?.n || 0);
      }

      res.json({
        serverTime,
        since,
        threads,
        messages,
        thread,
        inboxUnread,
        transport: 'poll',
      });
    } catch (error) {
      console.error('Chat sync poll failed:', error);
      res.status(500).json({ error: 'Could not sync chat.' });
    }
  }

  app.get('/api/chat/sync', requireRole('customer'), syncChatHandler);
  app.get('/api/agent/chat/sync', requireRole('agent'), syncChatHandler);
  app.get('/api/admin/chat/sync', requireAdmin, syncChatHandler);

  async function postMessageHandler(req, res) {
    try {
      const auth = req.auth;
      if (auth.role === 'admin') {
        return res.status(403).json({ error: 'Admin chat is read-only.' });
      }
      const access = await loadThreadAccess(req.params.id, auth);
      if (access.error) return res.status(access.status).json({ error: access.error });

      let thread = await expireThreadIfNeeded(access.thread, io);
      if (auth.role === 'customer') {
        if (thread.status !== 'open' || Number(thread.expires_at_ms) <= Date.now()) {
          return res.status(403).json({ error: 'This chat has expired. Renew your country pass to continue.' });
        }
      } else if (auth.role === 'agent' && thread.status === 'closed') {
        return res.status(403).json({ error: 'This chat is closed.' });
      }

      const message = await insertMessage({
        thread,
        senderRole: auth.role,
        senderId: auth.id,
        body: req.body?.body,
        mediaUrl: req.body?.mediaUrl || '',
        mediaType: req.body?.mediaType || 'none',
        mediaName: req.body?.mediaName || '',
        mediaMime: req.body?.mediaMime || '',
        mediaSize: req.body?.mediaSize || 0,
      });

      try {
        io.to(`thread:${thread.id}`).emit('message:new', message);
        if (auth.role === 'customer') {
          io.to(`agent:${thread.agent_id}`).emit('message:new', message);
        } else {
          io.to(`customer:${thread.customer_id}`).emit('message:new', message);
        }
      } catch {
        /* Socket optional — Hostinger web hosting uses REST poll sync */
      }

      if (auth.role === 'customer') {
        await notifyAgentPush(thread.agent_id, {
          title: 'New chat message',
          body: mediaPreviewLabel({
            body: message.body,
            mediaType: message.mediaType || 'none',
            mediaName: message.mediaName,
          }).slice(0, 120),
          threadId: thread.id,
          url: `/agent?tab=messages&thread=${thread.id}`,
        });
      }

      res.status(201).json({ message, transport: 'poll' });
    } catch (error) {
      console.error('Post chat message failed:', error);
      res.status(error.status || 500).json({ error: error.message || 'Could not send message.' });
    }
  }

  async function uploadChatMediaHandler(req, res) {
    try {
      if (req.auth?.role === 'admin') {
        return res.status(403).json({ error: 'Admin chat is read-only.' });
      }
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded.' });
      }
      const result = await uploadBufferToFtp(req.file.buffer, req.file.originalname, 'chat');
      const mediaType = mediaKindFromMime(req.file.mimetype);
      res.status(201).json({
        mediaUrl: result.url,
        mediaType,
        mediaName: req.file.originalname,
        mediaMime: req.file.mimetype,
        mediaSize: req.file.size,
      });
    } catch (error) {
      console.error('Chat media upload failed:', error);
      const msg = error.message || 'Could not upload file.';
      const status = /only images|file too large|File too large/i.test(msg) ? 400 : 500;
      res.status(status).json({ error: msg });
    }
  }

  function runChatUpload(req, res, next) {
    chatUpload.single('file')(req, res, (err) => {
      if (!err) return next();
      const msg = err.message || 'Upload failed.';
      const status = err.code === 'LIMIT_FILE_SIZE' ? 400 : 400;
      return res.status(status).json({
        error: err.code === 'LIMIT_FILE_SIZE'
          ? 'File is too large (max 25 MB).'
          : msg,
      });
    });
  }

  app.post('/api/chat/upload', requireRole('customer'), runChatUpload, uploadChatMediaHandler);
  app.post('/api/agent/chat/upload', requireRole('agent'), runChatUpload, uploadChatMediaHandler);
  app.post('/api/chat/threads/:id/messages', requireRole('customer'), postMessageHandler);
  app.post('/api/agent/chat/threads/:id/messages', requireRole('agent'), postMessageHandler);

  io.use(async (socket, next) => {
    try {
      const auth = await resolveSocketAuth(socket);
      if (!auth) return next(new Error('unauthorized'));
      socket.data.auth = auth;
      next();
    } catch (error) {
      next(error);
    }
  });

  io.on('connection', (socket) => {
    const auth = socket.data.auth;
    if (auth.role === 'agent') {
      socket.join(`agent:${auth.id}`);
      trackAgentSocket(auth.id, socket.id, true);
    } else if (auth.role === 'customer') {
      socket.join(`customer:${auth.id}`);
    } else if (auth.role === 'admin') {
      socket.join('admin:monitor');
    }

    socket.on('disconnect', () => {
      if (auth.role === 'agent') trackAgentSocket(auth.id, socket.id, false);
    });

    socket.on('thread:join', async (payload, ack) => {
      try {
        const threadId = payload?.threadId;
        const access = await loadThreadAccess(threadId, auth);
        if (access.error) {
          ack?.({ ok: false, error: access.error });
          return;
        }
        socket.join(`thread:${threadId}`);
        ack?.({ ok: true });
      } catch (error) {
        ack?.({ ok: false, error: error.message });
      }
    });

    socket.on('message:send', async (payload, ack) => {
      try {
        if (auth.role === 'admin') {
          ack?.({ ok: false, error: 'Admin chat is read-only.' });
          return;
        }
        const access = await loadThreadAccess(payload?.threadId, auth);
        if (access.error) {
          ack?.({ ok: false, error: access.error });
          return;
        }
        let thread = await expireThreadIfNeeded(access.thread, io);
        if (auth.role === 'customer' && (thread.status !== 'open' || Number(thread.expires_at_ms) <= Date.now())) {
          ack?.({ ok: false, error: 'This chat has expired.', expired: true });
          return;
        }
        const message = await insertMessage({
          thread,
          senderRole: auth.role,
          senderId: auth.id,
          body: payload?.body,
          mediaUrl: payload?.mediaUrl || '',
          mediaType: payload?.mediaType || 'none',
          mediaName: payload?.mediaName || '',
          mediaMime: payload?.mediaMime || '',
          mediaSize: payload?.mediaSize || 0,
        });
        io.to(`thread:${thread.id}`).emit('message:new', message);
        if (auth.role === 'customer') {
          io.to(`agent:${thread.agent_id}`).emit('message:new', message);
          await notifyAgentPush(thread.agent_id, {
            title: 'New chat message',
            body: mediaPreviewLabel({
              body: message.body,
              mediaType: message.mediaType || 'none',
              mediaName: message.mediaName,
            }).slice(0, 120),
            threadId: thread.id,
            url: `/agent?tab=messages&thread=${thread.id}`,
          });
        } else {
          io.to(`customer:${thread.customer_id}`).emit('message:new', message);
        }
        ack?.({ ok: true, message });
      } catch (error) {
        ack?.({ ok: false, error: error.message });
      }
    });

    socket.on('typing', async (payload) => {
      try {
        const threadId = payload?.threadId;
        const access = await loadThreadAccess(threadId, auth);
        if (access.error || auth.role === 'admin') return;
        socket.to(`thread:${threadId}`).emit('typing', {
          threadId,
          role: auth.role,
          id: auth.id,
          typing: Boolean(payload?.typing),
        });
      } catch {
        /* ignore */
      }
    });

    socket.on('read', async (payload) => {
      try {
        if (auth.role !== 'customer' && auth.role !== 'agent') return;
        const access = await loadThreadAccess(payload?.threadId, auth);
        if (access.error) return;
        const otherRole = auth.role === 'customer' ? 'agent' : 'customer';
        const now = Date.now();
        await pool.query(
          `UPDATE chat_messages SET read_at_ms = ? WHERE thread_id = ? AND sender_role = ? AND read_at_ms IS NULL`,
          [now, access.thread.id, otherRole]
        );
        socket.to(`thread:${access.thread.id}`).emit('read', {
          threadId: access.thread.id,
          role: auth.role,
          readAt: now,
        });
      } catch {
        /* ignore */
      }
    });
  });

  return io;
}
