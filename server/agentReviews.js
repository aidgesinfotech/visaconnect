import { randomUUID } from 'node:crypto';
import { pool } from './db.js';
import { extractToken, requireRole, verifyToken } from './middleware/auth.js';

export async function initAgentReviews() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS agent_reviews (
      id VARCHAR(64) PRIMARY KEY,
      agent_id VARCHAR(64) NOT NULL,
      customer_id VARCHAR(64) NOT NULL,
      rating TINYINT UNSIGNED NOT NULL,
      title VARCHAR(120) NOT NULL DEFAULT '',
      body VARCHAR(1200) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uq_agent_customer (agent_id, customer_id),
      INDEX idx_agent_reviews_agent (agent_id, created_at),
      INDEX idx_agent_reviews_customer (customer_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

}

export { seedDemoReviewsIfNeeded };

function mapReview(row) {
  return {
    id: row.id,
    agentId: row.agent_id,
    customerId: row.customer_id,
    customerName: row.customer_name || 'Verified traveler',
    rating: Number(row.rating),
    title: row.title || '',
    body: row.body,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isMine: Boolean(row.is_mine),
  };
}

async function countUniqueClients(agentId) {
  const [[row]] = await pool.query(
    `SELECT COUNT(*) AS total FROM (
       SELECT customer_id FROM chat_threads WHERE agent_id = ? AND customer_id IS NOT NULL AND customer_id <> ''
       UNION
       SELECT customer_id FROM leads WHERE agent_id = ? AND customer_id IS NOT NULL AND customer_id <> ''
       UNION
       SELECT customer_id FROM agent_reviews WHERE agent_id = ?
     ) u`,
    [agentId, agentId, agentId],
  );
  return Number(row?.total || 0);
}

async function refreshAgentRating(agentId) {
  const [[stats]] = await pool.query(
    `SELECT COUNT(*) AS count, ROUND(AVG(rating), 2) AS avgRating
     FROM agent_reviews WHERE agent_id = ?`,
    [agentId],
  );
  const clients = await countUniqueClients(agentId);
  if (stats?.count) {
    await pool.query(
      'UPDATE agents SET rating = ?, clients_helped = GREATEST(clients_helped, ?) WHERE id = ?',
      [Number(stats.avgRating), clients, agentId],
    );
  } else if (clients > 0) {
    await pool.query(
      'UPDATE agents SET clients_helped = GREATEST(clients_helped, ?) WHERE id = ?',
      [clients, agentId],
    );
  }
}

/** Attach live rating / reviewCount / clientsHelped onto mapped agent objects. */
export async function attachLiveAgentStats(agents = []) {
  if (!agents.length) return agents;
  const [reviewRows] = await pool.query(
    `SELECT agent_id AS agentId,
            COUNT(*) AS reviewCount,
            ROUND(AVG(rating), 2) AS avgRating
     FROM agent_reviews
     GROUP BY agent_id`,
  );
  const [clientRows] = await pool.query(
    `SELECT agent_id AS agentId, COUNT(*) AS clients FROM (
       SELECT agent_id, customer_id FROM chat_threads
         WHERE customer_id IS NOT NULL AND customer_id <> ''
       UNION
       SELECT agent_id, customer_id FROM leads
         WHERE customer_id IS NOT NULL AND customer_id <> ''
       UNION
       SELECT agent_id, customer_id FROM agent_reviews
     ) t
     GROUP BY agent_id`,
  );

  const reviewsById = Object.fromEntries(reviewRows.map((r) => [r.agentId, r]));
  const clientsById = Object.fromEntries(clientRows.map((r) => [r.agentId, Number(r.clients || 0)]));

  return agents.map((agent) => {
    const rev = reviewsById[agent.id];
    const liveClients = clientsById[agent.id] || 0;
    const rating = rev?.reviewCount
      ? Number(rev.avgRating)
      : Number(agent.rating || 0);
    const clientsHelped = Math.max(Number(agent.clientsHelped || 0), liveClients);
    return {
      ...agent,
      rating,
      reviewCount: Number(rev?.reviewCount || 0),
      clientsHelped,
      experienceYears: Number(agent.experienceYears || 0),
    };
  });
}

async function seedDemoReviewsIfNeeded() {
  const [[{ count }]] = await pool.query('SELECT COUNT(*) AS count FROM agent_reviews');
  if (count > 0) return;

  const [agents] = await pool.query('SELECT id, agency, name FROM agents WHERE subscription_status = ? OR agent_type = ? LIMIT 20', [
    'active',
    'visa_verifier',
  ]);
  if (!agents.length) return;

  // Ensure a demo customer exists for seeded reviews
  let [[customer]] = await pool.query('SELECT id, name FROM customers ORDER BY created_at ASC LIMIT 1');
  if (!customer) {
    const id = `cust-review-demo`;
    await pool.query(
      `INSERT INTO customers (id, name, email, phone, password_hash, saved_destinations, verification_status)
       VALUES (?, 'Aisha Verma', 'aisha.reviews@visaigo.in', '+919800011223', ?, '[]', 'verified')`,
      [id, '$2a$10$abcdefghijklmnopqrstuv'], // placeholder — login not used for seed rows
    );
    customer = { id, name: 'Aisha Verma' };
  }

  const samples = [
    { rating: 5, title: 'Clear guidance', body: 'Very professional desk. Explained every step and replied quickly on chat.' },
    { rating: 5, title: 'Smooth experience', body: 'Got exactly the help I needed. Documents checklist was clear and practical.' },
    { rating: 4, title: 'Helpful specialist', body: 'Good support overall. Would recommend to friends planning the same route.' },
    { rating: 5, title: 'Trusted partner', body: 'Felt confident chatting on VISAIGO. Transparent process and polite follow-ups.' },
  ];

  // Extra synthetic customers for variety (only if emails free)
  const extra = [
    { id: 'cust-rev-2', name: 'Rohan Patel', email: 'rohan.reviews@visaigo.in' },
    { id: 'cust-rev-3', name: 'Meera Shah', email: 'meera.reviews@visaigo.in' },
    { id: 'cust-rev-4', name: 'Kabir Singh', email: 'kabir.reviews@visaigo.in' },
  ];
  for (const c of extra) {
    await pool.query(
      `INSERT IGNORE INTO customers (id, name, email, phone, password_hash, saved_destinations, verification_status)
       VALUES (?, ?, ?, '+919800000000', ?, '[]', 'verified')`,
      [c.id, c.name, c.email, '$2a$10$abcdefghijklmnopqrstuv'],
    );
  }

  const reviewers = [customer, ...extra];
  let i = 0;
  for (const agent of agents) {
    const n = 2 + (i % 3);
    for (let j = 0; j < n; j += 1) {
      const sample = samples[(i + j) % samples.length];
      const reviewer = reviewers[(i + j) % reviewers.length];
      try {
        await pool.query(
          `INSERT INTO agent_reviews (id, agent_id, customer_id, rating, title, body)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [`rev-${agent.id}-${j}`, agent.id, reviewer.id, sample.rating, sample.title, sample.body],
        );
      } catch {
        // unique / FK race — skip
      }
    }
    await refreshAgentRating(agent.id);
    i += 1;
  }
}

export function registerAgentReviewRoutes(app) {
  app.get('/api/agents/:agentId/reviews', async (req, res) => {
    try {
      const agentId = String(req.params.agentId || '').trim();
      if (!agentId) return res.status(400).json({ error: 'Agent id required.' });

      const [[agent]] = await pool.query('SELECT id, rating FROM agents WHERE id = ?', [agentId]);
      if (!agent) return res.status(404).json({ error: 'Agent not found.' });

      let myCustomerId = null;
      const session = await verifyToken(extractToken(req));
      if (session?.role === 'customer') myCustomerId = session.id;

      const [rows] = await pool.query(
        `SELECT r.*, c.name AS customer_name,
           CASE WHEN r.customer_id = ? THEN 1 ELSE 0 END AS is_mine
         FROM agent_reviews r
         JOIN customers c ON c.id = r.customer_id
         WHERE r.agent_id = ?
         ORDER BY r.created_at DESC`,
        [myCustomerId || '', agentId],
      );

      const [[stats]] = await pool.query(
        `SELECT COUNT(*) AS count,
           ROUND(AVG(rating), 2) AS avgRating,
           SUM(rating = 5) AS five, SUM(rating = 4) AS four,
           SUM(rating = 3) AS three, SUM(rating = 2) AS two, SUM(rating = 1) AS one
         FROM agent_reviews WHERE agent_id = ?`,
        [agentId],
      );
      const clientsHelped = await countUniqueClients(agentId);
      const [[agentMeta]] = await pool.query(
        'SELECT experience_years AS experienceYears, clients_helped AS clientsHelped FROM agents WHERE id = ?',
        [agentId],
      );

      const mine = myCustomerId
        ? rows.find((r) => r.customer_id === myCustomerId)
        : null;

      res.set('Cache-Control', 'no-store').json({
        reviews: rows.map(mapReview),
        summary: {
          count: Number(stats?.count || 0),
          avgRating: Number(stats?.avgRating || agent.rating || 0),
          breakdown: {
            5: Number(stats?.five || 0),
            4: Number(stats?.four || 0),
            3: Number(stats?.three || 0),
            2: Number(stats?.two || 0),
            1: Number(stats?.one || 0),
          },
          clientsHelped: Math.max(Number(agentMeta?.clientsHelped || 0), clientsHelped),
          experienceYears: Number(agentMeta?.experienceYears || 0),
        },
        myReview: mine ? mapReview({ ...mine, is_mine: 1 }) : null,
      });
    } catch (error) {
      console.error('[reviews] list', error);
      res.status(500).json({ error: 'Could not load reviews.' });
    }
  });

  app.post('/api/customer/agents/:agentId/reviews', requireRole('customer'), async (req, res) => {
    try {
      const agentId = String(req.params.agentId || '').trim();
      const rating = Number(req.body?.rating);
      const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 120) : '';
      const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';

      if (!agentId) return res.status(400).json({ error: 'Agent id required.' });
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Choose a rating from 1 to 5 stars.' });
      }
      if (!body || body.length < 20) {
        return res.status(400).json({ error: 'Write at least 20 characters about your experience.' });
      }
      if (body.length > 1200) {
        return res.status(400).json({ error: 'Review is too long (max 1200 characters).' });
      }

      const [[agent]] = await pool.query('SELECT id FROM agents WHERE id = ?', [agentId]);
      if (!agent) return res.status(404).json({ error: 'Agent not found.' });

      const id = `rev-${randomUUID().slice(0, 12)}`;
      await pool.query(
        `INSERT INTO agent_reviews (id, agent_id, customer_id, rating, title, body)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           rating = VALUES(rating),
           title = VALUES(title),
           body = VALUES(body),
           updated_at = CURRENT_TIMESTAMP`,
        [id, agentId, req.auth.id, rating, title, body],
      );

      // If duplicate key update happened, keep existing id
      const [[saved]] = await pool.query(
        `SELECT r.*, c.name AS customer_name, 1 AS is_mine
         FROM agent_reviews r
         JOIN customers c ON c.id = r.customer_id
         WHERE r.agent_id = ? AND r.customer_id = ?`,
        [agentId, req.auth.id],
      );

      await refreshAgentRating(agentId);

      res.set('Cache-Control', 'no-store').json({
        ok: true,
        review: mapReview(saved),
      });
    } catch (error) {
      console.error('[reviews] create', error);
      res.status(500).json({ error: 'Could not save your review.' });
    }
  });
}
