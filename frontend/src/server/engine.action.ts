"use server";

type CourseDef = {
  id: string;
  name: string;
  syllabusTags: string;
  prerequisites: string[]; // ID matkul dasar
};

type StudentProfile = {
  interestText: string;
  grades: Record<string, number>; // misal: { "MKDasar1": 4.0, "MKDasar2": 3.0 }
};

type RecResult = {
  courseId: string;
  courseName: string;
  interestScore: number;
  readinessScore: number;
  totalScore: number;
  reason: string;
};

// 1. CONTENT-BASED (Cosine Similarity Mockup)
// Mengukur seberapa cocok minat mahasiswa dengan deskripsi matkul
function getCosineSimilarity(text1: string, text2: string): number {
  // Implementasi asli akan memakai TF-IDF Vectorizer
  // Mockup: Menghitung persentase kata yang sama (Jaccard similarity style for simplicity in TS)
  const set1 = new Set(text1.toLowerCase().split(/\s+/));
  const set2 = new Set(text2.toLowerCase().split(/\s+/));
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);
  
  // Normalisasi agar nilai tidak terlalu kecil/besar, rentang 0.0 - 1.0
  return (intersection.size / (union.size || 1)) + 0.3; // +0.3 mock base score
}

// 2. AHP / ACADEMIC READINESS
// Menghitung kesiapan akademik berdasarkan nilai prasyarat
function getAhpReadinessScore(course: CourseDef, studentGrades: Record<string, number>): number {
  if (course.prerequisites.length === 0) return 1.0; // Jika tidak ada prasyarat, nilai max
  
  let totalScore = 0;
  for (const prereqId of course.prerequisites) {
    const gradeScore = studentGrades[prereqId] || 0.0; // 4.0 = A, 3.5 = AB, dst
    // Normalisasi nilai 4.0 menjadi skala 1.0
    totalScore += (gradeScore / 4.0);
  }
  
  return totalScore / course.prerequisites.length; // Rata-rata kesiapan, range 0.0 - 1.0
}

// 3. HYBRID ENGINE & EXPLAINABLE AI GENERATOR
export async function generateHybridRecommendations(
  profile: StudentProfile, 
  electiveCourses: CourseDef[]
): Promise<RecResult[]> {
  const W1 = 0.5; // Bobot Minat
  const W2 = 0.5; // Bobot Kesiapan Nilai

  const results: RecResult[] = electiveCourses.map(course => {
    // Hitung Skor Minat
    let interestScore = getCosineSimilarity(profile.interestText, course.syllabusTags);
    interestScore = Math.min(Math.max(interestScore, 0), 1); // Clamp 0-1
    
    // Hitung Skor AHP
    const readinessScore = getAhpReadinessScore(course, profile.grades);
    
    // Total Fitness Score
    const totalScore = (W1 * interestScore) + (W2 * readinessScore);

    // XAI: Membuat teks penjelasan naratif
    let reason = `Mata kuliah ini direkomendasikan karena `;
    
    if (interestScore > 0.7 && readinessScore > 0.7) {
      reason += `sangat relevan dengan minat Anda di bidang tersebut dan Anda memiliki nilai prasyarat yang sangat kuat.`;
    } else if (interestScore > 0.7) {
      reason += `topiknya sangat selaras dengan aspirasi karir Anda, meskipun nilai prasyarat Anda cukup standar.`;
    } else if (readinessScore > 0.7) {
      reason += `Anda memiliki fondasi akademik yang sangat baik dari mata kuliah prasyarat, sehingga berpeluang besar mendapat nilai A.`;
    } else {
      reason += `dapat menjadi alternatif untuk memperluas wawasan Anda.`;
    }

    return {
      courseId: course.id,
      courseName: course.name,
      interestScore,
      readinessScore,
      totalScore,
      reason
    };
  });

  // Urutkan dari skor terbesar ke terkecil
  return results.sort((a, b) => b.totalScore - a.totalScore);
}
