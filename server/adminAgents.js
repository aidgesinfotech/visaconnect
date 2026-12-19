import { pool } from './db.js';
import { requireAdmin } from './middleware/adminSession.js';

export function registerAdminAgentRoutes(app) {
  app.get('/api/admin/agents/:id/customer-chats', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '');
      const [[agent]] = await pool.query('SELECT id, name, email, agency FROM agents WHERE id = ?', [id]);
      if (!agent) return res.status(404).json({ error: 'Agent not found.' });

      const [rows] = await pool.query(
        `SELECT t.*,
            cu.name AS customer_name,
            cu.email AS customer_email,
            cu.phone AS customer_phone,
            c.name AS country_name
         FROM chat_threads t
         LEFT JOIN customers cu ON cu.id = t.customer_id
         LEFT JOIN countries c ON c.id = t.country_id
         WHERE t.agent_id = ?
         ORDER BY COALESCE(t.last_message_at, UNIX_TIMESTAMP(t.created_at)*1000) DESC
         LIMIT 200`,
        [id],
      );

      res.json({
        agent: { id: agent.id, name: agent.name, email: agent.email, agency: agent.agency || '' },
        threads: rows.map((t) => ({
          id: t.id,
          customerId: t.customer_id,
          customerName: t.customer_name || 'Customer',
          customerEmail: t.customer_email || '',
          customerPhone: t.customer_phone || '',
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
}
