import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  JwtPayload,
  extractTokenFromHeadersAndCookies,
  verifyAccessToken,
} from "@/lib/auth";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildForbiddenHtml(user: JwtPayload, pathname: string, requiredRole: string): string {
  const safeName = escapeHtml(user.name);
  const safeId = escapeHtml(user.identifier);
  const safeRole = escapeHtml(user.role);
  const safePath = escapeHtml(pathname);
  const safeRequired = escapeHtml(requiredRole);

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>403 Forbidden — Akses Ditolak | CareerPath DSS</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: #f8fafc;
      color: #0f172a;
      display: flex;
      flex-direction: column;
    }
    .topbar {
      background: #ffffff;
      border-bottom: 1px solid #e2e8f0;
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
    }
    .brand {
      font-weight: 800;
      font-size: 16px;
      letter-spacing: -0.01em;
      color: #0f172a;
    }
    .brand span { color: #2563eb; }
    .role-pill {
      font-size: 12px;
      font-weight: 700;
      color: #334155;
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      padding: 6px 12px;
      border-radius: 8px;
    }
    .wrap {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 32px 16px;
    }
    .card {
      width: 100%;
      max-width: 580px;
      background: #ffffff;
      border: 1px solid #fecdd3;
      border-radius: 16px;
      padding: 32px;
      box-shadow: 0 4px 20px rgba(15, 23, 42, 0.05);
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #fff1f2;
      color: #be123c;
      border: 1px solid #fda4af;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.04em;
      padding: 6px 12px;
      border-radius: 999px;
      text-transform: uppercase;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #e11d48;
    }
    h1 {
      margin: 16px 0 8px;
      font-size: 26px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: #0f172a;
    }
    p.desc {
      margin: 0 0 24px;
      font-size: 14px;
      line-height: 1.6;
      color: #475569;
    }
    .audit-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 24px;
    }
    .row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 8px 0;
      font-size: 13px;
      border-bottom: 1px solid #e2e8f0;
    }
    .row:last-child { border-bottom: none; }
    .label { color: #64748b; font-weight: 600; }
    .val { color: #0f172a; font-weight: 700; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; text-align: right; }
    .val.denied { color: #be123c; }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
    a.btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 10px 18px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 700;
      text-decoration: none;
      transition: background-color 150ms ease, border-color 150ms ease;
    }
    a.btn-primary {
      background: #2563eb;
      color: #ffffff;
    }
    a.btn-primary:hover { background: #1d4ed8; }
    a.btn-secondary {
      background: #ffffff;
      color: #334155;
      border: 1px solid #cbd5e1;
    }
    a.btn-secondary:hover { background: #f1f5f9; }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="brand">CareerPath <span>DSS</span></div>
    <div class="role-pill">${safeName} &bull; ${safeRole}</div>
  </header>
  <main class="wrap">
    <section class="card" role="alert" aria-live="assertive">
      <div class="badge"><span class="dot"></span>HTTP 403 Forbidden &bull; RBAC Aktif</div>
      <h1>Akses Dasbor Admin Ditolak</h1>
      <p class="desc">
        Sistem menolak permintaan akses ke halaman Pengelola Prodi karena akun yang sedang masuk tidak memiliki otorisasi peran <strong>ADMIN</strong> sesuai kebijakan <em>Role-Based Access Control</em> (RBAC).
      </p>
      <div class="audit-box">
        <div class="row">
          <span class="label">Kode Status HTTP</span>
          <span class="val denied">403 Forbidden</span>
        </div>
        <div class="row">
          <span class="label">Pengguna Aktif</span>
          <span class="val">${safeName} (${safeId})</span>
        </div>
        <div class="row">
          <span class="label">Peran Akun Saat Ini</span>
          <span class="val denied">${safeRole}</span>
        </div>
        <div class="row">
          <span class="label">URL Tujuan</span>
          <span class="val">${safePath}</span>
        </div>
        <div class="row">
          <span class="label">Peran yang Diwajibkan</span>
          <span class="val">${safeRequired}</span>
        </div>
      </div>
      <div class="actions">
        <a href="/" class="btn btn-primary">Kembali ke Asesmen Mahasiswa</a>
        <a href="/login?next=/admin" class="btn btn-secondary">Masuk dengan Akun Lain</a>
      </div>
    </section>
  </main>
</body>
</html>`;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isApiRoute = pathname.startsWith("/api/");
  const acceptHeader = req.headers.get("accept") || "";
  const wantsJson =
    isApiRoute ||
    (acceptHeader.includes("application/json") && !acceptHeader.includes("text/html"));

  const token = extractTokenFromHeadersAndCookies(
    req.headers.get("authorization"),
    req.cookies.get(AUTH_COOKIE_NAME)?.value
  );
  const user = await verifyAccessToken(token);

  if (!user) {
    if (wantsJson) {
      return NextResponse.json(
        {
          status_code: 401,
          error: "Unauthorized",
          code: "AUTH_REQUIRED",
          message: "Autentikasi diperlukan. Silakan login terlebih dahulu melalui /api/v1/auth/login.",
        },
        { status: 401 }
      );
    }
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const isAdvisorRoute =
    pathname.startsWith("/advisor") || pathname.startsWith("/api/v1/advisor");
  const requiredRole = isAdvisorRoute ? "ACADEMIC_ADVISOR" : "ADMIN";
  const isAuthorized = isAdvisorRoute
    ? user.role === "ACADEMIC_ADVISOR" || user.role === "ADMIN"
    : user.role === "ADMIN";

  if (!isAuthorized) {
    if (wantsJson) {
      return NextResponse.json(
        {
          status_code: 403,
          error: "Forbidden",
          code: "RBAC_ACCESS_DENIED",
          message: `Akses ditolak (RBAC Aktif): Akun ${user.identifier} dengan peran ${user.role} tidak diizinkan mengakses ${pathname}.`,
          actor: {
            identifier: user.identifier,
            name: user.name,
            role: user.role,
          },
          required_role: requiredRole,
          resource: pathname,
        },
        { status: 403 }
      );
    }

    return new NextResponse(buildForbiddenHtml(user, pathname, requiredRole), {
      status: 403,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/v1/admin/:path*", "/advisor/:path*", "/api/v1/advisor/:path*"],
};
