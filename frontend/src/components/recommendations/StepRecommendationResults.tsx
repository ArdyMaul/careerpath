"use client";

import React, { useState } from "react";
import {
  BrainCircuit,
  GraduationCap,
  TrendingUp,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  RotateCcw,
  Download,
  Share2,
  Award,
  Layers,
  ChevronRight,
  BookOpen,
  Target,
  ShieldCheck,
  AlertTriangle,
  Lightbulb,
} from "lucide-react";
import RadarChart, { SkillMetric } from "./RadarChart";

export interface CareerRecommendation {
  id: string;
  rank: number;
  title: string;
  laboratory: string;
  labFullName: string;
  totalScore: number;       // 0.0 - 1.0
  interestScore: number;    // 0.0 - 1.0
  readinessScore: number;   // 0.0 - 1.0
  targetRoles: string[];
  skillsRadar: SkillMetric[];
  xaiReason: string;
  prerequisiteHighlight: string;
  recommendedElectives: string[];
  certifications: string[];
  growthTrend: string;
}

interface StepRecommendationResultsProps {
  recommendations: CareerRecommendation[];
  studentName?: string;
  gpaPrerequisite: string;
  careerStory: string;
  onRestart: () => void;
}

export default function StepRecommendationResults({
  recommendations,
  studentName = "Mahasiswa S1 Sistem Informasi",
  gpaPrerequisite,
  careerStory,
  onRestart,
}: StepRecommendationResultsProps) {
  const [selectedCareerId, setSelectedCareerId] = useState<string>(
    recommendations[0]?.id || ""
  );

  const activeCareer =
    recommendations.find((r) => r.id === selectedCareerId) || recommendations[0];

  if (!activeCareer) {
    return null;
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Executive Dashboard Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 md:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200/70">
                <Sparkles className="w-3.5 h-3.5" />
                Executive Decision Support System (DSS)
              </span>
              <span className="text-xs text-slate-400 font-medium">
                • Batch Analisis Hybrid AHP + NLP
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              Laporan Rekomendasi Peminatan & Jalur Karier
            </h1>
            <p className="text-slate-500 text-xs md:text-sm mt-1 max-w-2xl">
              Hasil komputasi multi-kriteria memetakan sintesis nilai transkrip akademik Anda dengan preferensi minat masa depan secara objektif dan transparan.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-300 px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
            >
              <Download className="w-4 h-4" />
              Unduh Ringkasan (PDF)
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-2 text-xs font-bold text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
            >
              <RotateCcw className="w-4 h-4" />
              Evaluasi Ulang
            </button>
          </div>
        </div>

        {/* Student Profile Snapshot strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6">
          <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
            <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">
              Profil Kandidat
            </span>
            <span className="text-xs font-bold text-slate-800 truncate block mt-0.5">
              {studentName}
            </span>
          </div>

          <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
            <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">
              IPK Matkul Prasyarat
            </span>
            <span className="text-xs font-bold text-emerald-600 block mt-0.5">
              {gpaPrerequisite} / 4.00 (Kesiapan Tinggi)
            </span>
          </div>

          <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
            <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">
              Model Pembobotan
            </span>
            <span className="text-xs font-bold text-slate-800 block mt-0.5">
              50% Minat (NLP) + 50% AHP
            </span>
          </div>

          <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
            <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">
              Rekomendasi Teratas (#1)
            </span>
            <span className="text-xs font-bold text-blue-600 truncate block mt-0.5">
              {recommendations[0]?.title}
            </span>
          </div>
        </div>
      </div>

      {/* Top-3 Career Path Recommendations Cards Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-600" />
            Top-3 Rekomendasi Peminatan Laboratorium & Karier
          </h2>
          <span className="text-xs text-slate-400">
            Klik kartu untuk memuat visualisasi Radar Chart & Detail XAI
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommendations.slice(0, 3).map((rec) => {
            const isSelected = rec.id === activeCareer.id;
            const matchPercent = Math.round(rec.totalScore * 100);
            const interestPercent = Math.round(rec.interestScore * 100);
            const readinessPercent = Math.round(rec.readinessScore * 100);

            return (
              <div
                key={rec.id}
                onClick={() => setSelectedCareerId(rec.id)}
                className={`relative rounded-2xl p-6 transition-all cursor-pointer flex flex-col justify-between border ${
                  isSelected
                    ? "bg-white border-blue-600 shadow-md ring-2 ring-blue-100"
                    : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm"
                }`}
              >
                {/* Ranking Badge Top Corner */}
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-xs font-black px-2.5 py-1 rounded-lg ${
                        rec.rank === 1
                          ? "bg-amber-100 text-amber-800 border border-amber-300"
                          : rec.rank === 2
                          ? "bg-slate-100 text-slate-700 border border-slate-300"
                          : "bg-orange-100 text-orange-800 border border-orange-300"
                      }`}
                    >
                      RANK #{rec.rank}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      Lab {rec.laboratory}
                    </span>
                  </div>

                  <div className="text-right">
                    <div className="text-2xl font-black text-slate-900 leading-none">
                      {matchPercent}%
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider">
                      Overall Match
                    </span>
                  </div>
                </div>

                {/* Card Title & Lab Info */}
                <div className="mb-5">
                  <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                    {rec.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                    {rec.labFullName}
                  </p>
                </div>

                {/* Dual Score Bars */}
                <div className="space-y-3 pt-3 border-t border-slate-100 mb-5">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600 font-medium flex items-center gap-1">
                        <BrainCircuit className="w-3.5 h-3.5 text-blue-600" />
                        Kesesuaian Minat (NLP)
                      </span>
                      <span className="font-bold text-slate-800">{interestPercent}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600 h-full rounded-full transition-all duration-700"
                        style={{ width: `${interestPercent}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600 font-medium flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5 text-amber-600" />
                        Kesiapan Transkrip (AHP)
                      </span>
                      <span className="font-bold text-slate-800">{readinessPercent}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-amber-500 h-full rounded-full transition-all duration-700"
                        style={{ width: `${readinessPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Target Roles Tags */}
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1.5">
                    Prospek Profesi Utama:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {rec.targetRoles.slice(0, 3).map((role, i) => (
                      <span
                        key={i}
                        className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Active Selection Indicator */}
                {isSelected && (
                  <div className="mt-4 pt-3 border-t border-blue-100 flex items-center justify-between text-xs font-bold text-blue-700">
                    <span>Sedang Ditampilkan di Bawah</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Analysis Section: Radar Chart (Skill Gap) + Explainable AI (XAI) Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Interactive Skill Gap Radar Chart (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-6 md:p-8 shadow-xs flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-600" />
                Pemetaan Skill Gap vs Industri
              </h3>
              <span className="text-[11px] font-bold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-md border border-indigo-100">
                Spider Chart
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Membandingkan estimasi kompetensi Anda (berdasarkan nilai KHS prasyarat) terhadap ambang batas standar industri profesi <strong>{activeCareer.title}</strong>.
            </p>

            {/* Radar Chart SVG */}
            <div className="py-2">
              <RadarChart data={activeCareer.skillsRadar} size={360} />
            </div>
          </div>

          {/* Quick Skill Gap Summary Pill list */}
          <div className="mt-6 pt-5 border-t border-slate-100 space-y-2">
            <span className="text-xs font-bold text-slate-800 block mb-2">
              Analisis Kesiapan Dimensi:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {activeCareer.skillsRadar.map((metric, i) => {
                const diff = metric.userScore - metric.industryBenchmark;
                const isReady = diff >= 0;

                return (
                  <div
                    key={i}
                    className="p-2.5 rounded-lg border border-slate-100 bg-slate-50/70 flex items-center justify-between"
                  >
                    <span className="font-medium text-slate-700 truncate pr-2">
                      {metric.skill}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        isReady
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {isReady ? `+${diff}%` : `${diff}%`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Explainable AI (XAI) Rationalization & Next Step Roadmap (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Explainable AI Narrative Card */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 md:p-8 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Explainable AI (XAI) Rasionalisasi Rekomendasi
                </h3>
                <span className="text-xs text-slate-500">
                  Transparansi Algoritma Hybrid Decision Support System
                </span>
              </div>
            </div>

            {/* Visual Formula Composition Bar */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 mb-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                <span>Dekomposisi Skor Total:</span>
                <span className="text-slate-900 font-extrabold text-sm">
                  {Math.round(activeCareer.totalScore * 100)}%
                </span>
              </div>

              {/* Stacked bar visualization */}
              <div className="w-full h-3 rounded-full bg-slate-200 flex overflow-hidden">
                <div
                  className="bg-blue-600 transition-all duration-700"
                  style={{ width: `${activeCareer.interestScore * 50}%` }}
                  title={`Minat NLP: ${(activeCareer.interestScore * 50).toFixed(1)} poin`}
                />
                <div
                  className="bg-amber-500 transition-all duration-700"
                  style={{ width: `${activeCareer.readinessScore * 50}%` }}
                  title={`Nilai KHS AHP: ${(activeCareer.readinessScore * 50).toFixed(1)} poin`}
                />
              </div>

              <div className="flex justify-between items-center text-[11px] text-slate-500 mt-2">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
                  Kesesuaian Minat (Bobot 50%):{" "}
                  <strong className="text-slate-800">
                    {Math.round(activeCareer.interestScore * 100)}%
                  </strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                  Kesiapan KHS (Bobot 50%):{" "}
                  <strong className="text-slate-800">
                    {Math.round(activeCareer.readinessScore * 100)}%
                  </strong>
                </span>
              </div>
            </div>

            {/* Natural Language Explanation Text */}
            <div className="p-5 rounded-xl bg-blue-50/60 border border-blue-100 text-slate-800 text-sm leading-relaxed mb-4">
              <div className="font-bold text-blue-900 mb-1 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-blue-600" />
                Rasional Penilaian Sistem:
              </div>
              <p className="italic text-slate-700">
                "{activeCareer.xaiReason}"
              </p>
            </div>

            <div className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200/60">
              <strong className="text-slate-900 block mb-1">
                📌 Evaluasi Prasyarat Akademik Terkait:
              </strong>
              {activeCareer.prerequisiteHighlight}
            </div>
          </div>

          {/* Actionable Next Steps: Recommended Elective Courses & Professional Certifications */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 md:p-8 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Roadmap Pengembangan & Akselerasi Karier
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Elective Courses */}
              <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/60">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 mb-2.5">
                  <BookOpen className="w-4 h-4 text-blue-600" />
                  Mata Kuliah Pilihan Disarankan:
                </div>
                <ul className="space-y-1.5">
                  {activeCareer.recommendedElectives.map((course, idx) => (
                    <li
                      key={idx}
                      className="text-xs text-slate-700 flex items-start gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                      <span>{course}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Industry Certifications */}
              <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/60">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 mb-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Sertifikasi Industri Bernilai Tinggi:
                </div>
                <ul className="space-y-1.5">
                  {activeCareer.certifications.map((cert, idx) => (
                    <li
                      key={idx}
                      className="text-xs text-slate-700 flex items-start gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{cert}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Industry Growth Note */}
            <div className="mt-4 p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs text-amber-800 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-amber-600 shrink-0" />
                Tren Pasar Kerja: {activeCareer.growthTrend}
              </span>
              <span className="font-bold text-amber-900">High Demand</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

