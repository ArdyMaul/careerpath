import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  extractTokenFromHeadersAndCookies,
  verifyAccessToken,
} from "@/lib/auth";
import {
  AHP_CRITERIA_ORDER,
  AhpComputationResult,
  computeSaatyAhp,
  updateAdminCareerWeights,
} from "@/lib/adminCatalog";

async function evaluateViaPythonOrFallback(
  matrix: number[][],
  criteriaOrder: string[]
): Promise<AhpComputationResult> {
  const engineBase = process.env.RECOMMENDATION_ENGINE_URL || "http://127.0.0.1:8000";
  const internalKey =
    process.env.INTERNAL_API_KEY || "capstone_secret_mesh_key_abc123_change_in_production";

  try {
    const res = await fetch(`${engineBase}/api/v1/ahp/calculate-weights`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Internal-API-Key": internalKey,
      },
      body: JSON.stringify({ criteria_order: criteriaOrder, matrix }),
      cache: "no-store",
    });

    if (res.ok) {
      const pyResult = (await res.json()) as AhpComputationResult;
      return {
        ...pyResult,
        message: pyResult.is_consistent
          ? `Matriks konsisten (CR = ${pyResult.consistency_ratio.toFixed(4)} < 0,10). Bobot prioritas berhasil disimpan.`
          : `Penyimpanan ditolak! Matriks AHP tidak konsisten (CR = ${pyResult.consistency_ratio.toFixed(4)} >= 0,10). Harap revisi perbandingan berpasangan agar memenuhi ambang konsistensi Saaty.`,
      };
    }
  } catch {
    // Fallback to deterministic local Saaty solver if Python container is not reachable in standalone dev mode
  }

  return computeSaatyAhp(matrix, criteriaOrder);
}

async function handleAhpWeightUpdate(req: NextRequest) {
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
        message: `Akses ditolak (RBAC Aktif): Peran ${payload.role} tidak berwenang mengubah bobot matriks AHP.`,
        required_role: "ADMIN",
      },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const careerId = String(body.career_id || "a1000000-0000-0000-0000-000000000001");
    const criteriaOrder: string[] = Array.isArray(body.criteria_order)
      ? body.criteria_order
      : [...AHP_CRITERIA_ORDER];
    const matrix: number[][] = body.matrix;

    if (!Array.isArray(matrix)) {
      return NextResponse.json(
        {
          status_code: 422,
          saved: false,
          message: "Parameter matrix (matriks perbandingan berpasangan n x n) wajib disertakan.",
        },
        { status: 422 }
      );
    }

    const result = await evaluateViaPythonOrFallback(matrix, criteriaOrder);

    if (!result.is_consistent) {
      return NextResponse.json(
        {
          status_code: 422,
          error: "Unprocessable Entity",
          code: "AHP_INCONSISTENT_MATRIX",
          saved: false,
          career_id: careerId,
          ...result,
        },
        { status: 422 }
      );
    }

    const updated = updateAdminCareerWeights(
      careerId,
      result.criteria_weights,
      result.consistency_ratio
    );

    return NextResponse.json(
      {
        status_code: 200,
        saved: true,
        career_id: careerId,
        updated_career: updated,
        ...result,
      },
      { status: 200 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Format matriks AHP tidak valid.";
    return NextResponse.json(
      {
        status_code: 422,
        error: "Unprocessable Entity",
        saved: false,
        message,
      },
      { status: 422 }
    );
  }
}

export async function PUT(req: NextRequest) {
  return handleAhpWeightUpdate(req);
}

export async function POST(req: NextRequest) {
  return handleAhpWeightUpdate(req);
}
