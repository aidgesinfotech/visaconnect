import { createCipheriv, createDecipheriv, createHash, createPublicKey, randomBytes, randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from './db.js';
import { requireAdmin } from './middleware/adminSession.js';
import { createSession, extractToken, requireRole } from './middleware/auth.js';
import { env } from './env.js';

const callbackPath = '/api/auth/customer/google/callback';
const loopback = new Set(['localhost', '127.0.0.1', '[::1]']);
const stateCookie = 'visaigo_google_state';
const handoffCookie = 'visaigo_google_handoff';
const path = '/api/auth/customer/google';
const token = () => randomBytes(32).toString('base64url');
const digest = (value) => createHash('sha256').update(value).digest('hex');
const cookieValue = (req, name) => req.headers.cookie?.split(/;\s*/).find((item) => item.startsWith(`${name}=`))?.slice(name.length + 1);
const opts = (secure) => ({ httpOnly: true, sameSite: 'lax', secure, path });
const ttl = 10 * 60 * 1000;

export async function initGoogleLogin() {
  await pool.query(`CREATE TABLE IF NOT EXISTS google_login_settings (
    id TINYINT PRIMARY KEY, client_id VARCHAR(255), secret TEXT, redirect_uri VARCHAR(400)
  ) ENGINE=InnoDB`);
  await pool.query('INSERT IGNORE INTO google_login_settings (id) VALUES (1)');
  await pool.query(`CREATE TABLE IF NOT EXISTS customer_google_identities (
    google_sub VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    customer_id VARCHAR(64) NOT NULL UNIQUE
  ) ENGINE=InnoDB`);
  await pool.query(`CREATE TABLE IF NOT EXISTS google_login_challenges (
    token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    kind ENUM('state','handoff') NOT NULL, payload JSON NOT NULL, expires_at_ms BIGINT UNSIGNED NOT NULL,
    INDEX (expires_at_ms)
  ) ENGINE=InnoDB`);
  const clean = () => pool.query('DELETE FROM google_login_challenges WHERE expires_at_ms <= ?', [Date.now()])
    .catch((error) => console.error('Google login cleanup failed:', error.code || error.name));
  clean();
  setInterval(clean, ttl).unref();
}

function encryptionKey() {
  const secret = env.googleConfigKey;
  return secret?.length >= 32 ? createHash('sha256').update(secret).digest() : null;
}

function seal(value, key) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64');
}

function unseal(value, key) {
  const data = Buffer.from(value, 'base64');
  const decipher = createDecipheriv('aes-256-gcm', key, data.subarray(0, 12));
  decipher.setAuthTag(data.subarray(12, 28));
  return Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString('utf8');
}

async function settings() {
  const [[row]] = await pool.query('SELECT * FROM google_login_settings WHERE id = 1');
  return row;
}

function configuration(row) {
  const key = encryptionKey();
  if (!row.client_id || !row.redirect_uri || !row.secret || !key) return null;
  try {
    return { id: row.client_id, secret: unseal(row.secret, key), redirect: row.redirect_uri };
  } catch {
    return null;
  }
}

function settingsResponse(row) {
  const config = configuration(row);
  return {
    clientId: row.client_id || '',
    clientSecret: config?.secret || '',
    redirectUri: row.redirect_uri || `${env.appUrl || 'http://localhost:3000'}${callbackPath}`,
    secretSaved: Boolean(row.secret),
    enabled: Boolean(config),
    canSave: Boolean(encryptionKey()),
    mailDomain: 'visaigo.com',
  };
}

function validRedirect(value) {
  try {
    const url = new URL(value);
    return (url.protocol === 'https:' || (url.protocol === 'http:' && loopback.has(url.hostname)))
      && url.pathname === callbackPath && !url.search && !url.hash && !url.username && !url.password && url.href === value;
  } catch {
    return false;
  }
}

async function challenge(kind, payload, maxAge = ttl) {
  const value = token();
  await pool.query('INSERT INTO google_login_challenges (token_hash, kind, payload, expires_at_ms) VALUES (?, ?, ?, ?)',
    [digest(value), kind, JSON.stringify(payload), Date.now() + maxAge]);
  return value;
}

