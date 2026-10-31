"use client";

import React, { useState } from "react";
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  Edit3,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Calculator,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";

export interface ExtractedCourse {
  id: string;
  code: string;
  name: string;
  sks: number;
  grade: string;
  point: number;
  category: "Data" | "Software" | "Network" | "Business" | "Governance";
}

export const GRADE_POINTS: Record<string, number> = {
  A: 4.0,
  AB: 3.5,
  B: 3.0,
  BC: 2.5,
  C: 2.0,
  D: 1.0,
  E: 0.0,
};

interface StepAcademicReadinessProps {
  fileName: string;
  onFileSelect: (fileName: string) => void;
  courses: ExtractedCourse[];
  onCoursesChange: (courses: ExtractedCourse[]) => void;
  onBack: () => void;
  onSubmit: () => void;
  isLoading: boolean;
}

export default function StepAcademicReadiness({
  fileName,
  onFileSelect,
  courses,
  onCoursesChange,
  onBack,
  onSubmit,
  isLoading,
}: StepAcademicReadinessProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // New course modal/form state
  const [showAddRow, setShowAddRow] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [newSks, setNewSks] = useState(3);
  const [newGrade, setNewGrade] = useState("A");
  const [newCategory, setNewCategory] = useState<"Data" | "Software" | "Network" | "Business" | "Governance">("Software");

  const simulateExtraction = (selectedName: string) => {
    setIsExtracting(true);
    setValidationError(null);
    onFileSelect(selectedName);

    // Realistic OCR extraction simulation
    setTimeout(() => {
      setIsExtracting(false);
      // Populate courses from extracted transcript
      onCoursesChange([
        { id: "1", code: "IS101", name: "Sistem Basis Data & SQL", sks: 3, grade: "A", point: 4.0, category: "Data" },
        { id: "2", code: "IS102", name: "Algoritma & Pemrograman Lanjut", sks: 4, grade: "AB", point: 3.5, category: "Software" },
        { id: "3", code: "IS103", name: "Rekayasa Perangkat Lunak (RPL)", sks: 3, grade: "A", point: 4.0, category: "Software" },
        { id: "4", code: "IS104", name: "Jaringan Komputer & Komunikasi Data", sks: 3, grade: "B", point: 3.0, category: "Network" },
        { id: "5", code: "IS105", name: "Analisis & Desain Proses Bisnis", sks: 3, grade: "A", point: 4.0, category: "Business" },
        { id: "6", code: "IS106", name: "Statistika Terapan & Probabilitas", sks: 3, grade: "AB", point: 3.5, category: "Data" },
        { id: "7", code: "IS107", name: "Tata Kelola & Audit Sistem Informasi", sks: 3, grade: "B", point: 3.0, category: "Governance" },
        { id: "8", code: "IS108", name: "Keamanan Sistem & Informasi", sks: 3, grade: "BC", point: 2.5, category: "Network" },
      ]);
    }, 1200);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      simulateExtraction(e.dataTransfer.files[0].name);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      simulateExtraction(e.target.files[0].name);
    }
  };

  const handleResetFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFileSelect("");
    onCoursesChange([]);
  };

  const handleGradeChange = (id: string, newGradeValue: string) => {
    const pt = GRADE_POINTS[newGradeValue] ?? 3.0;
    const updated = courses.map((c) =>
      c.id === id ? { ...c, grade: newGradeValue, point: pt } : c
    );
    onCoursesChange(updated);
  };

  const handleDeleteCourse = (id: string) => {
    onCoursesChange(courses.filter((c) => c.id !== id));
  };

  const handleAddCourse = () => {
    if (!newName.trim()) return;
    const item: ExtractedCourse = {
      id: Date.now().toString(),
      code: newCode.trim() || `MK${courses.length + 1}`,
      name: newName.trim(),
      sks: Number(newSks) || 3,
      grade: newGrade,
      point: GRADE_POINTS[newGrade] ?? 4.0,
      category: newCategory,
    };
    onCoursesChange([...courses, item]);
    setNewName("");
    setNewCode("");
    setShowAddRow(false);
    setValidationError(null);
  };

  const handleSubmit = () => {
    if (courses.length === 0) {
      setValidationError("Silakan unggah dokumen KHS PDF atau tambahkan setidaknya 1 mata kuliah prasyarat sebelum menghitung rekomendasi.");
      return;
    }
    setValidationError(null);
    onSubmit();
  };

  // Summary Metrics
  const totalSks = courses.reduce((acc, c) => acc + c.sks, 0);
  const totalWeightedPoints = courses.reduce((acc, c) => acc + c.point * c.sks, 0);
  const gpaPrerequisite = totalSks > 0 ? (totalWeightedPoints / totalSks).toFixed(2) : "0.00";

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Step Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-6 md:p-8 shadow-sm relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-3 py-1 rounded-full border border-emerald-400/30 mb-3">
            <Calculator className="w-3.5 h-3.5" />
            Metode: Analytical Hierarchy Process (AHP) & Matrix Weighting
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Evaluasi Transkrip & Kesiapan Akademik
          </h2>
          <p className="text-slate-300 text-sm md:text-base mt-2 leading-relaxed">
            Unggah dokumen Kartu Hasil Studi (KHS) atau transkrip nilai Anda dalam format PDF. Sistem akan mengekstraksi nilai prasyarat fundamental, lalu Anda dapat memvalidasi dan menyesuaikan nilai secara langsung pada tabel preview.
          </p>
        </div>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 md:p-8">
        <h3 className="text-lg font-bold text-slate-900 mb-1 flex items-center gap-2">
          <UploadCloud className="w-5 h-5 text-blue-600" />
          Unggah File Dokumen Transkrip KHS
        </h3>
        <p className="text-xs md:text-sm text-slate-500 mb-6">
          Format berkas resmi yang didukung adalah PDF berorientasi teks (Max 10 MB).
        </p>

        <label
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative flex flex-col items-center justify-center w-full min-h-[190px] border-2 border-dashed rounded-2xl cursor-pointer transition-all p-6 text-center ${
            isDragging
              ? "border-blue-600 bg-blue-50/70 scale-[0.99]"
              : fileName
              ? "border-emerald-400 bg-emerald-50/30"
              : "border-slate-300 bg-slate-50/60 hover:bg-slate-50 hover:border-slate-400"
          }`}
        >
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileInput}
            className="hidden"
          />

          {isExtracting ? (
            <div className="flex flex-col items-center gap-3">
              <RefreshCw className="w-10 h-10 text-blue-600 animate-spin" />
              <div className="text-sm font-bold text-slate-800">
                Memproses & Mengekstraksi Dokumen PDF...
              </div>
              <p className="text-xs text-slate-500">
                Membaca tabel mata kuliah, bobot SKS, dan indeks nilai akademik.
              </p>
            </div>
          ) : fileName ? (
            <div className="flex flex-col items-center gap-2 relative">
              <button
                type="button"
                onClick={handleResetFile}
                className="absolute -top-2 -right-4 p-1.5 rounded-full bg-slate-200 hover:bg-rose-100 text-slate-600 hover:text-rose-600 transition-colors"
                title="Hapus file dan reset"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-xs">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <p className="text-sm font-bold text-slate-900">{fileName}</p>
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-100/70 border border-emerald-200 px-3 py-1 rounded-full font-medium">
                <Sparkles className="w-3.5 h-3.5" />
                {courses.length} mata kuliah prasyarat berhasil diekstrak
              </span>
              <p className="text-[11px] text-slate-400 mt-1">
                Klik atau drag file baru untuk mengganti dokumen
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2.5">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">
                  <span className="text-blue-600 hover:underline">
                    Klik untuk memilih berkas KHS
                  </span>{" "}
                  atau seret berkas ke area ini
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Format PDF resmi sistem akademik (i-Gracias / Portal Kampus)
                </p>
              </div>
            </div>
          )}
        </label>
      </div>

      {/* Extracted Course Table Preview */}
      {courses.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 md:p-8 animate-fadeIn">
          {/* Table Header & Metrics */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Edit3 className="w-5 h-5 text-indigo-600" />
                  Pratinjau & Validasi Nilai Mata Kuliah Prasyarat
                </h3>
                <span className="text-[11px] font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full border border-indigo-100">
                  Dapat Diedit
                </span>
              </div>
              <p className="text-xs md:text-sm text-slate-500 mt-1">
                Periksa kesesuaian nilai hasil ekstraksi. Anda dapat mengubah nilai jika ada ketidaksesuaian indeks huruf.
              </p>
            </div>

            {/* Quick Stats Pill */}
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/80 p-2.5 rounded-xl">
              <div className="px-3 border-r border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Total SKS
                </span>
                <span className="text-sm font-extrabold text-slate-800">
                  {totalSks} SKS
                </span>
              </div>
              <div className="px-3">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  IPK Prasyarat
                </span>
                <span className="text-sm font-extrabold text-emerald-600">
                  {gpaPrerequisite} / 4.00
                </span>
              </div>
            </div>
          </div>

          {/* Table Element */}
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50/60">
                  <th className="py-3 px-4 rounded-l-lg">Kode</th>
                  <th className="py-3 px-4">Nama Mata Kuliah Prasyarat</th>
                  <th className="py-3 px-4">Klaster Keilmuan</th>
                  <th className="py-3 px-3 text-center">SKS</th>
                  <th className="py-3 px-4 text-center">Indeks Nilai</th>
                  <th className="py-3 px-3 text-center">Bobot (AHP)</th>
                  <th className="py-3 px-3 text-right rounded-r-lg">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courses.map((course) => (
                  <tr
                    key={course.id}
                    className="hover:bg-slate-50/70 transition-colors group"
                  >
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-600">
                      {course.code}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900">
                      {course.name}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200/60">
                        {course.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-center font-semibold text-slate-700">
                      {course.sks}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <select
                        value={course.grade}
                        onChange={(e) => handleGradeChange(course.id, e.target.value)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg border outline-none cursor-pointer transition-all ${
                          course.grade === "A"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                            : course.grade === "AB"
                            ? "bg-blue-50 text-blue-800 border-blue-300"
                            : course.grade === "B"
                            ? "bg-indigo-50 text-indigo-800 border-indigo-300"
                            : course.grade === "BC"
                            ? "bg-amber-50 text-amber-800 border-amber-300"
                            : "bg-rose-50 text-rose-800 border-rose-300"
                        }`}
                      >
                        <option value="A">A (4.0)</option>
                        <option value="AB">AB (3.5)</option>
                        <option value="B">B (3.0)</option>
                        <option value="BC">BC (2.5)</option>
                        <option value="C">C (2.0)</option>
                        <option value="D">D (1.0)</option>
                        <option value="E">E (0.0)</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono font-bold text-xs text-slate-700">
                      {(course.point * course.sks).toFixed(1)}
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteCourse(course.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Hapus mata kuliah dari evaluasi"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add Course Form */}
          {showAddRow ? (
            <div className="mt-4 p-4 rounded-xl border border-blue-200 bg-blue-50/40 flex flex-wrap items-center gap-3">
              <input
                type="text"
                placeholder="Kode (mis: IS201)"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                className="text-xs p-2 rounded-lg border border-slate-300 bg-white w-28 outline-none"
              />
              <input
                type="text"
                placeholder="Nama Mata Kuliah Baru"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="text-xs p-2 rounded-lg border border-slate-300 bg-white flex-1 min-w-[200px] outline-none"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as any)}
                className="text-xs p-2 rounded-lg border border-slate-300 bg-white outline-none"
              >
                <option value="Data">Data</option>
                <option value="Software">Software</option>
                <option value="Network">Network</option>
                <option value="Business">Business</option>
                <option value="Governance">Governance</option>
              </select>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600 font-medium">SKS:</span>
                <input
                  type="number"
                  min="1"
                  max="6"
                  value={newSks}
                  onChange={(e) => setNewSks(Number(e.target.value))}
                  className="text-xs p-2 rounded-lg border border-slate-300 bg-white w-16 outline-none text-center"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600 font-medium">Nilai:</span>
                <select
                  value={newGrade}
                  onChange={(e) => setNewGrade(e.target.value)}
                  className="text-xs p-2 rounded-lg border border-slate-300 bg-white outline-none font-bold"
                >
                  <option value="A">A</option>
                  <option value="AB">AB</option>
                  <option value="B">B</option>
                  <option value="BC">BC</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </select>
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={handleAddCourse}
                  className="text-xs font-bold bg-blue-600 text-white px-3.5 py-2 rounded-lg hover:bg-blue-700 shadow-xs cursor-pointer"
                >
                  Simpan Matkul
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddRow(false)}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900 px-3 py-2 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowAddRow(true)}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tambah Mata Kuliah Secara Manual
            </button>
          )}
        </div>
      )}

      {/* When no courses yet and not extracting */}
      {courses.length === 0 && !isExtracting && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
          <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700">Tabel Nilai Masih Kosong</p>
          <p className="text-xs text-slate-400 mt-1">
            Unggah file PDF transkrip KHS Anda di atas, atau masukkan mata kuliah prasyarat secara manual.
          </p>
          {!showAddRow && (
            <button
              type="button"
              onClick={() => setShowAddRow(true)}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 border border-blue-200 bg-blue-50 px-3.5 py-2 rounded-lg cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              Input Manual Mata Kuliah
            </button>
          )}
          {showAddRow && (
            <div className="mt-4 p-4 rounded-xl border border-blue-200 bg-blue-50/40 flex flex-wrap items-center gap-3 text-left">
              <input
                type="text"
                placeholder="Kode (mis: IS201)"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                className="text-xs p-2 rounded-lg border border-slate-300 bg-white w-28 outline-none"
              />
              <input
                type="text"
                placeholder="Nama Mata Kuliah Baru"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="text-xs p-2 rounded-lg border border-slate-300 bg-white flex-1 min-w-[200px] outline-none"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as any)}
                className="text-xs p-2 rounded-lg border border-slate-300 bg-white outline-none"
              >
                <option value="Data">Data</option>
                <option value="Software">Software</option>
                <option value="Network">Network</option>
                <option value="Business">Business</option>
                <option value="Governance">Governance</option>
              </select>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600 font-medium">SKS:</span>
                <input
                  type="number"
                  min="1"
                  max="6"
                  value={newSks}
                  onChange={(e) => setNewSks(Number(e.target.value))}
                  className="text-xs p-2 rounded-lg border border-slate-300 bg-white w-16 outline-none text-center"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600 font-medium">Nilai:</span>
                <select
                  value={newGrade}
                  onChange={(e) => setNewGrade(e.target.value)}
                  className="text-xs p-2 rounded-lg border border-slate-300 bg-white outline-none font-bold"
                >
                  <option value="A">A</option>
                  <option value="AB">AB</option>
                  <option value="B">B</option>
                  <option value="BC">BC</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </select>
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={handleAddCourse}
                  className="text-xs font-bold bg-blue-600 text-white px-3.5 py-2 rounded-lg hover:bg-blue-700 shadow-xs cursor-pointer"
                >
                  Simpan Matkul
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddRow(false)}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900 px-3 py-2 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Validation Alert */}
      {validationError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          {validationError}
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
        <button
          type="button"
          onClick={onBack}
          disabled={isLoading}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-slate-700 hover:text-slate-900 font-bold text-sm px-6 py-3.5 rounded-xl border border-slate-300 hover:bg-slate-50 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Kuesioner Minat
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={isLoading}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-8 py-3.5 rounded-xl shadow-sm hover:shadow transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Menghitung Model Hybrid DSS...
            </>
          ) : (
            <>
              Hitung Rekomendasi Karier (Hybrid DSS)
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
