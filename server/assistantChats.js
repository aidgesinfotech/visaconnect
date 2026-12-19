import { randomUUID } from 'node:crypto';
import { pool, safeJsonParse } from './db.js';
import { extractToken, requireRole, verifyToken } from './middleware/auth.js';
import { requireAdmin } from './middleware/adminSession.js';

export async function initAssistantChats() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ai_chat_threads (
      id VARCHAR(64) PRIMARY KEY,
      customer_id VARCHAR(64) NOT NULL,
      title VARCHAR(160) NOT NULL DEFAULT 'New chat',
      last_preview VARCHAR(255) NOT NULL DEFAULT '',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_ai_threads_customer (customer_id, updated_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS ai_chat_messages (
      id VARCHAR(64) PRIMARY KEY,
      thread_id VARCHAR(64) NOT NULL,
      role ENUM('user','assistant') NOT NULL,
      text TEXT NOT NULL,
      highlights JSON NULL,
      follow_ups JSON NULL,
      portal_link JSON NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_ai_messages_thread (thread_id, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

function mapThread(row) {
  return {
    id: row.id,
    customerId: row.customer_id,
    title: row.title || 'New chat',
    lastPreview: row.last_preview || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    customerName: row.customer_name || undefined,
    customerEmail: row.customer_email || undefined,
  };
}

function mapMessage(row) {
  return {
    id: row.id,
    threadId: row.thread_id,
    role: row.role,
    text: row.text,
    highlights: safeJsonParse(row.highlights, []),
    followUps: safeJsonParse(row.follow_ups, []),
    portalLink: safeJsonParse(row.portal_link, null),
    createdAt: row.created_at,
  };
}

function titleFromQuestion(question = '') {
  const clean = String(question).replace(/\s+/g, ' ').trim();
  if (!clean) return 'New chat';
  return clean.length > 56 ? `${clean.slice(0, 56)}…` : clean;
}

export async function appendAssistantExchange({ customerId, threadId, question, reply }) {
  if (!customerId || !threadId) return null;

  const [[thread]] = await pool.query(
    'SELECT id, title FROM ai_chat_threads WHERE id = ? AND customer_id = ?',
    [threadId, customerId],
  );
  if (!thread) return null;

  const userId = `aim-${randomUUID().slice(0, 12)}`;
  const botId = `aim-${randomUUID().slice(0, 12)}`;
  const preview = String(reply?.text || '').slice(0, 180);
  const nextTitle = thread.title === 'New chat' ? titleFromQuestion(question) : thread.title;

  await pool.query(
    `INSERT INTO ai_chat_messages (id, thread_id, role, text) VALUES (?, ?, 'user', ?)`,
    [userId, threadId, String(question).slice(0, 6000)],
  );
  await pool.query(
    `INSERT INTO ai_chat_messages (id, thread_id, role, text, highlights, follow_ups, portal_link)
     VALUES (?, ?, 'assistant', ?, ?, ?, ?)`,
    [
      botId,
      threadId,
      String(reply?.text || '').slice(0, 8000),
      JSON.stringify(reply?.highlights || []),
      JSON.stringify(reply?.followUps || []),
      JSON.stringify(reply?.portalLink || null),
    ],
  );
  await pool.query(
    `UPDATE ai_chat_threads
     SET title = ?, last_preview = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [nextTitle, preview, threadId],
  );

  return { userId, botId, title: nextTitle };
}

export function registerAssistantChatRoutes(app) {
  app.get('/api/customer/ai-chats', requireRole('customer'), async (req, res) => {
    try {
      const [rows] = await pool.query(
        `SELECT * FROM ai_chat_threads
         WHERE customer_id = ?
         ORDER BY updated_at DESC
         LIMIT 100`,
        [req.auth.id],
      );
      res.set('Cache-Control', 'no-store').json({ threads: rows.map(mapThread) });
    } catch (error) {
      console.error('[ai-chats] list', error);
      res.status(500).json({ error: 'Could not load chats.' });
    }
  });

  app.post('/api/customer/ai-chats', requireRole('customer'), async (req, res) => {
    try {
      const id = `ait-${randomUUID().slice(0, 12)}`;
      const title = titleFromQuestion(req.body?.title || 'New chat');
      await pool.query(
        `INSERT INTO ai_chat_threads (id, customer_id, title, last_preview)
         VALUES (?, ?, ?, '')`,
        [id, req.auth.id, title === 'New chat' ? 'New chat' : title],
      );
      const [[row]] = await pool.query('SELECT * FROM ai_chat_threads WHERE id = ?', [id]);
      res.set('Cache-Control', 'no-store').json({ thread: mapThread(row) });
    } catch (error) {
      console.error('[ai-chats] create', error);
      res.status(500).json({ error: 'Could not create chat.' });
    }
  });

  app.get('/api/customer/ai-chats/:id', requireRole('customer'), async (req, res) => {
    try {
      const [[thread]] = await pool.query(
        'SELECT * FROM ai_chat_threads WHERE id = ? AND customer_id = ?',
        [req.params.id, req.auth.id],
      );
      if (!thread) return res.status(404).json({ error: 'Chat not found.' });
      const [messages] = await pool.query(
        'SELECT * FROM ai_chat_messages WHERE thread_id = ? ORDER BY created_at ASC, id ASC',
        [thread.id],
      );
      res.set('Cache-Control', 'no-store').json({
        thread: mapThread(thread),
        messages: messages.map(mapMessage),
      });
    } catch (error) {
      console.error('[ai-chats] get', error);
      res.status(500).json({ error: 'Could not load chat.' });
    }
  });

  app.delete('/api/customer/ai-chats/:id', requireRole('customer'), async (req, res) => {
    try {
      const [result] = await pool.query(
        'DELETE FROM ai_chat_threads WHERE id = ? AND customer_id = ?',
        [req.params.id, req.auth.id],
      );
      if (!result.affectedRows) return res.status(404).json({ error: 'Chat not found.' });
      await pool.query('DELETE FROM ai_chat_messages WHERE thread_id = ?', [req.params.id]);
      res.json({ ok: true });
    } catch (error) {
      console.error('[ai-chats] delete', error);
      res.status(500).json({ error: 'Could not delete chat.' });
    }
  });

  app.get('/api/admin/customers/:customerId/ai-chats', requireAdmin, async (req, res) => {
    try {
      const customerId = String(req.params.customerId || '').trim();
      const [[customer]] = await pool.query('SELECT id, name, email FROM customers WHERE id = ?', [customerId]);
      if (!customer) return res.status(404).json({ error: 'Customer not found.' });
      const [rows] = await pool.query(
        `SELECT t.*, c.name AS customer_name, c.email AS customer_email
         FROM ai_chat_threads t
         JOIN customers c ON c.id = t.customer_id
         WHERE t.customer_id = ?
         ORDER BY t.updated_at DESC
         LIMIT 200`,
        [customerId],
      );
      res.set('Cache-Control', 'no-store').json({
        customer: { id: customer.id, name: customer.name, email: customer.email },
        threads: rows.map(mapThread),
      });
    } catch (error) {
      console.error('[ai-chats] admin list', error);
      res.status(500).json({ error: 'Could not load customer AI chats.' });
    }
  });

  app.get('/api/admin/ai-chats/:threadId', requireAdmin, async (req, res) => {
    try {
      const [[thread]] = await pool.query(
        `SELECT t.*, c.name AS customer_name, c.email AS customer_email
         FROM ai_chat_threads t
         JOIN customers c ON c.id = t.customer_id
         WHERE t.id = ?`,
        [req.params.threadId],
      );
      if (!thread) return res.status(404).json({ error: 'Chat not found.' });
      const [messages] = await pool.query(
        'SELECT * FROM ai_chat_messages WHERE thread_id = ? ORDER BY created_at ASC, id ASC',
        [thread.id],
      );
      res.set('Cache-Control', 'no-store').json({
        thread: mapThread(thread),
        messages: messages.map(mapMessage),
      });
    } catch (error) {
      console.error('[ai-chats] admin get', error);
      res.status(500).json({ error: 'Could not load chat messages.' });
    }
  });
}

export async function resolveCustomerIdFromRequest(req) {
  const session = await verifyToken(extractToken(req));
  return session?.role === 'customer' ? session.id : null;
}
