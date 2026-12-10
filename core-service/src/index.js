const express = require('express');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'careerpath_dss_rbac_jwt_signing_secret_2026';
const JWT_TTL_SECONDS = 60 * 60 * 24;

const DEMO_ACCOUNTS = [
  {
    sub: 'u-student-102022300050',
    identifier: '102022300050',
    aliases: ['102022300050', 'mahasiswa', 'mahasiswa@student.telkomuniversity.ac.id'],
    password: 'mahasiswa123',
    name: 'Ardy Maulana N.N',
    email: 'mahasiswa@student.telkomuniversity.ac.id',
    role: 'STUDENT',
    department: 'S1 Sistem Informasi',
  },
  {
    sub: 'u-advisor-198804120001',
    identifier: '198804120001',
    aliases: ['198804120001', 'dosen', 'dosen@telkomuniversity.ac.id'],
    password: 'dosen123',
    name: 'Dosen Wali Akademik S1 SI',
    email: 'dosen@telkomuniversity.ac.id',
    role: 'ACADEMIC_ADVISOR',
    department: 'S1 Sistem Informasi',
  },
  {
    sub: 'u-admin-prodi',
    identifier: 'admin.prodi',
    aliases: ['admin.prodi', 'admin', '198501010001', 'admin@telkomuniversity.ac.id'],
    password: 'admin123',
    name: 'Pengelola Prodi S1 Sistem Informasi',
    email: 'admin@telkomuniversity.ac.id',
    role: 'ADMIN',
    department: 'Program Studi S1 Sistem Informasi',
  },
];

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
    const decoded = JSON.parse(Buffer.from(payload, 'base64').toString('utf8'));
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

app.get('/', (req, res) => {
  res.json({ message: 'Core Service is running', status: 'healthy' });
});

app.post('/api/v1/auth/login', (req, res) => {
  const body = req.body || {};
  const identifier = String(
    body.identifier || body.nim || body.nip || body.username || body.email || ''
  )
    .trim()
    .toLowerCase();
  const password = String(body.password || '').trim();

  if (!identifier || !password) {
    return res.status(400).json({
      status_code: 400,
      error: 'Bad Request',
      message: 'NIM/NIP dan kata sandi wajib diisi.',
    });
  }

  const found = DEMO_ACCOUNTS.find(
    (acc) => acc.aliases.some((a) => a.toLowerCase() === identifier) && acc.password === password
  );

  if (!found) {
    return res.status(401).json({
      status_code: 401,
      error: 'Unauthorized',
      message: 'NIM/NIP atau kata sandi tidak valid.',
    });
  }

  const user = {
    sub: found.sub,
    identifier: found.identifier,
    name: found.name,
    email: found.email,
    role: found.role,
    department: found.department,
  };
  const token = signJwt(user);

  return res.status(200).json({
    status: 'authenticated',
    access_token: token,
    token_type: 'Bearer',
    expires_in: JWT_TTL_SECONDS,
    user,
  });
});

app.get('/api/v1/admin/careers', (req, res) => {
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

  if (payload.role !== 'ADMIN') {
    return res.status(403).json({
      status_code: 403,
      error: 'Forbidden',
      code: 'RBAC_ACCESS_DENIED',
      message: `Akses ditolak (RBAC Aktif): Akun ${payload.identifier} dengan peran ${payload.role} tidak diizinkan mengakses modul Admin Pengelola Prodi.`,
      actor: {
        identifier: payload.identifier,
        name: payload.name,
        role: payload.role,
      },
      required_role: 'ADMIN',
    });
  }

  return res.status(200).json({
    status: 'ok',
    managed_by: payload.name,
    careers: [
      {
        career_id: 'a1000000-0000-0000-0000-000000000001',
        title: 'Data Scientist / AI Engineer',
        minimum_gpa: 3.2,
      },
      {
        career_id: 'a1000000-0000-0000-0000-000000000002',
        title: 'Cloud DevOps & Systems Architect',
        minimum_gpa: 3.0,
      },
      {
        career_id: 'a1000000-0000-0000-0000-000000000003',
        title: 'Full-Stack Software Engineer',
        minimum_gpa: 2.8,
      },
    ],
  });
});

app.listen(PORT, () => {
  console.log(`Core Service listening on port ${PORT}`);
});
