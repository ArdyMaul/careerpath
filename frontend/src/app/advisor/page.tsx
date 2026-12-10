"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BrainCircuit,
  Users,
  GraduationCap,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  LogOut,
  ArrowLeft,
} from "lucide-react";

interface AdviseeItem {
  nim: string;
  name: string;
  semester: number;
  gpa_prerequisite: number;
  cbf_score: number;
  ahp_score: number;
  hybrid_score: number;
  top_career: string;
  laboratory: string;
  recommended_elective: string;
  readiness_status: string;
}

export default function AdvisorDashboardPage() {
  const router = useRouter();
  const [advisorName, setAdvisorName] = useState("Dosen Wali Akademik S1 SI");
  const [advisorNip, setAdvisorNip] = useState("198804120001");
  const [students, setStudents] = useState<AdviseeItem[]>([]);

  useEffect(() => {
    fetch("/api/v1/advisor/students")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.students) {
          setStudents(data.students);
          if (data.advisor?.name) setAdvisorName(data.advisor.name);
          if (data.advisor?.nip) setAdvisorNip(data.advisor.nip);
        }
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const avgGpa =
    students.length > 0
      ? (
          students.reduce((sum, s) => sum + s.gpa_prerequisite, 0) / students.length
        ).toFixed(2)
      : "3.46";

  const avgHybrid =
    students.length > 0
      ? Math.round(
          (students.reduce((sum, s) => sum + s.hybrid_score, 0) / students.length) * 100
        )
      : 83;

  const needAttentionCount = students.filter(
    (s) => s.readiness_status !== "Siap Akselerasi"
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="bg-white border-b border-slate-200 h-16 flex items-center">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white">
              <BrainCircuit className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-slate-900">
                CareerPath <span className="text-blue-600">DSS</span> &bull; Perwalian Akademik
              </span>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Dasbor Pemantauan Kesiapan Karier Mahasiswa Bimbingan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-bold bg-indigo-50 text-indigo-800 border border-indigo-200 px-3 py-1.5 rounded-lg">
              {advisorName} ({advisorNip})
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3.5 py-2.5 rounded-xl min-h-11 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Simulasi Asesmen
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3.5 py-2.5 rounded-xl min-h-11 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Keluar
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
              <span>Mahasiswa Bimbingan</span>
              <Users className="w-4 h-4 text-blue-600" aria-hidden="true" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900 mt-2">
              {students.length} Mahasiswa
            </p>
            <p className="text-xs text-slate-500 mt-1">Kelas Perwalian Aktif S1 SI</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
              <span>Rata-rata IPK Prasyarat</span>
              <GraduationCap className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            </div>
            <p className="text-2xl font-extrabold text-emerald-700 mt-2">{avgGpa} / 4.00</p>
            <p className="text-xs text-slate-500 mt-1">Klaster Mata Kuliah Inti</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
              <span>Kesesuaian Hybrid</span>
              <TrendingUp className="w-4 h-4 text-indigo-600" aria-hidden="true" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900 mt-2">{avgHybrid}%</p>
            <p className="text-xs text-slate-500 mt-1">Rata-rata Skor CBF + AHP</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
              <span>Perlu Penguatan KRS</span>
              <AlertTriangle className="w-4 h-4 text-amber-500" aria-hidden="true" />
            </div>
            <p className="text-2xl font-extrabold text-amber-700 mt-2">
              {needAttentionCount} Mahasiswa
            </p>
            <p className="text-xs text-slate-500 mt-1">Gap Nilai Prasyarat vs Minat</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
          <div className="pb-5 border-b border-slate-100">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Daftar Kesiapan Karier Mahasiswa Bimbingan
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Ringkasan hasil pemetaan minat (Cosine Similarity) dan kesiapan nilai transkrip (AHP) untuk mendukung rekomendasi pengambilan KRS dan peminatan laboratorium.
            </p>
          </div>

          <div className="overflow-x-auto mt-5">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase bg-slate-50">
                  <th className="py-3 px-4">Mahasiswa</th>
                  <th className="py-3 px-3 text-center">Smt</th>
                  <th className="py-3 px-3 text-center">IPK Prasyarat</th>
                  <th className="py-3 px-3 text-center">Minat (CBF)</th>
                  <th className="py-3 px-3 text-center">Nilai (AHP)</th>
                  <th className="py-3 px-3 text-center">Skor Hybrid</th>
                  <th className="py-3 px-4">Rekomendasi Utama &amp; Matkul Saran</th>
                  <th className="py-3 px-4 text-right">Status Perwalian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => {
                  const isReady = s.readiness_status === "Siap Akselerasi";
                  return (
                    <tr key={s.nim} className="hover:bg-slate-50/70">
                      <td className="py-4 px-4">
                        <div className="font-bold text-slate-900">{s.name}</div>
                        <div className="text-xs font-mono text-slate-500">{s.nim}</div>
                      </td>
                      <td className="py-4 px-3 text-center font-semibold text-slate-700">
                        {s.semester}
                      </td>
                      <td className="py-4 px-3 text-center font-mono font-bold text-slate-800">
                        {s.gpa_prerequisite.toFixed(2)}
                      </td>
                      <td className="py-4 px-3 text-center font-mono text-blue-700 font-bold">
                        {Math.round(s.cbf_score * 100)}%
                      </td>
                      <td className="py-4 px-3 text-center font-mono text-amber-700 font-bold">
                        {Math.round(s.ahp_score * 100)}%
                      </td>
                      <td className="py-4 px-3 text-center">
                        <span className="font-mono font-extrabold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                          {Math.round(s.hybrid_score * 100)}%
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-bold text-slate-900 text-xs sm:text-sm">
                          [{s.laboratory}] {s.top_career}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Saran KRS: {s.recommended_elective}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full border ${
                            isReady
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : "bg-amber-50 text-amber-800 border-amber-200"
                          }`}
                        >
                          {isReady ? (
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          {s.readiness_status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
