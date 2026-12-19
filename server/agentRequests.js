import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { AGENT_TYPES, pool } from './db.js';
import { visaReviewFeeInr } from '../shared/visaReview.js';
import { requireAdmin } from './middleware/adminSession.js';

const slots = ['businessProof', 'authorizationProof', 'gstProof'];
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { files: slots.length, fileSize: 3 * 1024 * 1024, fields: 12, fieldSize: 4096 },
}).fields(slots.map((name) => ({ name, maxCount: 1 })));

const attempts = new Map();
const interval = 60 * 60 * 1000;
setInterval(() => {
  for (const [ip, attempt] of attempts) if (attempt.until <= Date.now()) attempts.delete(ip);
}, interval).unref();

export async function initAgentRequests() {
  await pool.query(`CREATE TABLE IF NOT EXISTS agent_requests (
    id CHAR(36) PRIMARY KEY, name VARCHAR(120) NOT NULL, email VARCHAR(160) NOT NULL UNIQUE,
    agency VARCHAR(160) NOT NULL, whatsapp VARCHAR(40) NOT NULL, agent_type VARCHAR(30) NOT NULL,
    country_id VARCHAR(80), authority VARCHAR(120), license_number VARCHAR(80), gstin VARCHAR(15),
    notes VARCHAR(1500), password_hash VARCHAR(255), status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
    decision_note VARCHAR(500), approved_agent_id VARCHAR(64), reviewed_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX (status, created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
  await pool.query(`CREATE TABLE IF NOT EXISTS agent_request_documents (
    request_id CHAR(36) NOT NULL, kind VARCHAR(30) NOT NULL, filename VARCHAR(180) NOT NULL,
    mime_type VARCHAR(32) NOT NULL, contents MEDIUMBLOB NOT NULL, PRIMARY KEY (request_id, kind),
    FOREIGN KEY (request_id) REFERENCES agent_requests(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
}

function limitApplications(req, res, next) {
  const now = Date.now();
  let attempt = attempts.get(req.ip);
  if (!attempt || attempt.until <= now) {
    attempt = { until: now + interval, count: 0 };
    attempts.set(req.ip, attempt);
  }
  if (++attempt.count > 10) return res.status(429).json({ error: 'Too many submissions. Try again later.' });
  next();
}

function readFiles(req, res, next) {
  upload(req, res, (error) => {
    if (error) return res.status(400).json({ error: 'Upload one PDF, JPG or PNG per document field, up to 3 MB each.' });
    next();
  });
}

function documentType(buffer) {
  if (buffer.subarray(0, 5).toString() === '%PDF-') return { mime: 'application/pdf', ext: 'pdf' };
  if (buffer.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return { mime: 'image/jpeg', ext: 'jpg' };
  if (buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return { mime: 'image/png', ext: 'png' };
  return null;
}

async function submit(req, res) {
  if (!req.is('multipart/form-data')) return res.status(415).json({ error: 'Submit the application with its document files.' });
  const body = req.body || {};
  const limits = { name: 120, email: 160, agency: 160, whatsapp: 40, agentType: 30, country: 80, authority: 120, license: 80, gstin: 15, notes: 1500 };
  const fields = {};
  for (const [key, max] of Object.entries(limits)) {
    const value = body[key] ?? '';
    if (typeof value !== 'string' || value.trim().length > max) return res.status(400).json({ error: 'Check the length and format of the application fields.' });
    fields[key] = value.trim();
  }
  const { name, agency, whatsapp, agentType, country, authority, license, notes } = fields;
  const email = fields.email.toLowerCase();
  const gstin = fields.gstin.toUpperCase();
  const password = body.password;
  const authorizationRequired = agentType === 'visa' || agentType === 'legal_advisor';
  if (!name || !agency || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || !/^\+?[\d ()-]+$/.test(whatsapp) || !/^\d{8,15}$/.test(whatsapp.replace(/\D/g, ''))
    || !AGENT_TYPES.includes(agentType) || typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72
    || body.consent !== 'yes') {
    return res.status(400).json({ error: 'Enter valid contact details, select a category, set an 8–72 byte password, and confirm consent.' });
  }
  if (gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin)) return res.status(400).json({ error: 'Enter a valid GSTIN format or leave the field blank.' });
  if (agentType === 'visa') {
    const [[destination]] = await pool.query('SELECT id FROM countries WHERE id = ?', [country]);
    if (!destination) return res.status(400).json({ error: 'Choose one valid consulting destination.' });
  }
  const files = req.files || {};
  if (!files.businessProof || (authorizationRequired && (!authority || !license || !files.authorizationProof)) || (gstin && !files.gstProof)) {
    return res.status(400).json({ error: 'Attach business proof and any required authorization or GST documents.' });
  }
  const documents = [];
  for (const kind of slots) {
    if (!files[kind]) continue;
    const file = files[kind][0];
    const type = documentType(file.buffer);
    if (!type) return res.status(400).json({ error: 'Only valid PDF, JPG and PNG documents are accepted.' });
    documents.push([kind, `${kind}.${type.ext}`, type.mime, file.buffer]);
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[existing]] = await conn.query('SELECT id FROM agents WHERE email = ?', [email]);
    if (existing) {
      await conn.rollback();
      return res.status(409).json({ error: 'An agent account already uses this email. Sign in to continue.' });
    }
    const [[previous]] = await conn.query('SELECT id, status FROM agent_requests WHERE email = ? FOR UPDATE', [email]);
    if (previous && previous.status !== 'rejected') {
      await conn.rollback();
      return res.status(409).json({ error: 'An application for this email has already been submitted.' });
    }
    const id = previous?.id || randomUUID();
    const values = [name, agency, whatsapp, agentType, agentType === 'visa' ? country : null, authority || null, license || null, gstin || null, notes || null, passwordHash];
    if (previous) {
      await conn.query(`UPDATE agent_requests SET name=?, agency=?, whatsapp=?, agent_type=?, country_id=?, authority=?,
        license_number=?, gstin=?, notes=?, password_hash=?, status='pending', decision_note=NULL, reviewed_at=NULL,
        created_at=CURRENT_TIMESTAMP WHERE id=?`, [...values, id]);
      await conn.query('DELETE FROM agent_request_documents WHERE request_id = ?', [id]);
    } else {
      await conn.query(`INSERT INTO agent_requests (id, email, name, agency, whatsapp, agent_type, country_id,
        authority, license_number, gstin, notes, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [id, email, ...values]);
    }
    await conn.query('INSERT INTO agent_request_documents (request_id, kind, filename, mime_type, contents) VALUES ?', [documents.map((doc) => [id, ...doc])]);
    await conn.commit();
    res.status(201).json({ id });
  } catch (error) {
    await conn.rollback();
    if (error.code === 'ER_DUP_ENTRY' || error.code === 'ER_LOCK_DEADLOCK') return res.status(409).json({ error: 'An application for this email already exists or is being submitted.' });
    throw error;
  } finally {
    conn.release();
  }
}

async function review(req, res) {
  const { decision, note = '' } = req.body || {};
  if (!['approve', 'reject'].includes(decision) || typeof note !== 'string' || note.trim().length > 500) {
    return res.status(400).json({ error: 'Choose a valid decision and enter up to 500 characters.' });
  }
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[request]] = await conn.query('SELECT * FROM agent_requests WHERE id=? FOR UPDATE', [req.params.id]);
    if (!request || request.status !== 'pending') {
      await conn.rollback();
      return res.status(409).json({ error: 'This application is unavailable or already reviewed.' });
    }
    let agentId = null;
    if (decision === 'approve') {
      agentId = randomUUID();
      const countries = request.country_id ? [request.country_id] : [];
      const contact = request.agent_type === 'visa_verifier' ? '' : request.whatsapp;
      await conn.query(`INSERT INTO agents (id, agent_type, name, email, password_hash, agency, whatsapp, whatsapp_display, countries,
        languages, documents, services_offered, work_showcase_videos, verification_status, license_number, verification_fee_inr)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', '[]', '[]', '[]', 'verified', ?, ?)`, [
        agentId, request.agent_type, request.name, request.email, request.password_hash,
        request.agency, contact, contact, JSON.stringify(countries), request.license_number || '', visaReviewFeeInr,
      ]);
    }
    const status = agentId ? 'approved' : 'rejected';
    await conn.query(`UPDATE agent_requests SET status=?, decision_note=?, approved_agent_id=?, password_hash=NULL,
      reviewed_at=CURRENT_TIMESTAMP WHERE id=?`, [status, note.trim() || null, agentId, request.id]);
    await conn.query('INSERT INTO activity_logs (id, type, title, detail) VALUES (?, ?, ?, ?)',
      [randomUUID(), 'agent', agentId ? 'Agent application approved' : 'Agent application rejected', request.name]);
    await conn.commit();
    res.json({ status, agentId });
  } catch (error) {
    await conn.rollback();
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'An agent account already uses this email.' });
    throw error;
  } finally {
    conn.release();
  }
}

