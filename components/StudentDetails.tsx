
import React, { useState } from 'react';
import { StudentAdmissionData } from '../types';

interface Props {
  student: StudentAdmissionData;
  allData: StudentAdmissionData[]; // 전체 데이터를 받아서 같은 학생 찾기
  onClose: () => void;
}

const StudentDetails: React.FC<Props> = ({ student, allData, onClose }) => {
  const [activeTab, setActiveTab] = useState<'grades' | 'history'>('grades');

  // 같은 학생(학번 + 내신 성격 기준)의 모든 지원 내역 찾기
  // 동명이인 처리를 위해 studentNumber뿐만 아니라 gpa도 함께 비교합니다.
  const admissionHistory = allData.filter(d => 
    d.studentNumber === student.studentNumber && 
    d.gpa === student.gpa &&
    d.gpaCore === student.gpaCore
  );

  const getStage1Color = (stage1: string) => {
    // 순서 중요: '불합격'을 먼저 체크해야 함 ('불합격' 문자열에 '합격'이 포함되어 있기 때문)
    if (stage1.includes('불합격')) return 'bg-rose-500/15 text-rose-100 border-rose-400/20';
    if (stage1.includes('합격')) return 'bg-emerald-500/15 text-emerald-100 border-emerald-400/20';
    return 'bg-white/5 text-white/50 border-white/10';
  };

  return (
    <div 
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 cursor-pointer"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-[28px] shadow-2xl w-full max-w-4xl overflow-hidden animate-in fade-in zoom-in duration-300 border border-slate-200 max-h-[95vh] flex flex-col font-sans cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header - Compact Height */}
        <div className={`px-8 py-5 ${student.status === 'PASS' ? 'bg-indigo-700' : 'bg-slate-800'} text-white flex justify-between items-start flex-shrink-0 relative overflow-hidden`}>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
          
          <div className="relative z-10 pt-1">
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-2xl font-black tracking-tight">{student.university}</h2>
              <span className="text-xl font-bold bg-white/10 px-2 py-0.5 rounded text-white/90">
                {student.studentName}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-white/20 text-white text-[11px] font-bold border border-white/10 shadow-sm backdrop-blur-sm">
                {student.cohort}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[13px] font-bold">
              <span className="text-indigo-200">{student.admissionType} • {student.admissionDetail}</span> 
              <span className="w-1 h-1 bg-white/20 rounded-full"></span>
              <span className="text-white/90">{student.major}</span>
            </div>
          </div>

          <div className="flex items-start gap-2 relative z-10">
             <div className="flex flex-col items-end gap-1.5">
                <div className="flex gap-2">
                   <div className={`px-4 py-2 rounded-xl text-[11px] font-black border backdrop-blur-md shadow-sm ${getStage1Color(student.stage1)}`}>
                    <span className="opacity-50 mr-2 uppercase tracking-tighter">1단계</span>{student.stage1}
                  </div>
                  <div className={`px-4 py-2 rounded-xl text-[11px] font-black border backdrop-blur-md shadow-sm ${student.status === 'PASS' ? 'bg-emerald-500/20 text-emerald-100 border-emerald-400/30' : 'bg-rose-500/20 text-rose-100 border-rose-400/30'}`}>
                    <span className="opacity-50 mr-2 uppercase tracking-tighter">최종</span>{student.status === 'PASS' ? '합격' : '불합격'}
                  </div>
                </div>
                {student.status === 'FAIL' && student.rejectionReason && (
                   <span className="text-[11px] font-bold text-rose-200/90 text-right max-w-[250px] leading-tight">
                     {student.rejectionReason}
                   </span>
                )}
             </div>
            <button onClick={onClose} className="ml-2 p-2 hover:bg-white/10 rounded-full transition-all text-white/70 hover:text-white self-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center px-6 border-b border-slate-100 bg-white sticky top-0 z-20">
          <button
            onClick={() => setActiveTab('grades')}
            className={`px-4 py-4 text-sm font-black border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'grades' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            성적 상세 분석
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-4 text-sm font-black border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'history' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
          >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            전체 지원 현황 ({admissionHistory.length}건)
          </button>
        </div>

        {/* Content Area */}
        <div className="p-8 overflow-y-auto custom-scrollbar flex-1 bg-white">
          
          {activeTab === 'grades' ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {/* Section 1: GPA Analysis */}
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-1 h-5 bg-indigo-600 rounded-full"></div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight">학업 성적 상세 (내신)</h3>
                </div>
                
                <div className="grid grid-cols-12 gap-4 mb-5">
                  <div className="col-span-6 bg-slate-50 border border-slate-100 rounded-[20px] p-4 flex flex-col items-center justify-center">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">전교과 평균</span>
                    <span className="text-3xl font-black text-indigo-600 tabular-nums">{student.gpa}</span>
                  </div>
                  <div className="col-span-6 bg-slate-50 border border-slate-100 rounded-[20px] p-4 flex flex-col items-center justify-center">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">주요교과 평균</span>
                    <span className="text-3xl font-black text-slate-800 tabular-nums">{student.gpaCore}</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-100 rounded-[24px] p-5 shadow-sm">
                  <div className="grid grid-cols-5 gap-3">
                    {[
                      { label: '국어', val: student.gpaKorean },
                      { label: '영어', val: student.gpaEnglish },
                      { label: '수학', val: student.gpaMath },
                      { label: '사회', val: student.gpaSocial },
                      { label: '제2외', val: student.gpaForeign },
                    ].map((subj) => (
                      <div key={subj.label} className="flex flex-col items-center group">
                        <span className="text-[15px] font-black text-slate-700 mb-2">{subj.label}</span>
                        <div className="w-full py-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                          <span className="text-xl font-black text-slate-900 tabular-nums">{subj.val}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Section 2: CSAT Report */}
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-1 h-5 bg-amber-500 rounded-full"></div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight">수능 및 모의고사 성적</h3>
                </div>
                
                <div className="bg-white border border-slate-100 rounded-[24px] overflow-hidden shadow-sm">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">영역</th>
                        <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">과목</th>
                        <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">표준점수</th>
                        <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">백분위</th>
                        <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">등급</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {[
                        { category: '국어', name: student.csatKorean.elective || '공통', data: student.csatKorean, color: 'text-indigo-600' },
                        { category: '수학', name: student.csatMath.elective || '공통', data: student.csatMath, color: 'text-indigo-600' },
                        { category: '영어', name: '-', data: student.csatEnglish, color: 'text-indigo-600' },
                        { category: '한국사', name: '-', data: student.csatHistory, color: 'text-slate-500' },
                        { category: '탐구 1', name: student.csatSocial1.elective || '-', data: student.csatSocial1, color: 'text-slate-500' },
                        { category: '탐구 2', name: student.csatSocial2.elective || '-', data: student.csatSocial2, color: 'text-slate-500' },
                      ].map((row) => (
                        <tr key={row.category} className="hover:bg-slate-50/30 transition-colors">
                          <td className="px-6 py-2.5">
                            <span className={`text-[14px] font-black ${row.color}`}>{row.category}</span>
                          </td>
                          <td className="px-6 py-2.5">
                            <span className="text-[13px] font-bold text-slate-600">{row.name}</span>
                          </td>
                          <td className="px-6 py-2.5 text-center text-sm font-black text-slate-800 tabular-nums">
                            {('standardScore' in row.data) ? row.data.standardScore : '-'}
                          </td>
                          <td className="px-6 py-2.5 text-center text-sm font-black text-slate-800 tabular-nums">
                            {('percentile' in row.data && row.data.percentile) ? `${row.data.percentile}%` : '-'}
                          </td>
                          <td className="px-6 py-2.5 text-center">
                            <span className={`inline-flex items-center justify-center w-8 h-8 rounded-lg font-black text-sm tabular-nums shadow-sm ${
                              row.data.grade <= 2 && row.data.grade > 0 ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                            }`}>
                              {row.data.grade || '-'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
               <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-5 bg-emerald-500 rounded-full"></div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight">수시 지원 결과 (6회)</h3>
                  </div>
               </div>

               <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                         <th className="px-5 py-3 text-[11px] font-black text-slate-500 uppercase tracking-wider">지원 대학/학과</th>
                         <th className="px-5 py-3 text-[11px] font-black text-slate-500 uppercase tracking-wider">전형 유형</th>
                         <th className="px-5 py-3 text-[11px] font-black text-slate-500 uppercase tracking-wider text-center">1단계</th>
                         <th className="px-5 py-3 text-[11px] font-black text-slate-500 uppercase tracking-wider text-center">최종 결과</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {admissionHistory.map((historyItem) => {
                        const isCurrent = historyItem.id === student.id;
                        return (
                          <tr 
                            key={historyItem.id} 
                            className={`transition-colors ${isCurrent ? 'bg-indigo-50/60' : 'hover:bg-slate-50'}`}
                          >
                            <td className="px-5 py-4">
                               <div className="flex flex-col">
                                 <span className={`text-[14px] font-black ${isCurrent ? 'text-indigo-700' : 'text-slate-800'}`}>
                                   {historyItem.university} 
                                   {isCurrent && <span className="ml-2 inline-block px-1.5 py-0.5 rounded text-[9px] bg-indigo-600 text-white align-middle">현재 보기</span>}
                                 </span>
                                 <span className="text-[12px] font-semibold text-slate-500">{historyItem.major}</span>
                               </div>
                            </td>
                            <td className="px-5 py-4">
                              <span className="inline-block px-2 py-1 bg-slate-100 rounded text-[11px] font-bold text-slate-600 border border-slate-200">
                                {historyItem.admissionType}
                              </span>
                              <div className="text-[11px] text-slate-400 mt-1 pl-0.5">{historyItem.admissionDetail}</div>
                            </td>
                            <td className="px-5 py-4 text-center">
                               <span className={`inline-block px-2.5 py-1 rounded-lg text-[11px] font-black border ${
                                 historyItem.stage1.includes('불합격') ? 'bg-rose-50 text-rose-600 border-rose-100' : 
                                 historyItem.stage1.includes('합격') ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                 historyItem.stage1 === '-' ? 'text-slate-300 border-transparent' : 'bg-slate-50 text-slate-400 border-slate-200'
                               }`}>
                                 {historyItem.stage1}
                               </span>
                            </td>
                            <td className="px-5 py-4 text-center">
                               {historyItem.status === 'PASS' ? (
                                 <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 text-[12px] font-black shadow-sm">
                                   <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> 합격
                                 </span>
                               ) : (
                                 <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 text-[12px] font-black shadow-sm">
                                   불합격
                                 </span>
                               )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
               </div>
            </div>
          )}
        </div>
        
        {/* Footer - Compact */}
        <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em]">UniAdvisor Intelligence</span>
          </div>
          <p className="text-[10px] text-slate-400 font-bold tracking-tight">
            2026 Academic Report Mode
          </p>
        </div>
      </div>
    </div>
  );
};

export default StudentDetails;
