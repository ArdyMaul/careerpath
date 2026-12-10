import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  extractTokenFromHeadersAndCookies,
  verifyAccessToken,
} from "@/lib/auth";

const ADVISEE_RECORDS = [
  {
    nim: "102022300050",
    name: "Ardy Maulana N.N",
    semester: 7,
    gpa_prerequisite: 3.68,
    cbf_score: 0.86,
    ahp_score: 0.92,
    hybrid_score: 0.89,
    top_career: "Data Scientist & AI / BI Engineer",
    laboratory: "EDM",
    recommended_elective: "Deep Learning & Applied AI",
    readiness_status: "Siap Akselerasi",
  },
  {
    nim: "102022300008",
    name: "Winsenlaus Alfero",
    semester: 7,
    gpa_prerequisite: 3.62,
    cbf_score: 0.84,
    ahp_score: 0.88,
    hybrid_score: 0.86,
    top_career: "Full-Stack Software Engineer & Product Designer",
    laboratory: "EISD",
    recommended_elective: "Pengembangan Aplikasi Berbasis Layanan (Microservices)",
    readiness_status: "Siap Akselerasi",
  },
  {
    nim: "102022300345",
    name: "Muhammad Devara",
    semester: 7,
    gpa_prerequisite: 3.55,
    cbf_score: 0.82,
    ahp_score: 0.85,
    hybrid_score: 0.835,
    top_career: "Cloud Infrastructure & Cybersecurity Specialist",
    laboratory: "EIM",
    recommended_elective: "Enterprise Cyber Defense & Ethical Hacking",
    readiness_status: "Siap Akselerasi",
  },
  {
    nim: "102022300112",
    name: "Nadia Putri Maharani",
    semester: 5,
    gpa_prerequisite: 3.48,
    cbf_score: 0.79,
    ahp_score: 0.81,
    hybrid_score: 0.8,
    top_career: "Enterprise Resource Planning (ERP) Consultant",
    laboratory: "ERP",
    recommended_elective: "Sistem Terintegrasi Korporasi (SAP S/4HANA)",
    readiness_status: "Siap Akselerasi",
  },
  {
    nim: "102022300198",
    name: "Rizky Pratama Wijaya",
    semester: 5,
    gpa_prerequisite: 2.96,
    cbf_score: 0.88,
    ahp_score: 0.64,
    hybrid_score: 0.76,
    top_career: "Data Scientist & AI / BI Engineer",
    laboratory: "EDM",
    recommended_elective: "Statistika Terapan & Data Warehouse",
    readiness_status: "Perlu Penguatan Prasyarat",
  },
];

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

  if (payload.role !== "ACADEMIC_ADVISOR" && payload.role !== "ADMIN") {
    return NextResponse.json(
      {
        status_code: 403,
        error: "Forbidden",
        code: "RBAC_ACCESS_DENIED",
        message: `Akses ditolak (RBAC Aktif): Akun dengan peran ${payload.role} tidak memiliki izin mengakses dasbor perwalian dosen.`,
        actor: {
          identifier: payload.identifier,
          name: payload.name,
          role: payload.role,
        },
        required_role: "ACADEMIC_ADVISOR",
      },
      { status: 403 }
    );
  }

  return NextResponse.json(
    {
      status: "ok",
      advisor: {
        nip: payload.identifier,
        name: payload.name,
        department: payload.department,
      },
      summary: {
        total_advisees: ADVISEE_RECORDS.length,
        avg_gpa_prerequisite: 3.46,
        avg_hybrid_score: 0.829,
        ready_count: 4,
        needs_attention_count: 1,
      },
      students: ADVISEE_RECORDS,
    },
    { status: 200 }
  );
}
