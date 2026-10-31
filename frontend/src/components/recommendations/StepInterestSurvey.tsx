"use client";

import React, { useState } from "react";
import {
  Sparkles,
  ArrowRight,
  HelpCircle,
  CheckCircle2,
  Lightbulb,
  Compass,
} from "lucide-react";

export interface SurveyScores {
  uiux: number;        // 0 = unselected, 1 - 5 = rated
  dataScience: number;
  cloudSecurity: number;
  erpBusiness: number;
  governance: number;
}

interface StepInterestSurveyProps {
  surveyScores: SurveyScores;
  onScoresChange: (scores: SurveyScores) => void;
  careerStory: string;
  onStoryChange: (story: string) => void;
  onNext: () => void;
}

const questions = [
  {
    key: "uiux" as keyof SurveyScores,
    title: "Perancangan Antarmuka & Rekayasa Perangkat Lunak",
    desc: "Seberapa tertarik Anda mendesain pengalaman pengguna (UI/UX) di Figma, membangun aplikasi web/mobile, dan mengembangkan sistem perangkat lunak modern?",
    keywords: ["EISD", "Figma", "React", "Mobile App", "Frontend"],
  },
  {
    key: "dataScience" as keyof SurveyScores,
    title: "Analisis Data, Machine Learning, & Business Intelligence",
    desc: "Seberapa tertarik Anda mengolah dataset besar, membangun visualisasi dashboard analytics, merancang model AI/ML, dan mengoptimasi query database?",
    keywords: ["EDM", "SQL", "Python", "Data Science", "Machine Learning"],
  },
  {
    key: "cloudSecurity" as keyof SurveyScores,
    title: "Infrastruktur Cloud, Jaringan, & Keamanan Siber",
    desc: "Seberapa tertarik Anda melakukan konfigurasi server Linux, arsitektur jaringan virtual, mitigasi celah keamanan (Cybersecurity), dan deployment cloud?",
    keywords: ["EIM", "DevOps", "Cybersecurity", "Cisco", "Cloud"],
  },
  {
    key: "erpBusiness" as keyof SurveyScores,
    title: "Sistem Enterprise, Rantai Pasok, & Solusi ERP (SAP)",
    desc: "Seberapa tertarik Anda menganalisis alur proses bisnis organisasi, mengintegrasikan sistem rantai pasok (Supply Chain), dan mengonfigurasi modul ERP?",
    keywords: ["ERP", "SAP", "Business Process", "Supply Chain", "BPMN"],
  },
  {
    key: "governance" as keyof SurveyScores,
    title: "Tata Kelola TI, Arsitektur Sistem Enterprise, & Audit SI",
    desc: "Seberapa tertarik Anda menyusun roadmap strategic IT, menganalisis risiko kepatuhan (Framework COBIT/ITIL), dan merancang arsitektur enterprise (TOGAF)?",
    keywords: ["SAG", "TOGAF", "COBIT", "IT Audit", "Strategic IT"],
  },
];

const promptPills = [
  "Tertarik menjadi Machine Learning Engineer yang fokus pada computer vision",
  "Ingin berkarier sebagai UI/UX Designer & Frontend Engineer di tech startup",
  "Aspirasi menjadi Cloud Security Architect dan Cybersecurity Incident Responder",
  "Fokus ke SAP/ERP Functional Consultant untuk transformasi bisnis perbankan",
  "Bercita-cita menjadi Data Engineer yang merancang pipeline data berskala besar",
  "Tertarik pada Enterprise Architecture dan IT Risk & Compliance Auditor",
];

