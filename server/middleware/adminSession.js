import { createSession, revokeSession, sessionLifetime, verifyToken } from './auth.js';
import { pool } from '../db.js';
import { env } from '../env.js';

const cookieName = 'visaigo_admin_session';
const lifetime = sessionLifetime.admin;
const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: env.isProd,
  path: '/api',
};
const failures = new Map();
const attemptWindow = 15 * 60 * 1000;

setInterval(() => {
  const now = Date.now();
  for (const [key, value] of failures) {
    if (value.expires <= now) failures.delete(key);
  }
}, 60_000).unref();

function sessionId(req) {
  return req.headers.cookie?.match(/(?:^|;\s*)visaigo_admin_session=([a-f0-9]{64})(?:;|$)/)?.[1];
}

export function adminRequest(req, res, next) {
  res.set('Cache-Control', 'no-store');
  if (req.method !== 'GET' && ['cross-site', 'same-site'].includes(req.get('Sec-Fetch-Site'))) {
    return res.status(403).json({ error: 'Open the admin console directly to continue.' });
  }
  next();
}

export function limitAdminLogin(req, res, next) {
  const now = Date.now();
  let record = failures.get(req.ip);
  if (!record || record.expires <= now) {
    record = { attempts: 0, expires: now + attemptWindow };
    failures.set(req.ip, record);
  }
  if (record.attempts >= 10) {
    res.set('Retry-After', String(Math.ceil((record.expires - now) / 1000)));
    return res.status(429).json({ error: 'Too many sign-in attempts. Try again in 15 minutes.' });
  }
  record.attempts += 1;
  next();
}

export async function startAdminSession(req, res, adminId) {
  const token = await createSession('admin', adminId, sessionId(req));
  failures.delete(req.ip);
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: lifetime });
}

export async function endAdminSession(req, res) {
  await revokeSession('admin', sessionId(req));
  res.clearCookie(cookieName, cookieOptions);
  res.json({ ok: true });
}

export async function requireAdmin(req, res, next) {
  const session = await verifyToken(sessionId(req));
  if (session?.role === 'admin') {
    const [[admin]] = await pool.query('SELECT id, name, email, role FROM admins WHERE id = ?', [session.id]);
    if (admin) {
      req.admin = admin;
      return next();
    }
  }
  res.status(401).json({ error: 'Your admin session has ended. Sign in to continue.' });
}