async function consume(value, kind) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(value)) return null;
  const conn = await pool.getConnection();
  try {
    const hash = digest(value);
    await conn.beginTransaction();
    const [[row]] = await conn.query('SELECT payload, expires_at_ms FROM google_login_challenges WHERE token_hash = ? AND kind = ? FOR UPDATE', [hash, kind]);
    if (row) await conn.query('DELETE FROM google_login_challenges WHERE token_hash = ?', [hash]);
    await conn.commit();
    return row?.expires_at_ms > Date.now() ? typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload : null;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

async function start(req, res, customerId) {
  const config = configuration(await settings());
  if (!config) {
    if (customerId) return res.status(503).json({ error: 'Google sign-in is unavailable.' });
    return res.redirect(303, '/customer?google=unavailable');
  }
  const verifier = token();
  const nonce = token();
  const state = await challenge('state', { customerId, verifier, nonce, clientId: config.id, redirect: config.redirect });
  const params = new URLSearchParams({
    client_id: config.id, redirect_uri: config.redirect, response_type: 'code', scope: 'openid email profile',
    state, nonce, code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256',
    prompt: 'select_account',
  });
  const url = `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
  res.cookie(stateCookie, state, { ...opts(new URL(config.redirect).protocol === 'https:'), maxAge: ttl });
  return customerId ? res.json({ url }) : res.redirect(303, url);
}

let keys = [];
let expires = 0;

async function signingKey(keyId) {
  if (expires <= Date.now() || !keys.some(({ kid }) => kid === keyId)) {
    const response = await fetch('https://www.googleapis.com/oauth2/v3/certs', { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error('Google signing key request failed');
    keys = (await response.json()).keys || [];
    const maxAge = Number(response.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1] || 300);
    expires = Date.now() + maxAge * 1000;
  }
  const key = keys.find(({ kid, kty }) => kid === keyId && kty === 'RSA');
  if (!key) throw new Error('Google signing key unavailable');
  return createPublicKey({ key, format: 'jwk' });
}

async function googleIdentity(code, config, flow) {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'authorization_code', code, client_id: config.id, client_secret: config.secret,
      redirect_uri: config.redirect, code_verifier: flow.verifier,
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error('Google token exchange failed');
  const { id_token: idToken } = await response.json();
  const header = jwt.decode(idToken, { complete: true })?.header;
  if (header?.alg !== 'RS256' || typeof header.kid !== 'string') throw new Error('Invalid Google token header');
  const identity = jwt.verify(idToken, await signingKey(header.kid), {
    algorithms: ['RS256'], issuer: ['https://accounts.google.com', 'accounts.google.com'], audience: config.id,
  });
  if (identity.nonce !== flow.nonce || identity.email_verified !== true || typeof identity.email !== 'string'
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity.email) || identity.email.length > 160
    || typeof identity.sub !== 'string' || !/^[\x21-\x7e]{1,255}$/.test(identity.sub)
    || !Number.isInteger(identity.exp) || !Number.isInteger(identity.iat)
    || (identity.azp && identity.azp !== config.id)
    || (Array.isArray(identity.aud) && identity.aud.length > 1 && identity.azp !== config.id)) throw new Error('Invalid Google identity claims');
  return identity;
}

async function resolveCustomer(identity, linkId) {
  const email = identity.email.toLowerCase();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[linked]] = await conn.query(`SELECT c.id FROM customer_google_identities g JOIN customers c ON c.id=g.customer_id
      WHERE g.google_sub=? FOR UPDATE`, [identity.sub]);
    if (linked) {
      await conn.commit();
      return linkId && linked.id !== linkId ? { error: 'linked-elsewhere' } : { id: linked.id };
    }

    const [[existing]] = await conn.query('SELECT id FROM customers WHERE email=? FOR UPDATE', [email]);
    if (!linkId && existing) {
      await conn.rollback();
      return { error: 'link-required' };
    }
    if (linkId && linkId !== existing?.id) {
      await conn.rollback();
      return { error: 'email-mismatch' };
    }

    const id = linkId || randomUUID();
    if (!linkId) {
      const name = typeof identity.name === 'string' ? identity.name.trim().slice(0, 120) : '';
      const disabledPassword = await bcrypt.hash(token(), 10);
      await conn.query(`INSERT INTO customers (id, name, email, phone, password_hash, saved_destinations)
        VALUES (?, ?, ?, '', ?, '[]')`, [id, name || email.split('@')[0].slice(0, 120), email, disabledPassword]);
    }
    await conn.query('INSERT INTO customer_google_identities (google_sub, customer_id) VALUES (?, ?)', [identity.sub, id]);
    await conn.commit();
    return { id };
  } catch (error) {
    await conn.rollback();
    if (error.code === 'ER_DUP_ENTRY' || error.code === 'ER_LOCK_DEADLOCK') return { error: 'retry' };
    throw error;
  } finally {
    conn.release();
  }
}

export function registerGoogleLoginRoutes(app) {
  app.get('/api/admin/google-login', requireAdmin, async (_req, res) => res.json(settingsResponse(await settings())));
  app.put('/api/admin/google-login', requireAdmin, async (req, res) => {
    const { clientId, clientSecret, redirectUri } = req.body || {};
    if ([clientId, clientSecret, redirectUri].some((value) => typeof value !== 'string')) {
      return res.status(400).json({ error: 'Enter your Google OAuth credentials.' });
    }
    const id = clientId.trim(), secret = clientSecret.trim(), redirect = redirectUri.trim();
    if (id.length > 255 || !/^[a-zA-Z0-9-]+\.apps\.googleusercontent\.com$/.test(id) || secret.length > 255 || redirect.length > 400 || !validRedirect(redirect)) {
      return res.status(400).json({ error: 'Check the Web application Client ID and exact callback URL.' });
    }
    const row = await settings();
    const key = encryptionKey();
    if (!key) return res.status(503).json({ error: 'Set GOOGLE_CONFIG_KEY or PAYMENT_CONFIG_KEY on the server first.' });
    if (!secret && (!configuration(row) || id !== row.client_id)) return res.status(400).json({ error: 'Enter the matching Google Client Secret.' });
    await pool.query('UPDATE google_login_settings SET client_id=?, secret=?, redirect_uri=? WHERE id=1', [
      id, secret ? seal(secret, key) : row.secret, redirect,
    ]);
    res.json(settingsResponse(await settings()));
  });

  app.get(`${path}/config`, async (_req, res) => res.json({ enabled: Boolean(configuration(await settings())) }));
  app.get(`${path}/start`, (req, res) => start(req, res, null));
  app.post(`${path}/link`, requireRole('customer'), (req, res) => start(req, res, req.auth.id));

  app.get(callbackPath, async (req, res) => {
    const state = cookieValue(req, stateCookie);
    if (!state || req.query.state !== state) return res.redirect(303, '/customer?google=expired');
    const flow = await consume(state, 'state');
    if (!flow) return res.redirect(303, '/customer?google=expired');
    const secure = new URL(flow.redirect).protocol === 'https:';
    res.clearCookie(stateCookie, opts(secure));
    if (req.query.error || typeof req.query.code !== 'string') return res.redirect(303, '/customer?google=cancelled');
    try {
      const config = configuration(await settings());
      if (!config || config.id !== flow.clientId || config.redirect !== flow.redirect) return res.redirect(303, '/customer?google=expired');
      const identity = await googleIdentity(req.query.code, config, flow);
      const customer = await resolveCustomer(identity, flow.customerId);
      if (customer.error) return res.redirect(303, `/customer?google=${customer.error}`);
      if (flow.customerId) return res.redirect(303, '/customer?google=linked');
      const handoff = await challenge('handoff', { id: customer.id }, 60_000);
      res.cookie(handoffCookie, handoff, { ...opts(secure), maxAge: 60_000 });
      return res.redirect(303, '/customer?google=success');
    } catch (error) {
      console.error('Google sign-in failed:', error.code || error.name);
      return res.redirect(303, '/customer?google=failed');
    }
  });

  app.post(`${path}/exchange`, async (req, res) => {
    const handoff = await consume(cookieValue(req, handoffCookie), 'handoff');
    res.clearCookie(handoffCookie, opts(req.secure));
    if (!handoff) return res.status(401).json({ error: 'Google sign-in expired. Start again.' });
    const session = await createSession('customer', handoff.id, extractToken(req));
    res.json({ token: session });
  });

  app.get(`${path}/linked`, requireRole('customer'), async (req, res) => {
    const [[row]] = await pool.query('SELECT google_sub FROM customer_google_identities WHERE customer_id=?', [req.auth.id]);
    res.json({ linked: Boolean(row) });
  });
}