export default function StepInterestSurvey({
  surveyScores,
  onScoresChange,
  careerStory,
  onStoryChange,
  onNext,
}: StepInterestSurveyProps) {
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const handleRatingChange = (key: keyof SurveyScores, value: number) => {
    onScoresChange({
      ...surveyScores,
      [key]: value,
    });
    if (errorNotice) setErrorNotice(null);
  };

  const handleAppendPill = (text: string) => {
    if (!careerStory || careerStory.trim() === "") {
      onStoryChange(text);
    } else if (!careerStory.includes(text)) {
      onStoryChange(`${careerStory}. Selain itu, saya juga ${text.toLowerCase()}`);
    }
    if (errorNotice) setErrorNotice(null);
  };

  const handleContinue = () => {
    // Check if any question is unselected (score === 0)
    const unrated = questions.filter((q) => !surveyScores[q.key] || surveyScores[q.key] === 0);
    if (unrated.length > 0) {
      setErrorNotice(`Mohon berikan penilaian skala 1-5 pada ${unrated.length} pertanyaan survei preferensi keahlian yang belum dijawab.`);
      return;
    }

    if (!careerStory || careerStory.trim().length < 15) {
      setErrorNotice("Silakan ceritakan impian karier spesifik Anda pada kotak teks di Bagian 2 (minimal 15 karakter) agar sistem NLP dapat menganalisisnya.");
      return;
    }

    setErrorNotice(null);
    onNext();
  };

  // Count answered questions
  const answeredCount = questions.filter((q) => surveyScores[q.key] > 0).length;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-6 md:p-8 shadow-sm relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full border border-blue-400/30 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Metode: Content-Based Filtering & Text Vectorization
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Kuesioner Minat & Pemetaan Visi Karier
          </h2>
          <p className="text-slate-300 text-sm md:text-base mt-2 leading-relaxed">
            Sistem Decision Support System (DSS) memadukan preferensi domain keahlian Anda dengan analisis semantik aspirasi personal untuk menghitung koefisien keselarasan profesi masa depan.
          </p>
        </div>
        <div className="absolute -right-8 -bottom-8 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Questionnaire List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 md:p-8">
        <div className="flex items-center justify-between pb-6 border-b border-slate-100 mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Compass className="w-5 h-5 text-blue-600" />
              Bagian 1: Skala Preferensi Bidang Keahlian
            </h3>
            <p className="text-xs md:text-sm text-slate-500 mt-1">
              Pilih tingkat ketertarikan Anda dari skala 1 (Sangat Tidak Tertarik) hingga 5 (Sangat Tertarik).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
              {answeredCount} / {questions.length} Terisi
            </span>
          </div>
        </div>

        <div className="space-y-5">
          {questions.map((q, idx) => {
            const currentVal = surveyScores[q.key] || 0;
            const isAnswered = currentVal > 0;

            return (
              <div
                key={q.key}
                className={`p-4 md:p-5 rounded-xl border transition-all ${
                  isAnswered
                    ? "border-slate-200 bg-slate-50/50"
                    : "border-amber-200/80 bg-amber-50/20"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="max-w-xl">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                          isAnswered
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-slate-400 border-slate-300"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <h4 className="text-sm md:text-base font-bold text-slate-900">
                        {q.title}
                      </h4>
                    </div>
                    <p className="text-xs md:text-sm text-slate-600 mt-1 pl-7 leading-relaxed">
                      {q.desc}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2 pl-7">
                      {q.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="text-[10px] font-medium text-slate-500 bg-white border border-slate-200/80 px-2 py-0.5 rounded-md"
                        >
                          #{kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 5-point Likert Scale Radio Buttons (Unselected by default) */}
                  <div className="shrink-0 pt-2 lg:pt-0 pl-7 lg:pl-0">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      {[1, 2, 3, 4, 5].map((val) => {
                        const isSelected = currentVal === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => handleRatingChange(q.key, val)}
                            className={`flex flex-col items-center justify-center w-11 h-12 sm:w-14 sm:h-14 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              isSelected
                                ? "bg-blue-600 text-white shadow-sm ring-2 ring-blue-300 scale-105"
                                : "bg-white text-slate-700 border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40"
                            }`}
                          >
                            <span className="text-sm sm:text-base">{val}</span>
                            <span className="text-[9px] font-normal opacity-80 leading-none mt-0.5">
                              {val === 1
                                ? "Rendah"
                                : val === 3
                                ? "Netral"
                                : val === 5
                                ? "Tinggi"
                                : ""}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: Career Narrative Text Area (Empty by default) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 md:p-8">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              Bagian 2: Ceritakan Impian Karier Spesifik Anda
            </h3>
            <p className="text-xs md:text-sm text-slate-500 mt-1">
              Deskripsikan industri, peran profesi, teknologi idaman, atau kontribusi nyata yang ingin Anda capai setelah lulus (Diproses oleh Natural Language Processing).
            </p>
          </div>
          <span className="text-xs font-medium text-slate-400 shrink-0">
            {careerStory.length} karakter
          </span>
        </div>

        {/* Suggestion Chips */}
        <div className="mb-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-2">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
            Inspirasi Topik Cepat (Klik untuk menyisipkan ke cerita Anda):
          </div>
          <div className="flex flex-wrap gap-2">
            {promptPills.map((pill, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleAppendPill(pill)}
                className="text-xs text-slate-600 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 border border-slate-200 px-3 py-1.5 rounded-lg transition-colors text-left cursor-pointer"
              >
                + {pill}
              </button>
            ))}
          </div>
        </div>

        {/* Text Area (Starts blank) */}
        <textarea
          value={careerStory}
          onChange={(e) => {
            onStoryChange(e.target.value);
            if (errorNotice) setErrorNotice(null);
          }}
          rows={4}
          placeholder="Tuliskan aspirasi karier Anda di sini... (Contoh: Saya bercita-cita menjadi Data Scientist di industri fintech. Saya tertarik mengolah database SQL skala besar dan membangun model analitik prediktif menggunakan Python...)"
          className="w-full p-4 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-3 focus:ring-blue-100 outline-none text-slate-800 text-sm leading-relaxed transition-all placeholder:text-slate-400 bg-slate-50/50 focus:bg-white resize-y"
        />

        {errorNotice && (
          <div className="mt-3 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
            <HelpCircle className="w-4 h-4 shrink-0 text-rose-600" />
            {errorNotice}
          </div>
        )}

        {/* Bottom Action Footer */}
        <div className="pt-6 mt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            Jawaban Anda akan disimpan untuk proses pembobotan hybrid.
          </div>

          <button
            type="button"
            onClick={handleContinue}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-7 py-3.5 rounded-xl shadow-sm hover:shadow transition-all cursor-pointer"
          >
            Lanjut ke Evaluasi Akademik
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
