import { pool, safeJsonParse } from './db.js';
import { requireRole } from './middleware/auth.js';
import { visaReviewStages, visaReviewTypes } from '../shared/visaReview.js';

const applicationQuery = `
  SELECT v.id, v.agent_id AS agentId, a.name AS agentName, a.agency,
    c.name AS customerName, co.name AS countryName, v.details,
    v.amount_paid AS amountPaid, v.document IS NOT NULL AS hasDocument,
    v.reply, v.reviewed_at AS reviewedAt, v.report IS NOT NULL AS hasReport, v.created_at AS createdAt
  FROM visa_verification_applications v
  JOIN agents a ON a.id = v.agent_id
  JOIN customers c ON c.id = v.customer_id
  JOIN countries co ON co.id = v.country_id
`;

export function serializeVisaReview({ visaType, stage, details, reference = '' }) {
  if (!visaReviewTypes.includes(visaType) || !visaReviewStages.includes(stage)
    || typeof details !== 'string' || !details.trim() || details.trim().length > 4000
    || typeof reference !== 'string' || reference.trim().length > 80) return null;
  return JSON.stringify({ version: 1, visaType, stage, reference: reference.trim(), details: details.trim() });
}

function mapApplication(application) {
  const submitted = safeJsonParse(application.details, null);
  return submitted?.version === 1 ? {
    ...application,
    visaType: submitted.visaType,
    stage: submitted.stage,
    reference: submitted.reference,
    details: submitted.details,
  } : application;
}

function decodeReport(value) {
  if (typeof value !== 'string' || value.length > 4 * 1024 * 1024 || !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) return null;
  const data = Buffer.from(value, 'base64');
  if (data.length > 3 * 1024 * 1024) return null;
  if (data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return { data, type: 'image/png' };
  if (data.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return { data, type: 'image/jpeg' };
  if (data.subarray(0, 5).toString() === '%PDF-') return { data, type: 'application/pdf' };
  return null;
}

const reportExtensions = { 'image/png': 'png', 'image/jpeg': 'jpg', 'application/pdf': 'pdf' };

async function requireVerifier(req, res, next) {
  const [[verifier]] = await pool.query("SELECT id FROM agents WHERE id=? AND agent_type='visa_verifier'", [req.auth.id]);
  if (!verifier) return res.status(403).json({ error: 'This workspace is available to visa verifiers.' });
  next();
}

export function registerVisaVerificationRoutes(app) {
  for (const [role, ownerColumn] of [['customer', 'customer_id'], ['agent', 'agent_id']]) {
    const auth = role === 'agent' ? [requireRole(role), requireVerifier] : [requireRole(role)];
    app.get(`/api/${role}/visa-verifications`, ...auth, async (req, res) => {
      const [applications] = await pool.execute(
        `${applicationQuery} WHERE v.${ownerColumn} = ? ORDER BY v.created_at DESC, v.id DESC`, [req.auth.id],
      );
      res.set('Cache-Control', 'no-store').json({ applications: applications.map(mapApplication) });
    });

    for (const kind of ['document', 'report']) {
      app.get(`/api/${role}/visa-verifications/:id/${kind}`, ...auth, async (req, res) => {
        const [[row]] = await pool.execute(
          `SELECT ${kind} AS data, report_mime FROM visa_verification_applications WHERE id = ? AND ${ownerColumn} = ?`,
          [req.params.id, req.auth.id],
        );
        if (!row?.data) return res.status(404).json({ error: 'File not found.' });
        const mime = kind === 'report' ? row.report_mime : 'application/pdf';
        const extension = reportExtensions[mime] || 'bin';
        return res.set('Cache-Control', 'no-store').set('X-Content-Type-Options', 'nosniff')
          .attachment(`visa-${kind === 'report' ? 'review-report' : 'application'}.${extension}`)
          .type(mime || 'application/octet-stream').send(row.data);
      });
    }
  }

  app.put('/api/agent/visa-verifications/:id/reply', requireRole('agent'), requireVerifier, async (req, res) => {
    const reply = typeof req.body?.reply === 'string' ? req.body.reply.trim() : '';
    const report = decodeReport(req.body?.report);
    if (!reply || reply.length > 4000 || !report) {
      return res.status(400).json({ error: 'Enter your findings and attach a PDF, JPG or PNG report up to 3 MB.' });
    }
    const [updated] = await pool.execute(`
      UPDATE visa_verification_applications SET reply = ?, report = ?, report_mime = ?, reviewed_at = CURRENT_TIMESTAMP
      WHERE id = ? AND agent_id = ? AND reviewed_at IS NULL
    `, [reply, report.data, report.type, req.params.id, req.auth.id]);
    if (!updated.affectedRows) {
      const [[existing]] = await pool.execute('SELECT id FROM visa_verification_applications WHERE id = ? AND agent_id = ?', [req.params.id, req.auth.id]);
      return res.status(existing ? 409 : 404).json({ error: existing ? 'This review is already completed.' : 'Assigned application not found.' });
    }
    const [[application]] = await pool.execute(`${applicationQuery} WHERE v.id = ? AND v.agent_id = ?`, [req.params.id, req.auth.id]);
    return res.set('Cache-Control', 'no-store').json({ application: mapApplication(application) });
  });
}
