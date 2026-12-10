"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BrainCircuit,
  ShieldCheck,
  LogOut,
  Database,
  CheckCircle2,
  ArrowLeft,
  Calculator,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

interface CareerItem {
  career_id: string;
  title: string;
  laboratory: string;
  minimum_gpa: number;
  consistency_ratio: number;
  criteria_weights: Record<string, number>;
}

interface AhpEvaluationFeedback {
  saved: boolean;
  is_consistent: boolean;
  lambda_max?: number;
  consistency_index?: number;
  random_index?: number;
  consistency_ratio?: number;
  criteria_weights?: Record<string, number>;
  message: string;
}

const CRITERIA_LABELS = [
  "CORE_COMPUTING",
  "MATH_STATS",
  "DOMAIN_SPECIALTY",
  "CUMULATIVE_GPA",
];

const CONSISTENT_PRESET: number[][] = [
  [1.0, 0.5, 0.3333, 2.0],
  [2.0, 1.0, 0.5, 3.0],
  [3.0, 2.0, 1.0, 4.0],
  [0.5, 0.3333, 0.25, 1.0],
];

const INCONSISTENT_PRESET: number[][] = [
  [1.0, 5.0, 0.2, 3.0],
  [0.2, 1.0, 5.0, 3.0],
  [5.0, 0.2, 1.0, 3.0],
  [0.3333, 0.3333, 0.3333, 1.0],
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [adminName, setAdminName] = useState<string>("Pengelola Prodi S1 Sistem Informasi");
  const [careers, setCareers] = useState<CareerItem[]>([]);
  const [selectedCareerId, setSelectedCareerId] = useState<string>(
    "a1000000-0000-0000-0000-000000000001"
  );
  const [matrix, setMatrix] = useState<string[][]>(
    CONSISTENT_PRESET.map((row) => row.map((v) => String(v)))
  );
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<AhpEvaluationFeedback | null>(null);

  const loadCareers = () => {
    fetch("/api/v1/admin/careers")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.careers) {
          setCareers(data.careers);
          if (data.managed_by) setAdminName(data.managed_by);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadCareers();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const handleCellChange = (rIdx: number, cIdx: number, value: string) => {
    setMatrix((prev) =>
      prev.map((row, i) => (i === rIdx ? row.map((cell, j) => (j === cIdx ? value : cell)) : row))
    );
    if (feedback) setFeedback(null);
  };

  const applyPreset = (preset: number[][]) => {
    setMatrix(preset.map((row) => row.map((v) => String(v))));
    setFeedback(null);
  };

  const handleValidateAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    try {
      const numericMatrix = matrix.map((row) => row.map((v) => Number(v)));
      const res = await fetch("/api/v1/admin/ahp-weights", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          career_id: selectedCareerId,
          criteria_order: CRITERIA_LABELS,
          matrix: numericMatrix,
        }),
      });

      const data = await res.json();
      setFeedback({
        saved: Boolean(data.saved),
        is_consistent: Boolean(data.is_consistent),
        lambda_max: data.lambda_max,
        consistency_index: data.consistency_index,
        random_index: data.random_index,
        consistency_ratio: data.consistency_ratio,
        criteria_weights: data.criteria_weights,
        message: data.message || "Evaluasi matriks selesai.",
      });

      if (res.ok && data.saved) {
        loadCareers();
      }
    } catch {
      setFeedback({
        saved: false,
        is_consistent: false,
        message: "Gagal menghubungi layanan validasi matriks AHP.",
      });
    } finally {
      setIsSaving(false);
    }
  };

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
                CareerPath <span className="text-blue-600">DSS</span> &bull; Admin Prodi
              </span>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Manajemen Kamus Profil Karier TI &amp; Matriks Bobot AHP
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-lg">
              <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              {adminName} (ADMIN)
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3.5 py-2.5 rounded-xl min-h-11 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Asesmen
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
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-2">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Otorisasi RBAC Valid &bull; Peran ADMIN Terverifikasi
              </span>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Dasbor Pengelola Program Studi
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Daftar profil karier referensi beserta bobot prioritas kriteria Analytic Hierarchy Process (AHP) yang telah lulus uji konsistensi Saaty (CR &lt; 0,10).
              </p>
            </div>
          </div>

          <div className="overflow-x-auto mt-6">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase bg-slate-50">
                  <th className="py-3 px-4">Profil Karier TI</th>
                  <th className="py-3 px-3">Lab</th>
                  <th className="py-3 px-3 text-center">Min. IPK</th>
                  <th className="py-3 px-4">Bobot Prioritas AHP</th>
                  <th className="py-3 px-3 text-center">Rasio Konsistensi (CR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {careers.map((item) => (
                  <tr key={item.career_id} className="hover:bg-slate-50/70">
                    <td className="py-4 px-4 font-bold text-slate-900 flex items-center gap-2">
                      <Database className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                      {item.title}
                    </td>
                    <td className="py-4 px-3 font-semibold text-slate-700">{item.laboratory}</td>
                    <td className="py-4 px-3 text-center font-mono font-bold text-slate-800">
                      {item.minimum_gpa.toFixed(2)}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {Object.entries(item.criteria_weights).map(([k, v]) => (
                          <span
                            key={k}
                            className="text-[11px] font-mono bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded"
                          >
                            {k}: {v}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-4 px-3 text-center">
                      <span className="text-xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg">
                        {item.consistency_ratio.toFixed(4)} (Konsisten)
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <Calculator className="w-5 h-5 text-blue-600" aria-hidden="true" />
                Kalibrasi &amp; Validasi Matriks Perbandingan Berpasangan AHP
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Masukkan matriks perbandingan skala Saaty (1–9). Sistem secara otomatis menolak penyimpanan apabila Consistency Ratio melebihi batas toleransi (CR &ge; 0,10).
              </p>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => applyPreset(CONSISTENT_PRESET)}
                className="min-h-11 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
              >
                Contoh Matriks Konsisten
              </button>
              <button
                type="button"
                onClick={() => applyPreset(INCONSISTENT_PRESET)}
                className="min-h-11 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
              >
                Contoh Matriks Tidak Konsisten
              </button>
            </div>
          </div>

          <form onSubmit={handleValidateAndSave} className="mt-6 space-y-5">
            <div className="max-w-md">
              <label
                htmlFor="targetCareer"
                className="block text-xs font-bold text-slate-800 mb-1.5"
              >
                Target Profil Karier TI
              </label>
              <select
                id="targetCareer"
                value={selectedCareerId}
                onChange={(e) => setSelectedCareerId(e.target.value)}
                className="w-full min-h-11 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none"
              >
                {careers.map((c) => (
                  <option key={c.career_id} value={c.career_id}>
                    {c.title} (Lab {c.laboratory})
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600">
                    <th className="py-3 px-3 text-left">Kriteria Baris \ Kolom</th>
                    {CRITERIA_LABELS.map((col) => (
                      <th key={col} className="py-3 px-3 text-center font-mono">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {CRITERIA_LABELS.map((rowLabel, rIdx) => (
                    <tr key={rowLabel}>
                      <td className="py-3 px-3 font-mono text-xs font-bold text-slate-800 bg-slate-50/60">
                        {rowLabel}
                      </td>
                      {CRITERIA_LABELS.map((colLabel, cIdx) => {
                        const isDiagonal = rIdx === cIdx;
                        return (
                          <td key={colLabel} className="py-2.5 px-2 text-center">
                            <input
                              type="number"
                              step="0.0001"
                              min="0.01"
                              max="9"
                              aria-label={`Perbandingan ${rowLabel} terhadap ${colLabel}`}
                              value={matrix[rIdx][cIdx]}
                              disabled={isDiagonal}
                              onChange={(e) => handleCellChange(rIdx, cIdx, e.target.value)}
                              className={`w-24 min-h-11 text-center font-mono text-xs font-bold rounded-lg border px-2 py-2 outline-none ${
                                isDiagonal
                                  ? "bg-slate-100 text-slate-500 border-slate-200 cursor-not-allowed"
                                  : "bg-white text-slate-900 border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
                              }`}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {feedback && (
              <div
                role="alert"
                aria-live="polite"
                className={`p-5 rounded-2xl border ${
                  feedback.is_consistent
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-rose-50 border-rose-200 text-rose-900"
                }`}
              >
                <div className="flex items-start gap-3">
                  {feedback.is_consistent ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div className="space-y-2 flex-1">
                    <div className="font-extrabold text-sm">
                      {feedback.is_consistent
                        ? "Validasi Konsistensi Lulus — Bobot AHP Tersimpan"
                        : "Peringatan Ketidakkonsistenan Matriks AHP — Penyimpanan Ditolak"}
                    </div>
                    <p className="text-xs leading-relaxed">{feedback.message}</p>
                    {typeof feedback.consistency_ratio === "number" && (
                      <div className="flex flex-wrap gap-2 pt-1 text-xs font-mono">
                        <span className="bg-white/80 border border-current/20 px-2.5 py-1 rounded-lg font-bold">
                          lambda_max = {feedback.lambda_max?.toFixed(4)}
                        </span>
                        <span className="bg-white/80 border border-current/20 px-2.5 py-1 rounded-lg font-bold">
                          CI = {feedback.consistency_index?.toFixed(4)}
                        </span>
                        <span className="bg-white/80 border border-current/20 px-2.5 py-1 rounded-lg font-bold">
                          RI = {feedback.random_index?.toFixed(2)}
                        </span>
                        <span className="bg-white/80 border border-current/20 px-2.5 py-1 rounded-lg font-extrabold">
                          CR = {feedback.consistency_ratio.toFixed(4)}{" "}
                          {feedback.is_consistent ? "(< 0,10)" : "(>= 0,10 • Tidak Konsisten)"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="min-h-11 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors cursor-pointer"
              >
                {isSaving ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Memvalidasi Konsistensi Matriks...
                  </>
                ) : (
                  "Validasi & Simpan Bobot AHP"
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
