
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import * as XLSX from 'xlsx';
import { StudentAdmissionData, ResultStatus } from '../types';

interface Props {
  onUpload: (data: StudentAdmissionData[]) => void;
  onClose: () => void;
}

const DataUploadModal: React.FC<Props> = ({ onUpload, onClose }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cleanNumber = (val: any): number => {
    if (val === undefined || val === null || val === '') return 0;
    if (typeof val === 'number') return val;
    const cleaned = String(val).replace(/[^0-9.]/g, '');
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  };

  const parseAdmissionInfo = (raw: string) => {
    // 예: "학생부종합(KU자기추천)" -> ["학생부종합", "KU자기추천"]
    if (!raw || raw === '-') return { type: '-', detail: '-' };
    
    const match = raw.match(/([^(]+)\(([^)]+)\)/);
    if (match) {
      return {
        type: match[1].trim(),
        detail: match[2].trim()
      };
    }
    
    return { type: raw.trim(), detail: '-' };
  };

  const processFile = async (selectedFile: File) => {
    setIsProcessing(true);
    setError(null);

    try {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          
          const parsedData: StudentAdmissionData[] = [];
          
          let lastSeenCohort = '18기'; // 기본값

          // 1행(Index 0)부터 전체 스캔 (헤더 행은 이름/대학명 검사로 자동 필터링)
          for (let i = 0; i < jsonData.length; i++) {
            const row = jsonData[i];
            if (!row || !Array.isArray(row)) continue;

            // A열(Index 0) 기수 정보 추출
            const rawCohort = row[0];
            let cohortStr = rawCohort ? String(rawCohort).trim() : '';
            
            if (cohortStr) {
              // "16", "16기", "2024" 등을 명확히 매핑 (연번과 혼동 방지)
              if (cohortStr === '16' || cohortStr.includes('16기') || cohortStr.includes('2024')) {
                lastSeenCohort = '16기';
              } else if (cohortStr === '17' || cohortStr.includes('17기') || cohortStr.includes('2025')) {
                lastSeenCohort = '17기';
              } else if (cohortStr === '18' || cohortStr.includes('18기') || cohortStr.includes('2026')) {
                lastSeenCohort = '18기';
              } else if (cohortStr.includes('기') && !cohortStr.includes('기수')) {
                // "15기", "19기" 등 명시적으로 '기'가 포함된 경우만 인정
                lastSeenCohort = cohortStr.replace(/\s+/g, '');
              }
              // 단순 숫자("1", "2" 등)는 연번일 가능성이 높으므로 무시하고 마지막으로 확인된 기수(lastSeenCohort)를 유지합니다.
            }

            // G열(Index 6) 대학명 추출
            const university = String(row[6] || '').trim();
            // 헤더이거나 비어있으면 데이터 행이 아니므로 건너뜀
            if (!university || university === 'null' || university === '대학교' || university === '대학명' || university === '지원대학') continue;

            // D열(Index 3) 학생 식별자(이름) 추출
            const rawName = row[3]; 
            const nameStr = rawName ? String(rawName).trim() : '';
            if (nameStr === '이름' || nameStr === '성명' || nameStr === '학생명') continue;
            
            const studentName = nameStr || `Unknown-${i + 1}`;
            const cohort = lastSeenCohort; // 병합된 셀이거나 비어있으면 마지막으로 본 기수 사용
            
            // 내신 컬럼 매칭 (AR ~ DF)
            const gpa = cleanNumber(row[43]);      // AR
            const gpaCore = cleanNumber(row[54]);  // BC
            
            // 동명이인 처리를 위해 studentNumber에 GPA 정보를 포함시킵니다.
            const studentNumber = `${cohort}_${studentName}_${gpa}`;

            // K열(Index 10)에서 전형 정보 추출
            const rawAdmission = String(row[10] || '-').trim();
            const { type: admissionType, detail: admissionDetail } = parseAdmissionInfo(rawAdmission);
            
            const major = String(row[12] || '미지정').trim(); // M열
            const quota = String(row[13] || '-').trim(); // N열
            const stage1 = String(row[21] || '-').trim(); // V열
            const finalStatusRaw = String(row[22] || '').trim(); // W열
            const rejectionReason = String(row[23] || '').trim(); // X열 (불합격 사유)
            const gpaKorean = cleanNumber(row[65]); // BN
            const gpaEnglish = cleanNumber(row[76]); // BY
            const gpaMath = cleanNumber(row[87]);   // CJ
            const gpaSocial = cleanNumber(row[98]); // CU
            const gpaForeign = cleanNumber(row[109]); // DF

            const csatHistory = { grade: cleanNumber(row[110]) }; // DG
            const csatKorean = {
              elective: String(row[111] || '미선택'),
              standardScore: cleanNumber(row[112]),
              percentile: cleanNumber(row[113]),
              grade: cleanNumber(row[114])
            };
            const csatMath = {
              elective: String(row[115] || '미선택'),
              standardScore: cleanNumber(row[116]),
              percentile: cleanNumber(row[117]),
              grade: cleanNumber(row[118])
            };
            const csatEnglish = { grade: cleanNumber(row[119]) }; // DP
            const csatSocial1 = {
              elective: String(row[120] || '미선택'),
              standardScore: cleanNumber(row[121]),
              percentile: cleanNumber(row[122]),
              grade: cleanNumber(row[123])
            };
            const csatSocial2 = {
              elective: String(row[124] || '미선택'),
              standardScore: cleanNumber(row[125]),
              percentile: cleanNumber(row[126]),
              grade: cleanNumber(row[127])
            };

            let isPass = false;
            const statusUpper = finalStatusRaw.toUpperCase();
            if (statusUpper.includes('불')) isPass = false;
            else if (['합격', 'O', '1', 'PASS', '최종합격'].includes(statusUpper)) isPass = true;
            else isPass = statusUpper.includes('합격') && !statusUpper.includes('불');
            
            const status: ResultStatus = isPass ? 'PASS' : 'FAIL';

            parsedData.push({
              id: `row-${i}-${Date.now()}`, // 행마다 고유 ID 부여
              studentNumber,
              studentName,
              cohort,
              university, admissionType, admissionDetail,
              major, quota, stage1, status, rejectionReason,
              gpa, gpaCore, gpaKorean, gpaEnglish, gpaMath, gpaSocial, gpaForeign,
              csatKorean, csatMath, csatEnglish, csatHistory, csatSocial1, csatSocial2,
              selfIntroSummary: 'CSV 2026학년도 입결 데이터'
            });
          }

          if (parsedData.length === 0) throw new Error('유효한 입시 데이터를 찾지 못했습니다.');
          onUpload(parsedData);
          onClose();
        } catch (err: any) {
          setError(err.message || '파일 처리 중 오류 발생');
          setIsProcessing(false);
        }
      };
      reader.readAsBinaryString(selectedFile);
    } catch (err: any) {
      setError('파일을 읽는 과정에서 오류가 발생했습니다.');
      setIsProcessing(false);
    }
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      processFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
    },
    multiple: false,
    disabled: isProcessing
  } as any);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-[110] p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200 border border-slate-200">
        <div className="p-8 border-b border-slate-100 bg-slate-900 text-white relative">
          <div className="flex items-center gap-3 mb-1">
            <div className="bg-indigo-500 p-1.5 rounded-lg text-white shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
                <path d="M12 2.252A8.001 8.001 0 0117.748 8H12V2.252z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold italic tracking-tighter uppercase">CSV Data Engine</h2>
          </div>
          <p className="text-slate-400 text-sm font-medium">학생 식별 기준: D열(이름) 자동 매핑 적용됨</p>
          <button onClick={onClose} className="absolute top-8 right-8 p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-10 text-center">
          <div 
            {...getRootProps()}
            className={`border-2 border-dashed rounded-3xl p-16 transition-all cursor-pointer ${
              isProcessing ? 'border-slate-100 bg-slate-50 cursor-not-allowed' : 
              isDragActive ? 'border-indigo-500 bg-indigo-50 scale-[1.02]' :
              'border-indigo-200 bg-indigo-50/30 hover:border-indigo-400 hover:bg-indigo-50/50 group'
            } mb-8`}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center">
              <div className={`bg-white p-5 rounded-2xl shadow-sm text-indigo-600 mb-6 transition-transform ${isProcessing ? 'animate-bounce' : isDragActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2a2 2 0 00-2-2H5a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v8m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <p className="text-slate-800 font-black text-xl mb-1">
                {isProcessing ? '데이터 분석 중...' : isDragActive ? '파일을 여기에 놓으세요' : 'CSV 파일 업로드 (Drag & Drop)'}
              </p>
              <p className="text-slate-400 text-xs font-bold italic tracking-wide text-center">
                {isDragActive ? '파일을 놓으면 업로드가 시작됩니다.' : '클릭하거나 파일을 드래그하여 업로드하세요.'}
              </p>
            </div>
          </div>
          
          <div className="bg-indigo-50 p-5 rounded-2xl border border-indigo-100 text-left">
            <h4 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-3">연동 컬럼 가이드</h4>
            <div className="grid grid-cols-2 gap-y-2">
              <div className="flex items-center gap-2 text-[11px] font-bold text-slate-600">
                 <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></span>
                 <span>기수: A열(0)</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-bold text-slate-600">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></span>
                <span>학생 이름(ID): D열(3)</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-bold text-slate-600">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></span>
                <span>전형 정보: K열(10)</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-bold text-slate-600">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></span>
                <span>불합격 사유: X열(23)</span>
              </div>
            </div>
          </div>

          {error && <p className="mt-6 text-rose-500 text-center font-bold text-sm bg-rose-50 py-3 rounded-xl border border-rose-100">{error}</p>}
        </div>
      </div>
    </div>
  );
};

export default DataUploadModal;
