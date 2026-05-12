
export type ResultStatus = 'PASS' | 'FAIL';

export interface StudentAdmissionData {
  id: string;
  studentNumber: string;
  studentName: string;
  cohort: string; // 기수 (예: 17기, 18기)
  university: string;
  admissionType: string;   // 전형유형 (H열)
  admissionDetail: string; // 세부유형 (I열)
  major: string;
  quota: string;
  stage1: string;
  status: ResultStatus;
  rejectionReason?: string; // 불합격 사유 (X열)
  
  // 내신 성적
  gpa: number;      // 전체 평균 (AR열)
  gpaCore: number;  // 국영수사 평균 (BC열)
  gpaKorean: number; // 국어 (BN열)
  gpaEnglish: number; // 영어 (BY열)
  gpaMath: number;    // 수학 (CJ열)
  gpaSocial: number;  // 사회 (CU열)
  gpaForeign: number; // 제2외국어 (DF열)

  // 수능 성적 상세
  csatKorean: { elective: string; standardScore: number; percentile: number; grade: number; };
  csatMath: { elective: string; standardScore: number; percentile: number; grade: number; };
  csatEnglish: { grade: number; };
  csatHistory: { grade: number; };
  csatSocial1: { elective: string; standardScore: number; percentile: number; grade: number; };
  csatSocial2: { elective: string; standardScore: number; percentile: number; grade: number; };

  selfIntroSummary: string;
}

export interface UniversityStats {
  name: string;
  totalApps: number;
  passCount: number;
  avgPassGpa: number;
}
