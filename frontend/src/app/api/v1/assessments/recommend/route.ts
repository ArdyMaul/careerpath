import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const engineBase = process.env.RECOMMENDATION_ENGINE_URL || "http://127.0.0.1:8000";
    const internalKey =
      process.env.INTERNAL_API_KEY || "capstone_secret_mesh_key_abc123_change_in_production";

    const upstream = await fetch(`${engineBase}/api/v1/recommend/evaluate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Internal-API-Key": internalKey,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json(
      {
        status_code: 502,
        error: "Bad Gateway",
        message: "Layanan mesin rekomendasi Python belum aktif atau tidak terjangkau.",
      },
      { status: 502 }
    );
  }
}
