
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  onUploadClick?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, onUploadClick }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-indigo-700 text-white py-3 px-5 shadow-md flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold tracking-tight">Gimfl UniAdvisor Pro <span className="text-indigo-200 font-medium">2026</span></h1>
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
