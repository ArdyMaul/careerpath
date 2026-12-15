const crypto = require('crypto');

const JWT_SECRET =
  process.env.JWT_SECRET || 'careerpath_dss_rbac_jwt_signing_secret_2026';
const JWT_TTL_SECONDS = 60 * 60 * 24;

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function signJwt(user) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({ ...user, iat: now, exp: now + JWT_TTL_SECONDS })
  );
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `${header}.${payload}.${signature}`;
}

function verifyJwt(token) {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts;
  const expected = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  if (expected !== signature) return null;
  try {
    const padded =
      payload.replace(/-/g, '+').replace(/_/g, '/') +
      '==='.slice((payload.length + 3) % 4);
    const decoded = JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const payload = verifyJwt(token);

  if (!payload) {
    return res.status(401).json({
      status_code: 401,
      error: 'Unauthorized',
      message: 'Token autentikasi JWT tidak ditemukan atau tidak valid.',
    });
  }

  req.user = payload;
  return next();
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status_code: 401,
        error: 'Unauthorized',
        message: 'Autentikasi diperlukan.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status_code: 403,
        error: 'Forbidden',
        code: 'RBAC_ACCESS_DENIED',
        message: `Akses ditolak (RBAC Aktif): Akun ${req.user.identifier} dengan peran ${req.user.role} tidak diizinkan mengakses ${req.originalUrl}.`,
        actor: {
          identifier: req.user.identifier,
          name: req.user.name,
          role: req.user.role,
        },
        required_role: allowedRoles.join(' | '),
      });
    }

    return next();
  };
}

module.exports = {
  JWT_TTL_SECONDS,
  signJwt,
  verifyJwt,
  requireAuth,
  requireRole,
};
