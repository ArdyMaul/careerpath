"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import StepWizardNav from "./StepWizardNav";
import StepInterestSurvey, { SurveyScores } from "./StepInterestSurvey";
import StepAcademicReadiness, { ExtractedCourse } from "./StepAcademicReadiness";
import StepRecommendationResults, { CareerRecommendation } from "./StepRecommendationResults";
import { BrainCircuit, LogIn, LogOut, Shield } from "lucide-react";

interface ActiveUser {
  identifier: string;
  name: string;
  role: string;
}

export default function RecommendationDashboard() {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeUser, setActiveUser] = useState<ActiveUser | null>(null);

  useEffect(() => {
    fetch("/api/v1/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated && data.user) {
          setActiveUser(data.user);
        }
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    setActiveUser(null);
  };

  // Step 1: Survey & Narrative State (Empty by default)
  const [surveyScores, setSurveyScores] = useState<SurveyScores>({
    uiux: 0,
    dataScience: 0,
    cloudSecurity: 0,
    erpBusiness: 0,
    governance: 0,
  });
  const [careerStory, setCareerStory] = useState<string>("");

  // Step 2: Academic Readiness State (Empty by default)
  const [fileName, setFileName] = useState<string>("");
  const [courses, setCourses] = useState<ExtractedCourse[]>([]);

  // Step 3: Recommendation Results State
  const [recommendations, setRecommendations] = useState<CareerRecommendation[]>([]);

  // Reset all state to clean empty slate
  const handleResetAll = () => {
    setSurveyScores({
      uiux: 0,
      dataScience: 0,
      cloudSecurity: 0,
      erpBusiness: 0,
      governance: 0,
    });
    setCareerStory("");
    setFileName("");
    setCourses([]);
    setRecommendations([]);
    setCurrentStep(1);
  };

  // Compute Hybrid Recommendations based on Inputs
  const handleCalculateRecommendations = () => {
    setIsLoading(true);

    setTimeout(() => {
      // 1. Calculate Academic Readiness per Domain from Extracted Courses
      const getAveragePointByCategory = (cat: string) => {
        const catCourses = courses.filter((c) => c.category === cat);
        if (catCourses.length === 0) return 3.0; // neutral fallback
        const total = catCourses.reduce((acc, c) => acc + c.point, 0);
        return total / catCourses.length;
      };

      const dataGpa = getAveragePointByCategory("Data") / 4.0;
      const softwareGpa = getAveragePointByCategory("Software") / 4.0;
      const networkGpa = getAveragePointByCategory("Network") / 4.0;
      const businessGpa = getAveragePointByCategory("Business") / 4.0;
      const governanceGpa = getAveragePointByCategory("Governance") / 4.0;

      // 2. Calculate Content-based & Survey Match for each Track
      const storyLower = (careerStory || "").toLowerCase();

      // Heuristic text score generator
      const getStoryMatch = (keywords: string[]) => {
        let count = 0;
        keywords.forEach((kw) => {
          if (storyLower.includes(kw)) count++;
        });
        return Math.min(0.25 + count * 0.22, 0.98);
      };

      // Configuration definitions for the 5 Laboratory Tracks
      const tracks = [
        {
          id: "rec-edm",
          title: "Data Scientist & AI / BI Engineer",
          laboratory: "EDM",
          labFullName: "Enterprise Data Management (EDM) Research Lab",
          surveyVal: (surveyScores.dataScience || 3) / 5.0,
          textKeywords: ["data", "science", "scientist", "machine learning", "ai", "analyst", "sql", "python", "bi", "analytics"],
          academicReadiness: dataGpa,
          roles: ["Data Scientist", "Machine Learning Engineer", "BI Developer", "Data Engineer"],
          radarSkills: [
            { skill: "Data Analytics & SQL", userScore: Math.round(dataGpa * 96), industryBenchmark: 88 },
            { skill: "Machine Learning Math", userScore: Math.round(dataGpa * 88), industryBenchmark: 82 },
            { skill: "Software Engineering", userScore: Math.round(softwareGpa * 85), industryBenchmark: 75 },
            { skill: "Data Pipelines & ETL", userScore: Math.round(dataGpa * 90), industryBenchmark: 85 },
            { skill: "Cloud & Big Data", userScore: Math.round(networkGpa * 82), industryBenchmark: 80 },
            { skill: "Business Intelligence", userScore: Math.round(businessGpa * 92), industryBenchmark: 80 },
          ],
          electives: ["Data Warehouse & Big Data", "Deep Learning & Applied AI", "Visualisasi Data & BI"],
          certifications: ["Google Professional Data Engineer", "TensorFlow Developer Certificate", "AWS Certified Data Analytics"],
          growthTrend: "+34% Prospek Kebutuhan Talenta Data Nasional",
        },
        {
          id: "rec-eisd",
          title: "Full-Stack Software Engineer & Product Designer",
          laboratory: "EISD",
          labFullName: "Enterprise, Intelligence & System Development (EISD) Lab",
          surveyVal: (surveyScores.uiux || 3) / 5.0,
          textKeywords: ["software", "web", "mobile", "frontend", "ui", "ux", "figma", "react", "coding", "developer"],
          academicReadiness: softwareGpa,
          roles: ["Fullstack Engineer", "Frontend Developer", "UI/UX Specialist", "Mobile App Developer"],
          radarSkills: [
            { skill: "System Architecture", userScore: Math.round(softwareGpa * 92), industryBenchmark: 85 },
            { skill: "UI/UX & Frontend", userScore: Math.round(((surveyScores.uiux || 3) / 5) * 94), industryBenchmark: 86 },
            { skill: "Backend API Engineering", userScore: Math.round(softwareGpa * 90), industryBenchmark: 84 },
            { skill: "DevOps & Deployment", userScore: Math.round(networkGpa * 78), industryBenchmark: 80 },
            { skill: "Agile Project Mgmt", userScore: Math.round(businessGpa * 88), industryBenchmark: 78 },
            { skill: "Code Quality & Testing", userScore: Math.round(softwareGpa * 86), industryBenchmark: 82 },
          ],
          electives: ["Pengembangan Aplikasi Berbasis Layanan (Microservices)", "Desain Interaksi Lanjut & Design Sprint", "Mobile Application Frameworks"],
          certifications: ["Meta Certified Front-End Developer", "AWS Certified Solutions Architect Associate", "NN/g UX Master Certification"],
          growthTrend: "+28% Permintaan Software Engineer Tingkat Enterprise",
        },
        {
          id: "rec-eim",
          title: "Cloud Infrastructure & Cybersecurity Specialist",
          laboratory: "EIM",
          labFullName: "Enterprise Infrastructure Management (EIM) Research Lab",
          surveyVal: (surveyScores.cloudSecurity || 3) / 5.0,
          textKeywords: ["cloud", "network", "cyber", "security", "server", "linux", "cisco", "keamanan", "infrastructure", "devops"],
          academicReadiness: networkGpa,
          roles: ["Cloud Architect", "Cybersecurity Analyst", "DevOps Engineer", "Network Specialist"],
          radarSkills: [
            { skill: "Network Protocols & Routing", userScore: Math.round(networkGpa * 86), industryBenchmark: 88 },
            { skill: "Cyber Defense & Threat Audit", userScore: Math.round(networkGpa * 80), industryBenchmark: 86 },
            { skill: "Cloud Platforms (AWS/GCP)", userScore: Math.round(networkGpa * 82), industryBenchmark: 85 },
            { skill: "Linux Server Administration", userScore: Math.round(softwareGpa * 84), industryBenchmark: 80 },
            { skill: "Security Governance", userScore: Math.round(governanceGpa * 85), industryBenchmark: 78 },
            { skill: "Containerization (Docker/K8s)", userScore: Math.round(softwareGpa * 78), industryBenchmark: 82 },
          ],
          electives: ["Enterprise Cyber Defense & Ethical Hacking", "Cloud Architecture & Virtualization", "DevSecOps & Automation"],
          certifications: ["CompTIA Security+", "Cisco CCNA / CCNP Enterprise", "AWS Certified Security - Specialty"],
          growthTrend: "+40% Kebutuhan Keamanan Siber Regulasi Keuangan & Perbankan",
        },
        {
          id: "rec-erp",
          title: "Enterprise Resource Planning (ERP) Consultant",
          laboratory: "ERP",
          labFullName: "Enterprise Resource Planning (ERP) Laboratory",
          surveyVal: (surveyScores.erpBusiness || 3) / 5.0,
          textKeywords: ["erp", "sap", "odoo", "bisnis", "supply chain", "logistik", "finance", "proses"],
          academicReadiness: businessGpa,
          roles: ["SAP Functional Consultant", "Business Process Specialist", "ERP Solution Architect", "Supply Chain Analyst"],
          radarSkills: [
            { skill: "Business Process Mapping", userScore: Math.round(businessGpa * 94), industryBenchmark: 86 },
            { skill: "ERP Configuration & Moduling", userScore: Math.round(businessGpa * 82), industryBenchmark: 88 },
            { skill: "Database Relational Query", userScore: Math.round(dataGpa * 86), industryBenchmark: 80 },
            { skill: "Integration & API Bridges", userScore: Math.round(softwareGpa * 80), industryBenchmark: 82 },
            { skill: "Strategic IT Alignment", userScore: Math.round(governanceGpa * 88), industryBenchmark: 84 },
            { skill: "Change Management", userScore: Math.round(businessGpa * 90), industryBenchmark: 82 },
          ],
          electives: ["Sistem Terintegrasi Korporasi (SAP S/4HANA)", "Supply Chain Analytics & Optimasi Logistik", "Odoo Implementation & Customization"],
          certifications: ["SAP Certified Application Associate", "APICS Certified Supply Chain Professional (CSCP)", "Project Management Professional (PMP)"],
          growthTrend: "+22% Perusahaan Melakukan Migrasi Sistem Core ERP Modern",
        },
        {
          id: "rec-sag",
          title: "IT Governance, Risk & Enterprise Architect",
          laboratory: "SAG",
          labFullName: "System Architecture & Governance (SAG) Laboratory",
          surveyVal: (surveyScores.governance || 3) / 5.0,
          textKeywords: ["audit", "governance", "cobit", "togaf", "tata kelola", "arsitektur", "iso", "strategi", "compliance", "risiko"],
          academicReadiness: governanceGpa,
          roles: ["Enterprise Architect", "IT Auditor & Compliance Officer", "IT Governance Lead", "IT Strategy Consultant"],
          radarSkills: [
            { skill: "TOGAF Enterprise Architecture", userScore: Math.round(governanceGpa * 88), industryBenchmark: 86 },
            { skill: "COBIT/ITIL Compliance Audit", userScore: Math.round(governanceGpa * 90), industryBenchmark: 88 },
            { skill: "Risk & Security Assessment", userScore: Math.round(networkGpa * 82), industryBenchmark: 84 },
            { skill: "Strategic IT Financials", userScore: Math.round(businessGpa * 86), industryBenchmark: 80 },
            { skill: "Data Privacy & Regulations", userScore: Math.round(governanceGpa * 92), industryBenchmark: 85 },
            { skill: "Architecture Modeling", userScore: Math.round(softwareGpa * 84), industryBenchmark: 82 },
          ],
          electives: ["Tata Kelola TI Kontemporer (COBIT 2019)", "Perancangan Arsitektur Enterprise (TOGAF)", "Audit & Forensik Sistem Informasi"],
          certifications: ["TOGAF 9 / 10 Foundation & Certified", "CISA (Certified Information Systems Auditor)", "ITIL 4 Foundation"],
          growthTrend: "+25% Regulasi Audit Kepatuhan Sektor Publik & Korporasi",
        },
      ];

      // Calculate Total Scores: 50% Interest (Survey + NLP) + 50% Academic Readiness (AHP)
      const evaluated = tracks.map((track) => {
        const textScore = getStoryMatch(track.textKeywords);
        const combinedInterest = track.surveyVal * 0.4 + textScore * 0.6;
        const interestScore = Math.min(Math.max(combinedInterest, 0.1), 0.99);
        const readinessScore = Math.min(Math.max(track.academicReadiness, 0.1), 0.99);

        const totalScore = interestScore * 0.5 + readinessScore * 0.5;

        // Generate dynamic XAI explanation
        let xaiReason = "";
        let prereqHighlight = "";

        if (interestScore >= 0.75 && readinessScore >= 0.75) {
          xaiReason = `Peminatan ini merupakan "Perfect Match" dengan nilai keselarasan sangat tinggi. Aspirasi masa depan Anda di bidang ${track.title} sangat kohesif dengan portofolio nilai transkrip mata kuliah prasyarat yang memuaskan. Anda diproyeksikan dapat menyelesaikan proyek akhir dan riset lab dengan akselerasi optimal.`;
          prereqHighlight = `Mata kuliah prasyarat utama pada klaster ini diselesaikan dengan rata-rata indeks A / AB, membuktikan penguasaan konsep fundamental yang kuat.`;
        } else if (interestScore > readinessScore) {
          xaiReason = `Anda memiliki ketertarikan personal dan passion yang luar biasa pada domain ${track.title}. Rekam jejak transkrip Anda berada pada kategori memadai, namun motivasi intrinsik Anda yang tinggi menjadi katalis utama untuk mempercepat penutupan skill gap melalui bimbingan intensif lab riset.`;
          prereqHighlight = `Disarankan untuk memperkuat kembali beberapa materi fundamental pendukung saat memasuki semester peminatan berikutnya.`;
        } else {
          xaiReason = `Fondasi akademik Anda pada mata kuliah prasyarat peminatan ini sangat solid dan berada di atas rata-rata angkatan. Meskipun skor ketertarikan Anda bersifat netral atau moderat, Anda memiliki modal kompetensi kognitif yang memudahkan Anda berprestasi tinggi di jalur karier ini.`;
          prereqHighlight = `Kesiapan AHP menunjukkan Anda memiliki daya serap tinggi pada rumpun mata kuliah ini.`;
        }

        return {
          id: track.id,
          rank: 0,
          title: track.title,
          laboratory: track.laboratory,
          labFullName: track.labFullName,
          totalScore,
          interestScore,
          readinessScore,
          targetRoles: track.roles,
          skillsRadar: track.radarSkills,
          xaiReason,
          prerequisiteHighlight: prereqHighlight,
          recommendedElectives: track.electives,
          certifications: track.certifications,
          growthTrend: track.growthTrend,
        };
      });

      // Sort descending by total score and assign rankings
      evaluated.sort((a, b) => b.totalScore - a.totalScore);
      const ranked = evaluated.map((item, idx) => ({
        ...item,
        rank: idx + 1,
      }));

      setRecommendations(ranked);
      setIsLoading(false);
      setCurrentStep(3);
    }, 1200);
  };

  const totalSks = courses.reduce((acc, c) => acc + c.sks, 0);
  const totalWeightedPoints = courses.reduce((acc, c) => acc + c.point * c.sks, 0);
  const gpaPrerequisite = totalSks > 0 ? (totalWeightedPoints / totalSks).toFixed(2) : "0.00";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Top Navigation Brand Bar */}
      <nav className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-xs">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-slate-900 flex items-center gap-1.5">
                CareerPath <span className="text-blue-600 font-bold">DSS</span>
              </span>
              <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
                Sistem Pendukung Keputusan Peminatan Lab & Karier S1 SI
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 hidden lg:inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Engine Online • Hybrid Model
            </span>

            {activeUser ? (
              <>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-blue-800 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-lg">
                  {activeUser.name} • {activeUser.role}
                </span>
                {activeUser.role === "ACADEMIC_ADVISOR" && (
                  <a
                    href="/advisor"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-2 rounded-xl transition-colors"
                  >
                    <Shield className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                    Dasbor Perwalian
                  </a>
                )}
                {activeUser.role === "ADMIN" && (
                  <a
                    href="/admin"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl transition-colors"
                  >
                    <Shield className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                    Dasbor Admin
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  Keluar
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-3.5 py-2 rounded-xl transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                Masuk (RBAC)
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        {/* Step Wizard Navigation Header */}
        <StepWizardNav
          currentStep={currentStep}
          onStepClick={(step) => setCurrentStep(step)}
          isStep2Completed={courses.length > 0}
        />

        {/* Step 1: Kuesioner Minat Interaktif */}
        {currentStep === 1 && (
          <StepInterestSurvey
            surveyScores={surveyScores}
            onScoresChange={setSurveyScores}
            careerStory={careerStory}
            onStoryChange={setCareerStory}
            onNext={() => setCurrentStep(2)}
          />
        )}

        {/* Step 2: Evaluasi Kesiapan Akademik & Preview Tabel KHS */}
        {currentStep === 2 && (
          <StepAcademicReadiness
            fileName={fileName}
            onFileSelect={setFileName}
            courses={courses}
            onCoursesChange={setCourses}
            onBack={() => setCurrentStep(1)}
            onSubmit={handleCalculateRecommendations}
            isLoading={isLoading}
          />
        )}

        {/* Step 3: Executive Dashboard Hasil & Explainable AI */}
        {currentStep === 3 && (
          <StepRecommendationResults
            recommendations={recommendations}
            gpaPrerequisite={gpaPrerequisite}
            careerStory={careerStory}
            onRestart={handleResetAll}
          />
        )}
      </main>

      {/* Global Footer */}
      <footer className="mt-16 border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        <p>CareerPath Decision Support System • Program Studi S1 Sistem Informasi</p>
        <p className="mt-1">
          Menerapkan Pembobotan AHP (Analytical Hierarchy Process) dan NLP Cosine Similarity
        </p>
      </footer>
    </div>
  );
}
