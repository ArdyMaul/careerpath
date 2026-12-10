import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  extractTokenFromHeadersAndCookies,
  verifyAccessToken,
} from "@/lib/auth";
import { getAdminCareers } from "@/lib/adminCatalog";

export async function GET(req: NextRequest) {
  const token = extractTokenFromHeadersAndCookies(
    req.headers.get("authorization"),
    req.cookies.get(AUTH_COOKIE_NAME)?.value
  );
  const payload = await verifyAccessToken(token);

  if (!payload) {
    return NextResponse.json(
      {
        status_code: 401,
        error: "Unauthorized",
        message: "Token autentikasi JWT tidak ditemukan atau sudah kedaluwarsa.",
      },
      { status: 401 }
    );
  }

  if (payload.role !== "ADMIN") {
    return NextResponse.json(
      {
        status_code: 403,
        error: "Forbidden",
        code: "RBAC_ACCESS_DENIED",
        message: `Akses ditolak (RBAC Aktif): Akun dengan peran ${payload.role} tidak memiliki izin mengakses modul Admin Pengelola Prodi.`,
        actor: {
          identifier: payload.identifier,
          name: payload.name,
          role: payload.role,
        },
        required_role: "ADMIN",
      },
      { status: 403 }
    );
  }

  const careers = getAdminCareers();
  return NextResponse.json(
    {
      status: "ok",
      managed_by: payload.name,
      total_profiles: careers.length,
      careers,
    },
    { status: 200 }
  );
}