export function registerAgentRequestRoutes(app) {
  app.post('/api/agent-requests', limitApplications, readFiles, submit);
  app.get('/api/admin/agent-requests', requireAdmin, async (req, res) => {
    const status = ['pending', 'approved', 'rejected'].includes(req.query.status) ? req.query.status : 'pending';
    const page = Math.max(1, Math.min(100000, parseInt(req.query.page, 10) || 1));
    const [rows] = await pool.query(`SELECT r.id, r.name, r.email, r.agency, r.whatsapp, r.agent_type, r.authority,
      r.license_number, r.gstin, r.notes, r.status, r.created_at, r.reviewed_at, r.decision_note, r.approved_agent_id,
      c.name AS country FROM agent_requests r LEFT JOIN countries c ON c.id=r.country_id
      WHERE r.status=? ORDER BY r.created_at DESC, r.id LIMIT 20 OFFSET ?`, [status, (page - 1) * 20]);
    const [[count]] = await pool.query('SELECT COUNT(*) AS total FROM agent_requests WHERE status=?', [status]);
    const [docs] = rows.length ? await pool.query('SELECT request_id, kind, mime_type FROM agent_request_documents WHERE request_id IN (?)', [rows.map(({ id }) => id)]) : [[]];
    res.json({ total: Number(count.total), requests: rows.map((row) => ({ ...row, documents: docs.filter((doc) => doc.request_id === row.id) })) });
  });
  app.get('/api/admin/agent-requests/:id/documents/:kind', requireAdmin, async (req, res) => {
    const [[file]] = await pool.query('SELECT filename, mime_type, contents FROM agent_request_documents WHERE request_id=? AND kind=?', [req.params.id, req.params.kind]);
    if (!file) return res.sendStatus(404);
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Content-Security-Policy', "sandbox; default-src 'none'");
    res.set('Content-Disposition', `inline; filename="${file.filename}"`);
    res.type(file.mime_type).send(file.contents);
  });
  app.post('/api/admin/agent-requests/:id/review', requireAdmin, review);
}
