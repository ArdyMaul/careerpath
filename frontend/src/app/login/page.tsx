"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  BrainCircuit,
  Lock,
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  KeyRound,
  Eye,
  EyeOff,
} from "lucide-react";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fillDemoAccount = (demoId: string, demoPwd: string) => {
    setIdentifier(demoId);
    setPassword(demoPwd);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!identifier.trim() || !password) {
      setErrorMsg("NIM/NIP dan kata sandi wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.message || "Gagal masuk. Periksa kembali kredensial Anda.");
        setIsSubmitting(false);
        return;
      }

      if (nextPath) {
        window.location.href = nextPath;
        return;
      }

      if (data.user?.role === "ADMIN") {
        router.push("/admin");
      } else if (data.user?.role === "ACADEMIC_ADVISOR") {
        router.push("/advisor");
      } else {
        router.push("/");
      }
      router.refresh();
    } catch {
      setErrorMsg("Tidak dapat terhubung ke layanan autentikasi.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <nav className="bg-white border-b border-slate-200/80 h-16 flex items-center">
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-xs">
              <BrainCircuit className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-slate-900">
                CareerPath <span className="text-blue-600">DSS</span>
              </span>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Portal Autentikasi &amp; Otorisasi Peran (RBAC)
              </p>
            </div>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 px-3.5 py-2.5 rounded-xl transition-colors min-h-11"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Ke Halaman Asesmen
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8">
            <div className="mb-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full mb-3">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                Role-Based Access Control
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Masuk ke Sistem
              </h1>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Masukkan NIM atau NIP akademik Anda. Hak akses halaman dibatasi sesuai peran pengguna.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="identifier"
                  className="block text-xs font-bold text-slate-800 mb-1.5"
                >
                  NIM / NIP / Username
                </label>
                <input
                  id="identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Contoh: 102022300050"
                  className="w-full min-h-11 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-bold text-slate-800 mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full min-h-11 pl-3.5 pr-11 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2"
                >
                  <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-11 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm px-5 py-3 rounded-xl transition-colors cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Memverifikasi Kredensial...
                  </>
                ) : (
                  <>
                    Masuk Sekarang
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <KeyRound className="w-4 h-4 text-indigo-600" aria-hidden="true" />
              Akun Uji Cepat (Klik untuk Mengisi Form)
            </div>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => fillDemoAccount("102022300050", "mahasiswa123")}
                className="min-h-11 text-left p-3 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 transition-colors cursor-pointer flex items-center justify-between gap-2"
              >
                <div>
                  <span className="text-xs font-extrabold text-slate-900 block">Mahasiswa</span>
                  <span className="text-[11px] font-mono text-slate-600">
                    102022300050 / mahasiswa123
                  </span>
                </div>
                <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded shrink-0">
                  STUDENT
                </span>
              </button>

              <button
                type="button"
                onClick={() => fillDemoAccount("198804120001", "dosen123")}
                className="min-h-11 text-left p-3 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 transition-colors cursor-pointer flex items-center justify-between gap-2"
              >
                <div>
                  <span className="text-xs font-extrabold text-slate-900 block">Dosen Pembimbing</span>
                  <span className="text-[11px] font-mono text-slate-600">
                    198804120001 / dosen123
                  </span>
                </div>
                <span className="text-[10px] font-bold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded shrink-0">
                  ADVISOR
                </span>
              </button>

              <button
                type="button"
                onClick={() => fillDemoAccount("admin.prodi", "admin123")}
                className="min-h-11 text-left p-3 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-colors cursor-pointer flex items-center justify-between gap-2"
              >
                <div>
                  <span className="text-xs font-extrabold text-slate-900 block">Admin Prodi</span>
                  <span className="text-[11px] font-mono text-slate-600">
                    admin.prodi / admin123
                  </span>
                </div>
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded shrink-0">
                  ADMIN
                </span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <LoginFormContent />
    </Suspense>
  );
}
