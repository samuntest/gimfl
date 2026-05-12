
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  onUploadClick?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, onUploadClick }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-indigo-700 text-white py-3 px-5 shadow-md flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-6">
          <h1 className="text-xl font-bold tracking-tight shrink-0">Gimfl UniAdvisor Pro <span className="text-indigo-200 font-medium">2026</span></h1>
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-red-500/20 border border-white/20 rounded-lg text-xs text-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span className="font-semibold italic">이 프로그램은 김해외고 학생들의 민감한 개인정보를 포함하고 있습니다. 외부 유출을 절대로 금합니다.</span>
          </div>
        </div>
        <nav className="flex items-center gap-6 text-sm font-medium">
          <button 
            onClick={onUploadClick}
            className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg transition-all border border-white/20 text-indigo-50 font-bold"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            입시 데이터 연동
          </button>
          <div className="w-px h-4 bg-white/20 mx-1"></div>
          <button className="hover:text-indigo-200 transition-colors">통계 분석</button>
          <button className="hover:text-indigo-200 transition-colors">설정</button>
        </nav>
      </header>
      <main className="flex-1 p-3 max-w-[98%] mx-auto w-full">
        {children}
      </main>
      <footer className="bg-slate-100 py-6 border-t border-slate-200 text-center text-slate-500 text-sm">
        &copy; 2025 진학 지도 교사 전용 솔루션. For Educational Use Only.
      </footer>
    </div>
  );
};

export default Layout;
