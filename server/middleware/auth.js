import jwt from 'jsonwebtoken';

const JWT_KEY = process.env.JWT_KEY || 'aidges';

export function signToken(payload) {
  return jwt.sign(payload, JWT_KEY, { expiresIn: '7d' });
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_KEY);
}

export function extractToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return null;
}

export function requireRole(role) {
  return (req, res, next) => {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Authentication token required.' });
    }
    try {
      const decoded = verifyToken(token);
      if (role && decoded.role !== role) {
        return res.status(403).json({ error: `Forbidden: requires ${role} role.` });
      }
      req.auth = decoded;
      next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired session token.' });
    }
  };
}
