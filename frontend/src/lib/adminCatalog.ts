export interface AdminCareerProfile {
  career_id: string;
  title: string;
  laboratory: string;
  minimum_gpa: number;
  consistency_ratio: number;
  criteria_weights: Record<string, number>;
}

export const AHP_CRITERIA_ORDER = [
  "CORE_COMPUTING",
  "MATH_STATS",
  "DOMAIN_SPECIALTY",
  "CUMULATIVE_GPA",
] as const;

const RANDOM_INDEX_TABLE: Record<number, number> = {
  1: 0.0,
  2: 0.0,
  3: 0.58,
  4: 0.9,
  5: 1.12,
  6: 1.24,
  7: 1.32,
  8: 1.41,
  9: 1.45,
  10: 1.49,
};

const careerCatalogStore: AdminCareerProfile[] = [
  {
    career_id: "a1000000-0000-0000-0000-000000000001",
    title: "Data Scientist / AI Engineer",
    laboratory: "EDM",
    minimum_gpa: 3.2,
    consistency_ratio: 0.0154,
    criteria_weights: {
      CORE_COMPUTING: 0.16,
      MATH_STATS: 0.297,
      DOMAIN_SPECIALTY: 0.444,
      CUMULATIVE_GPA: 0.099,
    },
  },
  {
    career_id: "a1000000-0000-0000-0000-000000000002",
    title: "Cloud DevOps & Systems Architect",
    laboratory: "EIM",
    minimum_gpa: 3.0,
    consistency_ratio: 0.0182,
    criteria_weights: {
      CORE_COMPUTING: 0.35,
      MATH_STATS: 0.1,
      DOMAIN_SPECIALTY: 0.45,
      CUMULATIVE_GPA: 0.1,
    },
  },
  {
    career_id: "a1000000-0000-0000-0000-000000000003",
    title: "Full-Stack Software Engineer",
    laboratory: "EISD",
    minimum_gpa: 2.8,
    consistency_ratio: 0.0121,
    criteria_weights: {
      CORE_COMPUTING: 0.45,
      MATH_STATS: 0.1,
      DOMAIN_SPECIALTY: 0.35,
      CUMULATIVE_GPA: 0.1,
    },
  },
];

export function getAdminCareers(): AdminCareerProfile[] {
  return careerCatalogStore;
}

export function updateAdminCareerWeights(
  careerId: string,
  weights: Record<string, number>,
  cr: number
): AdminCareerProfile | null {
  const target = careerCatalogStore.find((c) => c.career_id === careerId);
  if (!target) return null;
  target.criteria_weights = weights;
  target.consistency_ratio = cr;
  return target;
}

export interface AhpComputationResult {
  criteria_weights: Record<string, number>;
  lambda_max: number;
  consistency_index: number;
  random_index: number;
  consistency_ratio: number;
  is_consistent: boolean;
  message: string;
}

export function computeSaatyAhp(
  matrix: number[][],
  criteriaOrder: string[]
): AhpComputationResult {
  const n = matrix.length;
  if (n < 2 || n !== criteriaOrder.length) {
    throw new Error(`Ukuran matriks (${n}x${n}) harus minimal 2x2 dan sesuai jumlah kriteria (${criteriaOrder.length}).`);
  }

  for (let i = 0; i < n; i++) {
    if (!Array.isArray(matrix[i]) || matrix[i].length !== n) {
      throw new Error(`Matriks harus berbentuk persegi. Baris ke-${i + 1} tidak berukuran ${n}.`);
    }
    if (Math.abs(matrix[i][i] - 1.0) > 1e-3) {
      throw new Error(`Elemen diagonal utama wajib bernilai 1,0 (ditemukan baris ${i + 1} kolom ${i + 1} = ${matrix[i][i]}).`);
    }
    for (let j = 0; j < n; j++) {
      const val = Number(matrix[i][j]);
      if (!Number.isFinite(val) || val <= 0) {
        throw new Error(`Seluruh nilai matriks wajib berupa angka positif > 0.`);
      }
    }
  }

  const colSums = new Array<number>(n).fill(0);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      colSums[j] += matrix[i][j];
    }
    if (colSums[j] === 0) colSums[j] = 1e-9;
  }

  const weights = new Array<number>(n).fill(0);
  for (let i = 0; i < n; i++) {
    let rowSum = 0;
    for (let j = 0; j < n; j++) {
      rowSum += matrix[i][j] / colSums[j];
    }
    weights[i] = rowSum / n;
  }

  let ratioSum = 0;
  for (let i = 0; i < n; i++) {
    let weightedRow = 0;
    for (let j = 0; j < n; j++) {
      weightedRow += matrix[i][j] * weights[j];
    }
    ratioSum += weightedRow / weights[i];
  }
  const lambdaMax = ratioSum / n;

  let ci = 0;
  let ri = 0;
  let cr = 0;
  if (n > 2) {
    ci = (lambdaMax - n) / (n - 1);
    ri = RANDOM_INDEX_TABLE[n] ?? 1.49;
    cr = ri > 0 ? ci / ri : 0;
  }

  const isConsistent = cr < 0.1;
  const weightMap: Record<string, number> = {};
  for (let i = 0; i < n; i++) {
    weightMap[criteriaOrder[i]] = Number(weights[i].toFixed(4));
  }

  return {
    criteria_weights: weightMap,
    lambda_max: Number(lambdaMax.toFixed(4)),
    consistency_index: Number(ci.toFixed(4)),
    random_index: Number(ri.toFixed(4)),
    consistency_ratio: Number(cr.toFixed(4)),
    is_consistent: isConsistent,
    message: isConsistent
      ? `Matriks konsisten (CR = ${cr.toFixed(4)} < 0,10). Bobot prioritas berhasil disimpan.`
      : `Penyimpanan ditolak! Matriks AHP tidak konsisten (CR = ${cr.toFixed(4)} >= 0,10). Harap revisi perbandingan berpasangan agar memenuhi ambang konsistensi Saaty.`,
  };
}
