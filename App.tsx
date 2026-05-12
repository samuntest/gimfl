
import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import Layout from './components/Layout';
import { MOCK_ADMISSION_DATA, UNIVERSITIES, UNIVERSITY_URLS } from './constants';
import { StudentAdmissionData } from './types';
import StudentDetails from './components/StudentDetails';
import DataUploadModal from './components/DataUploadModal';
import { 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  ZAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

type SortKey = keyof StudentAdmissionData | 'quota';
type SortDirection = 'asc' | 'desc';

// Filter state interface: null means "All Selected"
interface TableFilters {
  cohort: string[] | null;
  major: string[] | null;
  admissionType: string[] | null;
  admissionDetail: string[] | null;
  stage1: string[] | null;
  status: string[] | null;
}

const CustomScatterShape = (props: any) => {
  const { cx, cy, payload } = props;
  
  if (!payload) return null;

  if (payload.status === 'PASS') {
    return <circle cx={cx} cy={cy} r={7} fill="#10b981" stroke="white" strokeWidth={2} />;
  }
  
  if (payload.stage1 === '합격') {
    return <circle cx={cx} cy={cy} r={7} fill="#3b82f6" stroke="white" strokeWidth={2} />;
  }
  
  // Fail case - Red X
  return (
    <g>
      <line x1={cx - 3.5} y1={cy - 3.5} x2={cx + 3.5} y2={cy + 3.5} stroke="#f43f5e" strokeWidth={2.5} strokeLinecap="round" />
      <line x1={cx + 3.5} y1={cy - 3.5} x2={cx - 3.5} y2={cy + 3.5} stroke="#f43f5e" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
};

const App: React.FC = () => {
  const [admissionData, setAdmissionData] = useState<StudentAdmissionData[]>(MOCK_ADMISSION_DATA);
  // 초기 선택 대학은 데이터가 있을 경우 첫 번째 데이터의 대학으로 설정
  const [selectedUniversity, setSelectedUniversity] = useState<string>(() => {
    if (MOCK_ADMISSION_DATA.length > 0) return MOCK_ADMISSION_DATA[0].university;
    return '';
  });
  
  // Chart Filters
  const [selectedMajor, setSelectedMajor] = useState<string>('전체');
  const [selectedAdmissionDetail, setSelectedAdmissionDetail] = useState<string>('전체');
  const [selectedCohort, setSelectedCohort] = useState<string>('전체');

  const [selectedStudent, setSelectedStudent] = useState<StudentAdmissionData | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  
  // Search, Filter, Sort States
  const [searchTerm, setSearchTerm] = useState('');
  const [uniSearchTerm, setUniSearchTerm] = useState('');
  
  // Table Specific Filters (Multi-select)
  const [filters, setFilters] = useState<TableFilters>({
    cohort: null,
    major: null,
    admissionType: null,
    admissionDetail: null,
    stage1: null,
    status: null
  });
  const [activeFilterDropdown, setActiveFilterDropdown] = useState<string | null>(null);

  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection } | null>({ key: 'gpa', direction: 'asc' });

  const [chartSectionHeight, setChartSectionHeight] = useState(550); // Height increased slightly for double rows
  const [isResizing, setIsResizing] = useState(false);
  const resizeRef = useRef<HTMLDivElement>(null);
  const filterDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        filterDropdownRef.current && 
        !filterDropdownRef.current.contains(event.target as Node) &&
        !(event.target as Element).closest('.filter-trigger')
      ) {
        setActiveFilterDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 실제 데이터에 존재하는 대학 목록만 추출 (데이터가 없는 대학 제외)
  const availableUniversities = useMemo(() => {
    const fromData = admissionData.map(d => d.university.trim());
    const uniqueList = Array.from(new Set(fromData)).filter(Boolean);
    return uniqueList.sort();
  }, [admissionData]);

  // 선택된 대학의 모든 기수 목록
  const availableCohorts = useMemo(() => {
    const rawCohorts = admissionData
      .filter(d => d.university.trim() === selectedUniversity.trim())
      .map(d => d.cohort.trim());
    const uniqueSortedCohorts = Array.from(new Set(rawCohorts)).sort();
    return ['전체', ...uniqueSortedCohorts];
  }, [selectedUniversity, admissionData]);

  // 선택된 대학의 모든 학과 목록
  const availableMajors = useMemo(() => {
    const rawMajors = admissionData
      .filter(d => d.university.trim() === selectedUniversity.trim())
      .map(d => d.major.trim());
    const uniqueSortedMajors = Array.from(new Set(rawMajors)).sort();
    return ['전체', ...uniqueSortedMajors];
  }, [selectedUniversity, admissionData]);

  // 선택된 대학 + 선택된 학과에 해당하는 세부유형(전형) 목록
  const availableAdmissionDetails = useMemo(() => {
    let data = admissionData.filter(d => d.university.trim() === selectedUniversity.trim());
    if (selectedMajor !== '전체') {
      data = data.filter(d => d.major.trim() === selectedMajor.trim());
    }
    const rawDetails = data.map(d => d.admissionDetail.trim());
    const uniqueSortedDetails = Array.from(new Set(rawDetails)).sort();
    return ['전체', ...uniqueSortedDetails];
  }, [selectedUniversity, selectedMajor, admissionData]);

  const filteredUniversities = useMemo(() => {
    if (!uniSearchTerm.trim()) return availableUniversities;
    const lower = uniSearchTerm.toLowerCase();
    return availableUniversities.filter(uni => uni.toLowerCase().includes(lower));
  }, [availableUniversities, uniSearchTerm]);

  // Chart Data Calculation (Intersection of University AND Major AND Detail AND Cohort)
  const chartData = useMemo(() => {
    let data = admissionData.filter(d => d.university.trim() === selectedUniversity.trim());
    
    // 1. Filter by Major
    if (selectedMajor !== '전체') {
      data = data.filter(d => d.major.trim() === selectedMajor.trim());
    }

    // 2. Filter by Admission Detail (Intersection)
    if (selectedAdmissionDetail !== '전체') {
      data = data.filter(d => d.admissionDetail.trim() === selectedAdmissionDetail.trim());
    }

    // 3. Filter by Cohort
    if (selectedCohort !== '전체') {
      data = data.filter(d => d.cohort.trim() === selectedCohort.trim());
    }

    return data.map((d, index) => ({
      ...d,
      jitterY: 10 + (index % 10) * 2 
    }));
  }, [selectedUniversity, selectedMajor, selectedAdmissionDetail, selectedCohort, admissionData]);

  // Generate unique options for filters based on current chartData
  const filterOptions = useMemo(() => {
    const getOptions = (key: keyof StudentAdmissionData) => {
      const values = new Set(chartData.map(d => String(d[key])));
      return Array.from(values).sort();
    };

    return {
      cohort: getOptions('cohort'),
      major: getOptions('major'),
      admissionType: getOptions('admissionType'),
      admissionDetail: getOptions('admissionDetail'),
      stage1: getOptions('stage1'),
      status: ['PASS', 'FAIL'] 
    };
  }, [chartData]);

  // Combined Logic for Table Data: Filter -> Search -> Sort
  const tableData = useMemo(() => {
    let data = [...chartData];

    // 1. Column Filters (Multi-select)
    if (filters.cohort !== null) {
      data = data.filter(d => filters.cohort!.includes(d.cohort));
    }
    if (filters.major !== null) {
      data = data.filter(d => filters.major!.includes(d.major));
    }
    if (filters.admissionType !== null) {
      data = data.filter(d => filters.admissionType!.includes(d.admissionType));
    }
    if (filters.admissionDetail !== null) {
      data = data.filter(d => filters.admissionDetail!.includes(d.admissionDetail));
    }
    if (filters.stage1 !== null) {
      data = data.filter(d => filters.stage1!.includes(d.stage1));
    }
    if (filters.status !== null) {
      data = data.filter(d => filters.status!.includes(d.status));
    }

    // 2. Search Term
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      data = data.filter(d => 
        d.studentName.toLowerCase().includes(lower) ||
        d.major.toLowerCase().includes(lower) || 
        d.university.toLowerCase().includes(lower) ||
        d.admissionType.toLowerCase().includes(lower) ||
        d.admissionDetail.toLowerCase().includes(lower) ||
        d.cohort.toLowerCase().includes(lower)
      );
    }

    // 3. Sort
    if (sortConfig) {
      data.sort((a, b) => {
        let aValue: any = a[sortConfig.key];
        let bValue: any = b[sortConfig.key];

        // 숫자형 변환 처리
        if (sortConfig.key === 'quota') {
           aValue = Number(a.quota || 0);
           bValue = Number(b.quota || 0);
        }

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return data;
  }, [chartData, searchTerm, filters, sortConfig]);

  const stats = useMemo(() => {
    const total = chartData.length;
    const stage1Passes = chartData.filter(d => d.stage1 === '합격');
    const passes = chartData.filter(d => d.status === 'PASS');
    const avgPassGpa = passes.length > 0 
      ? passes.reduce((acc, curr) => acc + curr.gpa, 0) / passes.length 
      : 0;
    
    return {
      total,
      stage1PassCount: stage1Passes.length,
      passCount: passes.length,
      passRate: total > 0 ? (passes.length / total * 100).toFixed(1) : 0,
      avgPassGpa: avgPassGpa.toFixed(2)
    };
  }, [chartData]);

  // 학교 이름에서 괄호 앞부분만 추출하여 URL 찾기
  const admissionUrl = useMemo(() => {
    if (!selectedUniversity) return null;
    const cleanName = selectedUniversity.split('(')[0].trim();
    return UNIVERSITY_URLS[cleanName];
  }, [selectedUniversity]);

  const startResizing = useCallback((e: React.MouseEvent) => {
    setIsResizing(true);
    e.preventDefault();
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
  }, []);

  const resize = useCallback((e: MouseEvent) => {
    if (isResizing && resizeRef.current) {
      const newHeight = e.clientY - resizeRef.current.getBoundingClientRect().top;
      if (newHeight > 250 && newHeight < 800) {
        setChartSectionHeight(newHeight);
      }
    }
  }, [isResizing]);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', resize);
      window.addEventListener('mouseup', stopResizing);
      document.body.style.cursor = 'row-resize';
      document.body.style.userSelect = 'none';
    } else {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
      document.body.style.cursor = 'default';
      document.body.style.userSelect = 'auto';
    }
    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing, resize, stopResizing]);

  const handlePointClick = (data: any) => {
    if (data && data.payload) {
      setSelectedStudent(data.payload);
    }
  };

  const handleDataUpload = (newData: StudentAdmissionData[]) => {
    setAdmissionData(newData);
    if (newData.length > 0) {
      setSelectedUniversity(newData[0].university);
      setSelectedMajor('전체');
      setSelectedAdmissionDetail('전체');
    }
  };

  const handleSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const toggleFilterDropdown = (key: string) => {
    setActiveFilterDropdown(activeFilterDropdown === key ? null : key);
  };

  // Toggle single option
  const toggleFilterOption = (key: keyof TableFilters, option: string) => {
    setFilters(prev => {
      const current = prev[key];
      const allOptions = filterOptions[key as keyof typeof filterOptions];

      // If currently "All" (null), unchecking one means selecting everything else
      if (current === null) {
        return { ...prev, [key]: allOptions.filter(o => o !== option) };
      }

      // If currently has selection
      if (current.includes(option)) {
        // Remove option
        return { ...prev, [key]: current.filter(o => o !== option) };
      } else {
        // Add option
        const newSelection = [...current, option];
        // If all selected, reset to null
        if (newSelection.length === allOptions.length) {
          return { ...prev, [key]: null };
        }
        return { ...prev, [key]: newSelection };
      }
    });
  };

  // Toggle "Select All"
  const toggleSelectAll = (key: keyof TableFilters) => {
    setFilters(prev => ({
      ...prev,
      // If currently null (All), set to [] (None). If not null, set to null (All)
      [key]: prev[key] === null ? [] : null
    }));
  };

  useEffect(() => {
    setSearchTerm('');
    // Reset filters when university/chart selection changes
    setFilters({ cohort: null, major: null, admissionType: null, admissionDetail: null, stage1: null, status: null });
  }, [selectedUniversity, selectedMajor, selectedAdmissionDetail]);

  // When university changes, reset Major, Detail, and Cohort
  useEffect(() => {
    setSelectedMajor('전체');
    setSelectedAdmissionDetail('전체');
    setSelectedCohort('전체');
  }, [selectedUniversity]);

  // When Major changes, check if the current Detail is valid for the new Major
  useEffect(() => {
    if (selectedAdmissionDetail === '전체') return;
    
    // If switched to 'All Majors', the current detail is usually valid if it exists in the uni
    if (selectedMajor === '전체') return;

    // Check if the selected detail exists in the newly selected major's data
    const isValid = admissionData.some(d => 
      d.university.trim() === selectedUniversity.trim() &&
      d.major.trim() === selectedMajor.trim() &&
      d.admissionDetail.trim() === selectedAdmissionDetail.trim()
    );

    if (!isValid) {
      setSelectedAdmissionDetail('전체');
    }
  }, [selectedMajor, selectedUniversity, admissionData, selectedAdmissionDetail]);

  const SortIcon = ({ columnKey }: { columnKey: SortKey }) => {
    if (sortConfig?.key !== columnKey) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-slate-300 opacity-50 ml-1" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" clipRule="evenodd" />
        </svg>
      );
    }
    return sortConfig.direction === 'asc' ? (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-indigo-600 ml-1" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
      </svg>
    ) : (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-indigo-600 ml-1" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
      </svg>
    );
  };

  const FilterIcon = ({ columnKey, active }: { columnKey: string, active: boolean }) => (
    <div 
      className={`filter-trigger p-1.5 rounded-lg transition-all cursor-pointer ml-auto hover:bg-slate-200 border ${active ? 'bg-indigo-50 text-indigo-600 border-indigo-200' : 'text-slate-300 border-transparent'}`}
      onClick={(e) => { e.stopPropagation(); toggleFilterDropdown(columnKey); }}
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z" clipRule="evenodd" />
      </svg>
    </div>
  );

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const student = payload[0].payload;
      return (
        <div className="bg-white p-3.5 border border-slate-200 rounded-xl shadow-xl ring-1 ring-black/5 font-sans">
          <p className="font-black text-indigo-600 text-[10px] mb-0.5 uppercase tracking-widest">{student.admissionType} • {student.admissionDetail}</p>
          <p className="text-sm font-bold text-slate-800 mb-2">{student.major}</p>
          <div className="flex justify-between items-center gap-4 text-xs border-t pt-2">
            <span className="text-slate-500 font-bold">내신 등급:</span>
            <span className="font-black text-slate-900 text-base">{student.gpa}</span>
          </div>
          {(() => {
            let badgeClass = 'bg-rose-50 text-rose-600';
            let badgeText = '불합격';
            
            if (student.status === 'PASS') {
              badgeClass = 'bg-emerald-50 text-emerald-600';
              badgeText = '최종합격';
            } else if (student.stage1 === '합격') {
              badgeClass = 'bg-blue-50 text-blue-600';
              badgeText = '1단계 합격 (최종 불합격)';
            }

            return (
              <div className={`mt-2 py-1 text-center rounded text-[10px] font-black uppercase tracking-widest ${badgeClass}`}>
                {badgeText}
              </div>
            );
          })()}
        </div>
      );
    }
    return null;
  };

  // Helper to render filter dropdown with checkboxes
  const renderFilterDropdown = (columnKey: keyof TableFilters, options: string[]) => {
    if (activeFilterDropdown !== columnKey) return null;
    
    const currentSelection = filters[columnKey];
    const isAllSelected = currentSelection === null;
    
    return (
      <div 
        ref={filterDropdownRef}
        className="absolute top-full right-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden font-sans animate-in fade-in zoom-in-95 duration-100 flex flex-col"
      >
        <div className="p-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between flex-shrink-0">
          <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider">필터 선택</span>
        </div>
        <div className="max-h-64 overflow-y-auto custom-scrollbar p-2 space-y-0.5">
           <label className="flex items-center px-2 py-2 hover:bg-slate-50 rounded-lg cursor-pointer group transition-colors select-none">
              <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors flex-shrink-0 ${isAllSelected ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 bg-white'}`}>
                {isAllSelected && <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
              </div>
              <input 
                type="checkbox" 
                className="hidden"
                checked={isAllSelected}
                onChange={() => toggleSelectAll(columnKey)}
              />
              <span className={`ml-2.5 text-[13px] font-bold ${isAllSelected ? 'text-indigo-900' : 'text-slate-600'}`}>
                (전체 선택)
              </span>
            </label>
            <div className="h-px bg-slate-100 my-1 mx-2"></div>
            {options.map(option => {
               const isSelected = isAllSelected || currentSelection?.includes(option);
               let label = option;
               if (columnKey === 'status') label = option === 'PASS' ? '합격' : '불합격';

               return (
                <label key={option} className="flex items-center px-2 py-2 hover:bg-slate-50 rounded-lg cursor-pointer group transition-colors select-none">
                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors flex-shrink-0 ${isSelected ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 bg-white group-hover:border-indigo-300'}`}>
                    {isSelected && <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                  </div>
                  <input 
                    type="checkbox" 
                    className="hidden"
                    checked={isSelected || false}
                    onChange={() => toggleFilterOption(columnKey, option)}
                  />
                  <span className={`ml-2.5 text-[13px] font-medium truncate ${isSelected ? 'text-slate-900' : 'text-slate-500'}`}>
                    {label}
                  </span>
                </label>
               );
            })}
        </div>
      </div>
    );
  };

  return (
    <Layout onUploadClick={() => setIsUploadModalOpen(true)}>
      <div className="grid grid-cols-1 lg:grid-cols-6 gap-6" ref={resizeRef}>
        {/* Left Sidebar */}
        <aside className="lg:col-span-1 space-y-6">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-black flex items-center gap-2 text-slate-800 mb-4 px-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              대학교 목록
            </h2>
            <div className="relative mb-4">
              <input 
                type="text" 
                placeholder="대학 검색..." 
                className="w-full text-[13px] px-10 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold transition-all focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                value={uniSearchTerm}
                onChange={(e) => setUniSearchTerm(e.target.value)}
              />
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 absolute left-3.5 top-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <div className="space-y-1 max-h-[520px] overflow-y-auto pr-2 custom-scrollbar">
              {filteredUniversities.length === 0 ? (
                <p className="text-center py-10 text-xs text-slate-400 font-bold italic">검색 결과 없음</p>
              ) : filteredUniversities.map(uni => (
                <button
                  key={uni}
                  onClick={() => setSelectedUniversity(uni)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl text-[15px] transition-all duration-200 ${
                    selectedUniversity === uni 
                      ? 'bg-indigo-600 text-white font-black shadow-lg translate-x-1' 
                      : 'text-slate-600 hover:bg-slate-50 font-bold'
                  }`}
                >
                  {uni}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div 
            style={{ height: chartSectionHeight }}
            className="flex flex-col gap-6 transition-[height] duration-75 ease-out"
          >
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 flex-shrink-0">
              <div className="bg-white py-3.5 px-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center">
                <p className="text-sm text-slate-500 font-black uppercase tracking-wide">지원 표본 건수</p>
                <p className="text-2xl font-black text-slate-900 mt-0.5">{stats.total} <span className="text-xs font-bold text-slate-300">건</span></p>
              </div>
              <div className="bg-white py-3.5 px-6 rounded-2xl shadow-sm border border-slate-200 border-l-4 border-l-blue-500 flex flex-col justify-center">
                <p className="text-sm text-blue-600 font-black uppercase tracking-wide">1단계 합격 건수</p>
                <p className="text-2xl font-black text-blue-600 mt-0.5">{stats.stage1PassCount}<span className="text-xs font-bold opacity-60">건</span></p>
              </div>
              <div className="bg-white py-3.5 px-6 rounded-2xl shadow-sm border border-slate-200 border-l-4 border-l-emerald-500 flex flex-col justify-center">
                <p className="text-sm text-emerald-600 font-black uppercase tracking-wide">최종 합격 건수</p>
                <p className="text-2xl font-black text-emerald-600 mt-0.5">{stats.passCount}<span className="text-xs font-bold opacity-60">건</span></p>
              </div>
              <div className="bg-white py-3.5 px-6 rounded-2xl shadow-sm border border-slate-200 border-l-4 border-l-indigo-500 flex flex-col justify-center">
                <p className="text-sm text-indigo-600 font-black uppercase tracking-wide">합격자 평균 등급</p>
                <p className="text-2xl font-black text-indigo-600 mt-0.5">{stats.avgPassGpa} <span className="text-xs font-bold opacity-60">등급</span></p>
              </div>
            </div>

            {/* Scatter Chart */}
            <div className="bg-white p-7 rounded-3xl shadow-sm border border-slate-200 flex-1 flex flex-col min-h-0">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 flex-shrink-0">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-black text-slate-800 tracking-tight italic">
                      {selectedUniversity} <span className="text-indigo-600">{selectedMajor === '전체' ? '입결 분포' : `${selectedMajor} 분포`}</span>
                    </h2>
                    {admissionUrl && (
                      <a 
                        href={admissionUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-slate-100 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border border-slate-200 hover:border-indigo-100"
                        title="입학처 홈페이지 새 탭 열기"
                      >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        입학처
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex gap-6 bg-slate-50 px-5 py-2.5 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200"></span><span className="text-sm font-black text-slate-600">최종합격</span></div>
                  <div className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded-full bg-blue-500 shadow-sm shadow-blue-200"></span><span className="text-sm font-black text-slate-600">1단계 합격</span></div>
                  <div className="flex items-center gap-2">
                    <svg className="w-3.5 h-3.5 text-rose-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                    <span className="text-sm font-black text-slate-600">불합격</span>
                  </div>
                </div>
              </div>

              {/* Filters Area */}
              <div className="mb-4 flex-shrink-0 flex flex-col gap-3">
                {/* 0. Cohort Filters */}
                {availableCohorts.length > 1 && (
                  <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto pr-2 custom-scrollbar pb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-400 self-center mr-2 px-1">기수:</span>
                    {availableCohorts.map(cohort => (
                      <button
                        key={cohort}
                        onClick={() => setSelectedCohort(cohort)}
                        className={`px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all border ${
                          selectedCohort === cohort 
                            ? 'bg-slate-700 text-white border-slate-700 shadow-md' 
                            : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-slate-400 hover:text-slate-700'
                        }`}
                      >
                        {cohort}
                      </button>
                    ))}
                  </div>
                )}

                {/* 1. Major Filters */}
                <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto pr-2 custom-scrollbar">
                  {availableMajors.map(major => (
                    <button
                      key={major}
                      onClick={() => setSelectedMajor(major)}
                      className={`px-4 py-2 rounded-xl text-[13px] font-black transition-all border-2 ${
                        selectedMajor === major 
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-100' 
                          : 'bg-white text-slate-500 border-slate-100 hover:border-indigo-300 hover:text-indigo-600'
                      }`}
                    >
                      {major}
                    </button>
                  ))}
                </div>

                {/* 2. Admission Detail Filters (Intersection Logic) */}
                {availableAdmissionDetails.length > 1 && (
                   <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto pr-2 custom-scrollbar pt-2 border-t border-slate-100">
                    <span className="text-xs font-bold text-slate-400 self-center mr-2 px-1">세부유형:</span>
                    {availableAdmissionDetails.map(detail => (
                      <button
                        key={detail}
                        onClick={() => setSelectedAdmissionDetail(detail)}
                        className={`px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all border ${
                          selectedAdmissionDetail === detail 
                            ? 'bg-slate-700 text-white border-slate-700 shadow-md' 
                            : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-slate-400 hover:text-slate-700'
                        }`}
                      >
                        {detail}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex-1 min-h-0 bg-slate-50/50 rounded-2xl p-4 border border-slate-100">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={true} horizontal={false} stroke="#e2e8f0" />
                    <XAxis 
                      type="number" 
                      dataKey="gpa" 
                      domain={[0.5, 9.5]} 
                      ticks={[1, 2, 3, 4, 5, 6, 7, 8, 9]}
                      tick={{ fontSize: 14, fill: '#64748b', fontWeight: 900 }}
                      stroke="#cbd5e1"
                    />
                    <YAxis type="number" dataKey="jitterY" domain={[0, 30]} hide />
                    <ZAxis type="number" range={[350, 350]} />
                    <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '4 4' }} />
                    <Scatter 
                      data={chartData} 
                      onClick={handlePointClick} 
                      cursor="pointer"
                      shape={<CustomScatterShape />}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div 
            onMouseDown={startResizing}
            className="h-6 -my-3 flex items-center justify-center cursor-row-resize z-20 relative group"
          >
            <div className="w-48 h-1.5 bg-slate-200 rounded-full group-hover:bg-indigo-300 transition-colors"></div>
          </div>

          {/* Detailed Table Section - Excel Style Filtering */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col min-h-[500px]">
            <div className="px-8 py-5 border-b border-slate-100 flex flex-col 2xl:flex-row justify-between items-center bg-slate-50/40 gap-6 flex-shrink-0">
              <div className="flex flex-col sm:flex-row items-center gap-4 w-full 2xl:w-auto justify-between 2xl:justify-start">
                <div className="flex items-center gap-4">
                  <div className="w-1.5 h-6 bg-indigo-600 rounded-full shadow-sm"></div>
                  <h3 className="font-black text-slate-800 tracking-tight text-lg">상세 지원 기록</h3>
                  <span className="text-xs font-bold text-slate-400 bg-white px-2.5 py-0.5 rounded-full border border-slate-200 ml-2">
                    {tableData.length}건
                  </span>
                </div>
              </div>

              <div className="relative w-full 2xl:w-[350px]">
                <input 
                  type="text" 
                  placeholder="통합 검색 (이름, 학과 등)..." 
                  className="w-full text-sm px-10 py-3 bg-white border border-slate-200 rounded-2xl outline-none font-bold transition-all shadow-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 absolute left-4 top-3.5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            
            <div className="overflow-auto flex-1 custom-scrollbar">
              <table className="w-full text-left border-collapse table-fixed">
                <thead className="text-[12px] text-slate-400 uppercase tracking-[0.2em] bg-slate-50/80 border-b sticky top-0 z-40">
                  <tr>
                    <th className="px-3 py-3 font-black w-[8%] cursor-pointer hover:bg-slate-100/50 transition-colors group select-none relative">
                      <div className="flex items-center justify-between">
                         <div className="flex items-center gap-1.5" onClick={() => handleSort('cohort')}>
                          기수 <SortIcon columnKey="cohort" />
                        </div>
                        <FilterIcon columnKey="cohort" active={filters.cohort !== null} />
                      </div>
                      {renderFilterDropdown('cohort', filterOptions.cohort)}
                    </th>
                    <th 
                      className="px-3 py-3 font-black w-[15%] cursor-pointer hover:bg-slate-100/50 transition-colors group select-none relative"
                      onClick={() => handleSort('university')} 
                    >
                      <div className="flex items-center gap-1.5">
                        지원 대학 <SortIcon columnKey="university" />
                      </div>
                    </th>
                    <th className="px-3 py-3 font-black w-[22%] cursor-pointer hover:bg-slate-100/50 transition-colors group select-none relative">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5" onClick={() => handleSort('major')}>
                          모집단위 (인원) <SortIcon columnKey="major" />
                        </div>
                        <FilterIcon columnKey="major" active={filters.major !== null} />
                      </div>
                      {renderFilterDropdown('major', filterOptions.major)}
                    </th>
                    <th className="px-3 py-3 font-black w-[13%] cursor-pointer hover:bg-slate-100/50 transition-colors group select-none relative">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5" onClick={() => handleSort('admissionType')}>
                          전형유형 <SortIcon columnKey="admissionType" />
                        </div>
                        <FilterIcon columnKey="admissionType" active={filters.admissionType !== null} />
                      </div>
                      {renderFilterDropdown('admissionType', filterOptions.admissionType)}
                    </th>
                    <th className="px-3 py-3 font-black w-[15%] cursor-pointer hover:bg-slate-100/50 transition-colors group select-none relative">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          세부유형
                        </div>
                        <FilterIcon columnKey="admissionDetail" active={filters.admissionDetail !== null} />
                      </div>
                      {renderFilterDropdown('admissionDetail', filterOptions.admissionDetail)}
                    </th>
                    <th 
                      onClick={() => handleSort('gpa')}
                      className="px-3 py-3 font-black text-center w-[10%] cursor-pointer hover:bg-slate-100/50 transition-colors group select-none"
                    >
                      <div className="flex items-center justify-center gap-1.5">
                        내신 <SortIcon columnKey="gpa" />
                      </div>
                    </th>
                    <th className="px-3 py-3 font-black text-center w-[10%] cursor-pointer hover:bg-slate-100/50 transition-colors group select-none relative">
                      <div className="flex items-center justify-between pl-4">
                         <div className="flex items-center gap-1.5 mx-auto" onClick={() => handleSort('stage1')}>
                          1단계 <SortIcon columnKey="stage1" />
                        </div>
                        <FilterIcon columnKey="stage1" active={filters.stage1 !== null} />
                      </div>
                      {renderFilterDropdown('stage1', filterOptions.stage1)}
                    </th>
                    <th className="px-3 py-3 font-black text-center w-[7%] cursor-pointer hover:bg-slate-100/50 transition-colors group select-none relative">
                      <div className="flex items-center justify-between pl-2">
                        <div className="flex items-center gap-1.5 mx-auto" onClick={() => handleSort('status')}>
                          최종 <SortIcon columnKey="status" />
                        </div>
                        <FilterIcon columnKey="status" active={filters.status !== null} />
                      </div>
                      {renderFilterDropdown('status', filterOptions.status)}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {tableData.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-3 py-40 text-center text-slate-300 font-black italic text-2xl uppercase">No Data Found</td>
                    </tr>
                  ) : tableData.map((student) => (
                    <tr 
                      key={student.id} 
                      className="group hover:bg-indigo-50/30 transition-all cursor-pointer border-l-4 border-l-transparent hover:border-l-indigo-600" 
                      onClick={() => setSelectedStudent(student)}
                    >
                      <td className="px-3 py-3 font-bold text-slate-500 text-[13px]">
                        {student.cohort}
                      </td>
                      <td className="px-3 py-3 font-black text-slate-900 text-[15px] whitespace-nowrap overflow-hidden text-ellipsis">
                        {student.university}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-baseline gap-2 overflow-hidden">
                          <span className="font-bold text-slate-800 text-[15px] truncate">{student.major}</span>
                          <span className="text-[11px] text-indigo-500 font-black bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 flex-shrink-0">
                            {student.quota}명
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className="px-2.5 py-1 bg-slate-100 rounded text-[11px] font-black text-slate-600 tracking-wider inline-block shadow-sm border border-slate-200 whitespace-nowrap overflow-hidden text-ellipsis">
                          {student.admissionType}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span className="text-[13px] font-semibold text-slate-500 truncate block italic">{student.admissionDetail}</span>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className="px-3 py-1 bg-slate-900 text-white rounded-lg font-black text-[14px] shadow-sm block mx-auto w-fit">
                          {student.gpa}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className={`px-2.5 py-1 rounded text-[11px] font-black border ${
                          student.stage1.includes('불합격') ? 'bg-rose-50 text-rose-600 border-rose-100' : 
                          student.stage1.includes('합격') ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                          student.stage1 === '-' ? 'bg-slate-50 text-slate-400 border-slate-100' : 'bg-slate-50 text-slate-400 border-slate-100'
                        }`}>
                          {student.stage1}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className={`px-2.5 py-1 rounded text-[11px] font-black border ${
                          student.status === 'PASS' 
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                          : 'bg-rose-50 text-rose-600 border-rose-100'
                        }`}>
                          {student.status === 'PASS' ? '합격' : '불합격'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      {selectedStudent && <StudentDetails student={selectedStudent} allData={admissionData} onClose={() => setSelectedStudent(null)} />}
      {isUploadModalOpen && <DataUploadModal onUpload={handleDataUpload} onClose={() => setIsUploadModalOpen(false)} />}
    </Layout>
  );
};

export default App;
