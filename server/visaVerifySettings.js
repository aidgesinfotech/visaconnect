import { pool } from './db.js';
import { requireAdmin } from './middleware/adminSession.js';
import { env } from './env.js';

const DEFAULT_PROFILE = 'security_medium';
const DEFAULT_API_URL = 'https://api2.idanalyzer.com/scan';

export async function initVisaVerifySettings() {
  await pool.query(`CREATE TABLE IF NOT EXISTS visa_verify_settings (
    id TINYINT PRIMARY KEY,
    enabled TINYINT(1) NOT NULL DEFAULT 1,
    api_key TEXT NOT NULL,
    webhook_secret TEXT NOT NULL,
    profile VARCHAR(120) NOT NULL DEFAULT 'security_medium',
    api_url VARCHAR(255) NOT NULL DEFAULT 'https://api2.idanalyzer.com/scan',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

  await pool.query(
    `INSERT IGNORE INTO visa_verify_settings (id, enabled, api_key, webhook_secret, profile, api_url)
     VALUES (1, 1, '', '', ?, ?)`,
    [DEFAULT_PROFILE, DEFAULT_API_URL],
  );

  const [[row]] = await pool.query('SELECT api_key, webhook_secret FROM visa_verify_settings WHERE id = 1');
  if (row && !String(row.api_key || '').trim()) {
    const seedKey = env.idAnalyzer.apiKey;
    const seedSecret = env.idAnalyzer.webhookSecret;
    if (seedKey) {
      await pool.query(
        `UPDATE visa_verify_settings
         SET api_key = ?, webhook_secret = ?, profile = ?, api_url = ?, enabled = 1
         WHERE id = 1`,
        [seedKey, seedSecret, DEFAULT_PROFILE, DEFAULT_API_URL],
      );
      console.log('[visa-verify] Seeded Visa Verify API credentials from env into admin settings.');
    }
  }
}

export async function loadVisaVerifySettings() {
  const [[row]] = await pool.query('SELECT * FROM visa_verify_settings WHERE id = 1');
  return (
    row || {
      enabled: 0,
      api_key: '',
      webhook_secret: '',
      profile: DEFAULT_PROFILE,
      api_url: DEFAULT_API_URL,
    }
  );
}

export function mapVisaVerifySettings(row) {
  return {
    enabled: Boolean(Number(row.enabled)),
    apiKey: row.api_key || '',
    webhookSecret: row.webhook_secret || '',
    profile: row.profile || DEFAULT_PROFILE,
    apiUrl: row.api_url || DEFAULT_API_URL,
    configured: Boolean(String(row.api_key || '').trim()),
    updatedAt: row.updated_at || null,
  };
}

/** Credentials used by passport scan + webhook (plaintext from DB). */
export async function getVisaVerifyCredentials() {
  const row = await loadVisaVerifySettings();
  const enabled = Boolean(Number(row.enabled));
  const apiKey = String(row.api_key || '').trim();
  return {
    enabled,
    apiKey,
    webhookSecret: String(row.webhook_secret || '').trim(),
    profile: String(row.profile || DEFAULT_PROFILE).trim() || DEFAULT_PROFILE,
    apiUrl: String(row.api_url || DEFAULT_API_URL).trim() || DEFAULT_API_URL,
    ready: enabled && Boolean(apiKey),
  };
}

export function registerVisaVerifyAdminRoutes(app) {
  app.get('/api/admin/visa-verify', requireAdmin, async (_req, res) => {
    try {
      const row = await loadVisaVerifySettings();
      res.json(mapVisaVerifySettings(row));
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/admin/visa-verify', requireAdmin, async (req, res) => {
    try {
      const apiKey = String(req.body?.apiKey ?? '').trim();
      const webhookSecret = String(req.body?.webhookSecret ?? '').trim();
      const profile = String(req.body?.profile ?? DEFAULT_PROFILE).trim() || DEFAULT_PROFILE;
      const apiUrl = String(req.body?.apiUrl ?? DEFAULT_API_URL).trim() || DEFAULT_API_URL;
      const enabled = req.body?.enabled === false || req.body?.enabled === 0 || req.body?.enabled === '0'
        ? 0
        : 1;

      if (apiUrl && !/^https:\/\//i.test(apiUrl)) {
        return res.status(400).json({ error: 'API URL must start with https://' });
      }

      await pool.query(
        `UPDATE visa_verify_settings
         SET enabled = ?, api_key = ?, webhook_secret = ?, profile = ?, api_url = ?
         WHERE id = 1`,
        [enabled, apiKey, webhookSecret, profile.slice(0, 120), apiUrl.slice(0, 255)],
      );

      const row = await loadVisaVerifySettings();
      res.json(mapVisaVerifySettings(row));
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
}
