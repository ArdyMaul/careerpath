export type UserRole = "STUDENT" | "ACADEMIC_ADVISOR" | "ADMIN";

export interface SessionUser {
  sub: string;
  identifier: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
}

export interface JwtPayload extends SessionUser {
  iat: number;
  exp: number;
}

interface AccountRecord extends SessionUser {
  password: string;
  aliases: string[];
}

export const AUTH_COOKIE_NAME = "careerpath_token";
const JWT_TTL_SECONDS = 60 * 60 * 24;

const DEMO_ACCOUNTS: AccountRecord[] = [
  {
    sub: "u-student-102022300050",
    identifier: "102022300050",
    aliases: ["102022300050", "mahasiswa", "mahasiswa@student.telkomuniversity.ac.id"],
    password: "mahasiswa123",
    name: "Ardy Maulana N.N",
    email: "mahasiswa@student.telkomuniversity.ac.id",
    role: "STUDENT",
    department: "S1 Sistem Informasi",
  },
  {
    sub: "u-advisor-198804120001",
    identifier: "198804120001",
    aliases: ["198804120001", "dosen", "dosen@telkomuniversity.ac.id"],
    password: "dosen123",
    name: "Dosen Wali Akademik S1 SI",
    email: "dosen@telkomuniversity.ac.id",
    role: "ACADEMIC_ADVISOR",
    department: "S1 Sistem Informasi",
  },
  {
    sub: "u-admin-prodi",
    identifier: "admin.prodi",
    aliases: ["admin.prodi", "admin", "198501010001", "admin@telkomuniversity.ac.id"],
    password: "admin123",
    name: "Pengelola Prodi S1 Sistem Informasi",
    email: "admin@telkomuniversity.ac.id",
    role: "ADMIN",
    department: "Program Studi S1 Sistem Informasi",
  },
];

function getJwtSecret(): string {
  return process.env.JWT_SECRET || "careerpath_dss_rbac_jwt_signing_secret_2026";
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function encodeStringBase64Url(str: string): string {
  return toBase64Url(new TextEncoder().encode(str));
}

function decodeBase64UrlToString(b64url: string): string {
  const padded = b64url.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64url.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

async function signHmacSha256(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return toBase64Url(new Uint8Array(sig));
}

export function authenticateCredentials(identifierInput: string, passwordInput: string): SessionUser | null {
  const normalized = identifierInput.trim().toLowerCase();
  const cleanPassword = passwordInput.trim();
  const found = DEMO_ACCOUNTS.find(
    (acc) => acc.aliases.some((a) => a.toLowerCase() === normalized) && acc.password === cleanPassword
  );
  if (!found) return null;
  return {
    sub: found.sub,
    identifier: found.identifier,
    name: found.name,
    email: found.email,
    role: found.role,
    department: found.department,
  };
}

export async function createAccessToken(user: SessionUser): Promise<{ token: string; expiresIn: number }> {
  const now = Math.floor(Date.now() / 1000);
  const payload: JwtPayload = {
    ...user,
    iat: now,
    exp: now + JWT_TTL_SECONDS,
  };
  const headerSegment = encodeStringBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payloadSegment = encodeStringBase64Url(JSON.stringify(payload));
  const unsigned = `${headerSegment}.${payloadSegment}`;
  const signature = await signHmacSha256(unsigned, getJwtSecret());
  return {
    token: `${unsigned}.${signature}`,
    expiresIn: JWT_TTL_SECONDS,
  };
}

export async function verifyAccessToken(token: string | undefined | null): Promise<JwtPayload | null> {
  if (!token) return null;
  const parts = token.trim().split(".");
  if (parts.length !== 3) return null;

  try {
    const [headerSeg, payloadSeg, sigSeg] = parts;
    const expectedSig = await signHmacSha256(`${headerSeg}.${payloadSeg}`, getJwtSecret());
    if (expectedSig !== sigSeg) return null;

    const payload = JSON.parse(decodeBase64UrlToString(payloadSeg)) as JwtPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp || payload.exp < now) return null;
    return payload;
  } catch {
    return null;
  }
}

export function extractTokenFromHeadersAndCookies(
  authHeader: string | null,
  cookieToken: string | undefined
): string | null {
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  return cookieToken || null;
}
