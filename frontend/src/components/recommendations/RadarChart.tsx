"use client";

import React, { useState } from "react";

export interface SkillMetric {
  skill: string;
  userScore: number;      // 0 - 100
  industryBenchmark: number; // 0 - 100
}

interface RadarChartProps {
  data: SkillMetric[];
  size?: number;
  className?: string;
}

export default function RadarChart({ data, size = 380, className = "" }: RadarChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const center = size / 2;
  const radius = (size / 2) - 45;
  const totalAxes = data.length;
  const angleStep = (Math.PI * 2) / totalAxes;

  // Helper to convert polar coordinates to Cartesian
  const getCoordinates = (valuePercent: number, axisIndex: number) => {
    const angle = axisIndex * angleStep - Math.PI / 2;
    const distance = (valuePercent / 100) * radius;
    return {
      x: center + distance * Math.cos(angle),
      y: center + distance * Math.sin(angle),
    };
  };

  // Generate concentric polygon grid levels (20%, 40%, 60%, 80%, 100%)
  const gridLevels = [0.2, 0.4, 0.6, 0.8, 1.0];
  const gridPolygons = gridLevels.map((level) => {
    return data
      .map((_, i) => {
        const point = getCoordinates(level * 100, i);
        return `${point.x},${point.y}`;
      })
      .join(" ");
  });

  // Calculate polygon points for Student Profile and Industry Benchmark
  const userPoints = data
    .map((item, i) => {
      const point = getCoordinates(item.userScore, i);
      return `${point.x},${point.y}`;
    })
    .join(" ");

  const industryPoints = data
    .map((item, i) => {
      const point = getCoordinates(item.industryBenchmark, i);
      return `${point.x},${point.y}`;
    })
    .join(" ");

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible select-none max-w-full h-auto"
      >
        <defs>
          <linearGradient id="userRadarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0.2" />
          </linearGradient>
          <filter id="radarGlow" x1="-20%" y1="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#3b82f6" floodOpacity="0.3" />
          </filter>
        </defs>

        {/* 1. Concentric Background Polygons */}
        {gridPolygons.map((points, idx) => (
          <polygon
            key={`grid-${idx}`}
            points={points}
            fill={idx % 2 === 0 ? "rgba(241, 245, 249, 0.6)" : "transparent"}
            stroke="#cbd5e1"
            strokeWidth={idx === gridPolygons.length - 1 ? "1.5" : "0.75"}
            strokeDasharray={idx === gridPolygons.length - 1 ? undefined : "3,3"}
          />
        ))}

        {/* Level Scale Labels on top axis */}
        {gridLevels.map((lvl, idx) => (
          <text
            key={`scale-${idx}`}
            x={center + 4}
            y={center - (lvl * radius) + 10}
            fontSize="9"
            fill="#94a3b8"
            fontWeight="500"
          >
            {Math.round(lvl * 100)}%
          </text>
        ))}

        {/* 2. Spoke / Axis Lines */}
        {data.map((_, i) => {
          const edgePoint = getCoordinates(100, i);
          return (
            <line
              key={`spoke-${i}`}
              x1={center}
              y1={center}
              x2={edgePoint.x}
              y2={edgePoint.y}
              stroke="#e2e8f0"
              strokeWidth="1.25"
            />
          );
        })}

        {/* 3. Industry Benchmark Polygon (Dashed outline & amber tone) */}
        <polygon
          points={industryPoints}
          fill="rgba(245, 158, 11, 0.08)"
          stroke="#f59e0b"
          strokeWidth="1.75"
          strokeDasharray="4,4"
        />

        {/* 4. Student Competency Profile Polygon */}
        <polygon
          points={userPoints}
          fill="url(#userRadarGrad)"
          stroke="#2563eb"
          strokeWidth="2.5"
          filter="url(#radarGlow)"
        />

        {/* 5. Data Points & Interactive Hitboxes */}
        {data.map((item, i) => {
          const userPt = getCoordinates(item.userScore, i);
          const indPt = getCoordinates(item.industryBenchmark, i);
          const isHovered = hoveredIndex === i;

          return (
            <g
              key={`pts-${i}`}
              className="cursor-pointer transition-all duration-200"
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {/* Industry Benchmark dot */}
              <circle
                cx={indPt.x}
                cy={indPt.y}
                r="3"
                fill="#f59e0b"
                stroke="#ffffff"
                strokeWidth="1"
              />

              {/* User Competency dot */}
              <circle
                cx={userPt.x}
                cy={userPt.y}
                r={isHovered ? "6" : "4.5"}
                fill="#2563eb"
                stroke="#ffffff"
                strokeWidth="2"
                className="transition-all duration-150"
              />
            </g>
          );
        })}

        {/* 6. Skill Category Outer Labels */}
        {data.map((item, i) => {
          const angle = i * angleStep - Math.PI / 2;
          const labelDist = radius + 24;
          const x = center + labelDist * Math.cos(angle);
          const y = center + labelDist * Math.sin(angle);
          const isHovered = hoveredIndex === i;

          let textAnchor: "middle" | "start" | "end" = "middle";
          if (Math.cos(angle) > 0.3) textAnchor = "start";
          else if (Math.cos(angle) < -0.3) textAnchor = "end";

          return (
            <text
              key={`label-${i}`}
              x={x}
              y={y + 4}
              textAnchor={textAnchor}
              fontSize="11"
              fontWeight={isHovered ? "700" : "600"}
              fill={isHovered ? "#1e293b" : "#475569"}
              className="transition-colors duration-150"
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {item.skill}
            </text>
          );
        })}
      </svg>

      {/* Floating Hover Tooltip Detail */}
      {hoveredIndex !== null && (
        <div className="absolute top-2 left-2 bg-slate-900/90 text-white text-xs px-3 py-2 rounded-lg shadow-lg backdrop-blur-sm pointer-events-none transition-all z-20 border border-slate-700">
          <div className="font-semibold text-slate-100">{data[hoveredIndex].skill}</div>
          <div className="flex items-center gap-2 mt-1 text-blue-300">
            <span className="w-2 h-2 rounded-full bg-blue-500 inline-block"></span>
            Profil Anda: <strong className="text-white">{data[hoveredIndex].userScore}%</strong>
          </div>
          <div className="flex items-center gap-2 text-amber-300">
            <span className="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>
            Standar Industri: <strong className="text-white">{data[hoveredIndex].industryBenchmark}%</strong>
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Gap:{" "}
            {data[hoveredIndex].userScore >= data[hoveredIndex].industryBenchmark ? (
              <span className="text-emerald-400 font-semibold">Tercapai (+{data[hoveredIndex].userScore - data[hoveredIndex].industryBenchmark}%)</span>
            ) : (
              <span className="text-rose-400 font-semibold">Defisit ({data[hoveredIndex].userScore - data[hoveredIndex].industryBenchmark}%)</span>
            )}
          </div>
        </div>
      )}

      {/* Legend below the radar */}
      <div className="flex items-center justify-center gap-6 mt-4 pt-2 border-t border-slate-100 w-full text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded bg-blue-600 border border-blue-400 shadow-xs inline-block"></span>
          <span className="font-medium text-slate-700">Profil Kesiapan Anda</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-1 border-t-2 border-dashed border-amber-500 inline-block"></span>
          <span className="font-medium text-slate-700">Standar Industri (Benchmark)</span>
        </div>
      </div>
    </div>
  );
}
