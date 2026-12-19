import { createHash, randomBytes } from 'node:crypto';
import { pool } from '../db.js';

const day = 86_400_000;
export const sessionLifetime = { admin: 8 * 60 * 60 * 1000, agent: 7 * day, customer: 7 * day };

function tokenHash(token) {
  return typeof token === 'string' && /^[a-f0-9]{64}$/.test(token)
    ? createHash('sha256').update(token).digest('hex')
    : null;
}

export async function createSession(role, id, previousToken) {
  const token = randomBytes(32).toString('hex');
  const previous = tokenHash(previousToken);
  const values = [tokenHash(token), role, id, Date.now() + sessionLifetime[role]];
  if (previous) {
    // Rotate only the current token for this role, preserving other devices and roles.
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query('DELETE FROM auth_sessions WHERE token_hash = ? AND role = ?', [previous, role]);
      await conn.query('INSERT INTO auth_sessions (token_hash, role, account_id, expires_at_ms) VALUES (?, ?, ?, ?)', values);
      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  } else {
    await pool.query('INSERT INTO auth_sessions (token_hash, role, account_id, expires_at_ms) VALUES (?, ?, ?, ?)', values);
  }
  return token;
}

export async function verifyToken(token) {
  const hash = tokenHash(token);
  if (!hash) return null;
  const [[session]] = await pool.query(
    'SELECT role, account_id AS id FROM auth_sessions WHERE token_hash = ? AND expires_at_ms > ?',
    [hash, Date.now()]
  );
  return session || null;
}

export async function revokeSession(role, token) {
  const hash = tokenHash(token);
  if (hash) await pool.query('DELETE FROM auth_sessions WHERE token_hash = ? AND role = ?', [hash, role]);
}

export function startSessionCleanup() {
  const cleanup = () => pool.query('DELETE FROM auth_sessions WHERE expires_at_ms <= ?', [Date.now()])
    .catch((error) => console.error('Session cleanup failed:', error.code || error.message));
  cleanup();
  setInterval(cleanup, 60 * 60 * 1000).unref();
}

export function extractToken(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : null;
}

const accountQueries = {
  agent: 'SELECT id FROM agents WHERE id = ?',
  customer: 'SELECT id FROM customers WHERE id = ?',
};

export function requireRole(role) {
  return async (req, res, next) => {
    const session = await verifyToken(extractToken(req));
    if (!session) return res.status(401).json({ error: 'Invalid or expired session token.' });
    if (session.role !== role) return res.status(403).json({ error: `Forbidden: requires ${role} role.` });
    const [[account]] = await pool.query(accountQueries[role], [session.id]);
    if (!account) return res.status(401).json({ error: 'Account is unavailable.' });
    req.auth = session;
    next();
  };
}
