import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  extractTokenFromHeadersAndCookies,
  verifyAccessToken,
} from "@/lib/auth";

export async function GET(req: NextRequest) {
  const token = extractTokenFromHeadersAndCookies(
    req.headers.get("authorization"),
    req.cookies.get(AUTH_COOKIE_NAME)?.value
  );
  const payload = await verifyAccessToken(token);

  if (!payload) {
    return NextResponse.json(
      { authenticated: false, user: null },
      { status: 401 }
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      user: {
        identifier: payload.identifier,
        name: payload.name,
        email: payload.email,
        role: payload.role,
        department: payload.department,
      },
    },
    { status: 200 }
  );
}
