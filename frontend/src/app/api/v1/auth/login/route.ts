import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  authenticateCredentials,
  createAccessToken,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const identifier = String(
      body.identifier ?? body.nim ?? body.nip ?? body.username ?? body.email ?? ""
    ).trim();
    const password = String(body.password ?? "");

    if (!identifier || !password) {
      return NextResponse.json(
        {
          status_code: 400,
          error: "Bad Request",
          message: "NIM/NIP dan kata sandi wajib diisi.",
        },
        { status: 400 }
      );
    }

    const user = authenticateCredentials(identifier, password);
    if (!user) {
      return NextResponse.json(
        {
          status_code: 401,
          error: "Unauthorized",
          message: "NIM/NIP atau kata sandi tidak valid.",
        },
        { status: 401 }
      );
    }

    const { token, expiresIn } = await createAccessToken(user);

    const response = NextResponse.json(
      {
        status: "authenticated",
        access_token: token,
        token_type: "Bearer",
        expires_in: expiresIn,
        user,
      },
      { status: 200 }
    );

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: expiresIn,
    });

    return response;
  } catch {
    return NextResponse.json(
      {
        status_code: 400,
        error: "Bad Request",
        message: "Format JSON permintaan login tidak valid.",
      },
      { status: 400 }
    );
  }
}
