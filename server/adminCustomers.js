import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { pool } from './db.js';
import { requireAdmin } from './middleware/adminSession.js';

function cleanEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function cleanPhone(value) {
  return String(value || '').trim();
}

export function registerAdminCustomerRoutes(app, { mapCustomerRow, addLog }) {
  app.post('/api/admin/customers', requireAdmin, async (req, res) => {
    try {
      const name = String(req.body?.name || '').trim();
      const email = cleanEmail(req.body?.email);
      const phone = cleanPhone(req.body?.phone);
      const password = String(req.body?.password || '');
      const nationality = String(req.body?.nationality || 'India').trim() || 'India';
      const issuingCountry = String(req.body?.issuingCountry || 'India').trim() || 'India';
      const passportNumber = String(req.body?.passportNumber || '').trim().toUpperCase();

      if (!name || name.length > 120) return res.status(400).json({ error: 'Enter a valid name.' });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
        return res.status(400).json({ error: 'Enter a valid email.' });
      }
      if (!phone || phone.length > 40) return res.status(400).json({ error: 'Enter a valid phone number.' });
      if (!password || password.length < 4 || Buffer.byteLength(password) > 72) {
        return res.status(400).json({ error: 'Password must be 4–72 characters.' });
      }

      const [[existing]] = await pool.query('SELECT id FROM customers WHERE email = ?', [email]);
      if (existing) return res.status(409).json({ error: 'A customer with this email already exists.' });

      const id = `cust_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
      const passwordHash = await bcrypt.hash(password, 10);
      await pool.query(
        `INSERT INTO customers (
          id, name, email, phone, password_hash, nationality, issuing_country,
          passport_number, verification_status, saved_destinations
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'not_submitted', ?)`,
        [id, name, email, phone, passwordHash, nationality, issuingCountry, passportNumber, JSON.stringify([])],
      );
      await addLog('admin', 'Customer Created', `${name} (${email})`);
      const [[row]] = await pool.query('SELECT * FROM customers WHERE id = ?', [id]);
      res.status(201).json({ customer: await mapCustomerRow(row) });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/admin/customers/:id', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '');
      const [[existing]] = await pool.query('SELECT * FROM customers WHERE id = ?', [id]);
      if (!existing) return res.status(404).json({ error: 'Customer not found.' });

      const name = String(req.body?.name || '').trim();
      const email = cleanEmail(req.body?.email);
      const phone = cleanPhone(req.body?.phone);
      const password = String(req.body?.password || '');
      const nationality = String(req.body?.nationality || 'India').trim() || 'India';
      const issuingCountry = String(req.body?.issuingCountry || 'India').trim() || 'India';
      const passportNumber = String(req.body?.passportNumber || '').trim().toUpperCase();

      if (!name || name.length > 120) return res.status(400).json({ error: 'Enter a valid name.' });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
        return res.status(400).json({ error: 'Enter a valid email.' });
      }
      if (!phone || phone.length > 40) return res.status(400).json({ error: 'Enter a valid phone number.' });
      if (password && (password.length < 4 || Buffer.byteLength(password) > 72)) {
        return res.status(400).json({ error: 'Password must be 4–72 characters.' });
      }

      const [[dup]] = await pool.query('SELECT id FROM customers WHERE email = ? AND id <> ?', [email, id]);
      if (dup) return res.status(409).json({ error: 'Another customer already uses this email.' });

      const params = [name, email, phone, nationality, issuingCountry, passportNumber];
      let sql = `UPDATE customers SET
        name = ?, email = ?, phone = ?, nationality = ?, issuing_country = ?, passport_number = ?`;
      if (password) {
        sql += ', password_hash = ?';
        params.push(await bcrypt.hash(password, 10));
      }
      sql += ' WHERE id = ?';
      params.push(id);
      await pool.query(sql, params);
      await addLog('admin', 'Customer Updated', `${name} (${email})`);
      const [[row]] = await pool.query('SELECT * FROM customers WHERE id = ?', [id]);
      res.json({ customer: await mapCustomerRow(row) });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/admin/customers/:id', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '');
      const [[existing]] = await pool.query('SELECT id, name, email FROM customers WHERE id = ?', [id]);
      if (!existing) return res.status(404).json({ error: 'Customer not found.' });

      await pool.query('DELETE FROM customer_country_passes WHERE customer_id = ?', [id]);
      try {
        await pool.query('DELETE FROM ai_chat_messages WHERE thread_id IN (SELECT id FROM ai_chat_threads WHERE customer_id = ?)', [id]);
        await pool.query('DELETE FROM ai_chat_threads WHERE customer_id = ?', [id]);
      } catch {
        /* AI chat tables may not exist in older DBs */
      }
      try {
        const [threads] = await pool.query('SELECT id FROM chat_threads WHERE customer_id = ?', [id]);
        for (const t of threads) {
          await pool.query('DELETE FROM chat_messages WHERE thread_id = ?', [t.id]);
        }
        await pool.query('DELETE FROM chat_threads WHERE customer_id = ?', [id]);
      } catch {
        /* chat tables optional */
      }
      await pool.query('DELETE FROM leads WHERE customer_id = ?', [id]);
      await pool.query('DELETE FROM customers WHERE id = ?', [id]);
      await addLog('admin', 'Customer Deleted', `${existing.name} (${existing.email})`);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/admin/customers/:id/plans', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '');
      const [[customer]] = await pool.query('SELECT id, name, email FROM customers WHERE id = ?', [id]);
      if (!customer) return res.status(404).json({ error: 'Customer not found.' });

      const [rows] = await pool.query(
        `SELECT p.*, c.name AS country_name
         FROM customer_country_passes p
         LEFT JOIN countries c ON c.id = p.country_id
         WHERE p.customer_id = ?
         ORDER BY p.purchased_at_ms DESC`,
        [id],
      );
      const now = Date.now();
      res.json({
        customer: { id: customer.id, name: customer.name, email: customer.email },
        plans: rows.map((r) => ({
          id: r.id,
          countryId: r.country_id,
          countryName: r.country_name || r.country_id,
          amountPaid: Number(r.amount_paid),
          paymentRef: r.payment_ref,
          purchasedAt: Number(r.purchased_at_ms),
          expiresAt: Number(r.expires_at_ms),
          active: Number(r.expires_at_ms) > now,
        })),
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/admin/customers/:id/agent-chats', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '');
      const [[customer]] = await pool.query('SELECT id, name, email FROM customers WHERE id = ?', [id]);
      if (!customer) return res.status(404).json({ error: 'Customer not found.' });

      const [rows] = await pool.query(
        `SELECT t.*,
            a.name AS agent_name,
            a.agency AS agent_agency,
            a.email AS agent_email,
            c.name AS country_name
         FROM chat_threads t
         LEFT JOIN agents a ON a.id = t.agent_id
         LEFT JOIN countries c ON c.id = t.country_id
         WHERE t.customer_id = ?
         ORDER BY COALESCE(t.last_message_at, UNIX_TIMESTAMP(t.created_at)*1000) DESC
         LIMIT 200`,
        [id],
      );

      res.json({
        customer: { id: customer.id, name: customer.name, email: customer.email },
        threads: rows.map((t) => ({
          id: t.id,
          agentId: t.agent_id,
          agentName: t.agent_name || 'Agent',
          agentAgency: t.agent_agency || '',
          agentEmail: t.agent_email || '',
          countryId: t.country_id,
          countryName: t.country_name || t.country_id,
          status: t.status,
          lastPreview: t.last_message_preview || '',
          lastMessageAt: t.last_message_at ? Number(t.last_message_at) : null,
          expiresAt: t.expires_at_ms ? Number(t.expires_at_ms) : null,
          createdAt: t.created_at,
        })),
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/admin/agent-chats/:threadId', requireAdmin, async (req, res) => {
    try {
      const threadId = String(req.params.threadId || '');
      const [[thread]] = await pool.query(
        `SELECT t.*, a.name AS agent_name, c.name AS country_name, cu.name AS customer_name
         FROM chat_threads t
         LEFT JOIN agents a ON a.id = t.agent_id
         LEFT JOIN countries c ON c.id = t.country_id
         LEFT JOIN customers cu ON cu.id = t.customer_id
         WHERE t.id = ?`,
        [threadId],
      );
      if (!thread) return res.status(404).json({ error: 'Chat thread not found.' });

      const [messages] = await pool.query(
        `SELECT * FROM chat_messages WHERE thread_id = ? ORDER BY created_at_ms ASC LIMIT 500`,
        [threadId],
      );

      res.json({
        thread: {
          id: thread.id,
          agentName: thread.agent_name || 'Agent',
          customerName: thread.customer_name || 'Customer',
          countryName: thread.country_name || thread.country_id,
          status: thread.status,
        },
        messages: messages.map((m) => ({
          id: m.id,
          role: m.sender_role,
          text: m.body,
          mediaUrl: m.media_url || '',
          mediaType: m.media_type || 'none',
          mediaName: m.media_name || '',
          createdAt: Number(m.created_at_ms),
        })),
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
}
