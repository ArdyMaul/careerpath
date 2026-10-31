"use client";

import React from "react";
import { Check, Sparkles, GraduationCap, BarChart3, ChevronRight } from "lucide-react";

interface StepWizardNavProps {
  currentStep: number;
  onStepClick: (step: number) => void;
  isStep2Completed?: boolean;
}

export default function StepWizardNav({
  currentStep,
  onStepClick,
}: StepWizardNavProps) {
  const steps = [
    {
      id: 1,
      title: "Minat & Aspirasi",
      subtitle: "Content-Based Filtering",
      icon: Sparkles,
    },
    {
      id: 2,
      title: "Kesiapan Akademik",
      subtitle: "AHP Transcript Validation",
      icon: GraduationCap,
    },
    {
      id: 3,
      title: "Executive Dashboard",
      subtitle: "Explainable Recommendation",
      icon: BarChart3,
    },
  ];

  return (
    <div className="w-full bg-white border border-slate-200/90 rounded-2xl p-3 md:p-4 shadow-xs mb-8">
      {/* Top micro progress bar */}
      <div className="w-full bg-slate-100 h-1 rounded-full mb-3 overflow-hidden">
        <div
          className="h-full bg-blue-600 transition-all duration-500 ease-out"
          style={{
            width:
              currentStep === 1
                ? "33.3%"
                : currentStep === 2
                ? "66.6%"
                : "100%",
          }}
        />
      </div>

      {/* Step items with clean Chevron dividers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-3">
        {steps.map((step, idx) => {
          const isCompleted = currentStep > step.id;
          const isActive = currentStep === step.id;
          const isClickable = step.id < currentStep;
          const Icon = step.icon;

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => isClickable && onStepClick(step.id)}
              disabled={!isClickable && !isActive}
              className={`flex items-center justify-between p-3 rounded-xl transition-all text-left border ${
                isActive
                  ? "bg-blue-50/70 border-blue-500/80 shadow-xs ring-1 ring-blue-400/30"
                  : isCompleted
                  ? "bg-emerald-50/40 border-emerald-200/80 hover:bg-emerald-50/70 cursor-pointer"
                  : "bg-slate-50/50 border-slate-200/60 opacity-60 cursor-not-allowed"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* Circle Icon Badge */}
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs transition-all ${
                    isCompleted
                      ? "bg-emerald-600 text-white shadow-xs"
                      : isActive
                      ? "bg-blue-600 text-white shadow-xs ring-2 ring-blue-100"
                      : "bg-white text-slate-400 border border-slate-200"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4 stroke-[3]" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </div>

                {/* Text Labels */}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-wider ${
                        isActive
                          ? "text-blue-700"
                          : isCompleted
                          ? "text-emerald-700"
                          : "text-slate-400"
                      }`}
                    >
                      Step 0{step.id}
                    </span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
                    )}
                  </div>
                  <h3
                    className={`text-xs sm:text-sm font-bold truncate ${
                      isActive
                        ? "text-slate-900"
                        : isCompleted
                        ? "text-slate-800"
                        : "text-slate-500"
                    }`}
                  >
                    {step.title}
                  </h3>
                  <p className="text-[11px] text-slate-400 truncate hidden lg:block">
                    {step.subtitle}
                  </p>
                </div>
              </div>

              {/* Step indicator arrow */}
              {idx < steps.length - 1 && (
                <ChevronRight className="w-4 h-4 text-slate-300 hidden md:block shrink-0" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
