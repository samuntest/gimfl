
import { StudentAdmissionData } from './types';

const universities = [
  '서울대학교', '연세대학교', '고려대학교', '서강대학교', '성균관대학교', 
  '한양대학교', '중앙대학교', '경희대학교', '한국외국어대학교', '서울시립대학교',
  '이화여자대학교', '건국대학교', '동국대학교', '홍익대학교', '국민대학교',
  '숭실대학교', '세종대학교', '단국대학교', '아주대학교', '인하대학교',
  '가천대학교', '경기대학교', '광운대학교', '명지대학교', '상명대학교',
  '가톨릭대학교', '서울여자대학교', '성신여자대학교', '동덕여자대학교', '숙명여자대학교'
];

export const UNIVERSITY_URLS: Record<string, string> = {
  // 서울 주요 대학
  '서울대학교': 'https://admission.snu.ac.kr',
  '연세대학교': 'https://admission.yonsei.ac.kr',
  '고려대학교': 'https://oku.korea.ac.kr',
  '서강대학교': 'https://admission.sogang.ac.kr',
  '성균관대학교': 'https://admission.skku.edu',
  '한양대학교': 'https://go.hanyang.ac.kr',
  '중앙대학교': 'https://admission.cau.ac.kr',
  '경희대학교': 'https://iphak.khu.ac.kr',
  '한국외국어대학교': 'https://adms.hufs.ac.kr',
  '서울시립대학교': 'https://admission.uos.ac.kr',
  '이화여자대학교': 'https://admission.ewha.ac.kr',
  '건국대학교': 'https://enter.konkuk.ac.kr',
  '동국대학교': 'https://ipsi.dongguk.edu',
  '홍익대학교': 'https://admission.hongik.ac.kr',
  '국민대학교': 'https://admission.kookmin.ac.kr',
  '숭실대학교': 'https://iphak.ssu.ac.kr',
  '세종대학교': 'https://ipsi.sejong.ac.kr',
  '광운대학교': 'https://iphak.kw.ac.kr',
  '명지대학교': 'https://iphak.mju.ac.kr',
  '상명대학교': 'https://admission.smu.ac.kr',
  '숙명여자대학교': 'https://admission.sookmyung.ac.kr',
  '성신여자대학교': 'https://ipsi.sungshin.ac.kr',
  '서울여자대학교': 'https://admission.swu.ac.kr',
  '동덕여자대학교': 'https://ipsi.dongduk.ac.kr',
  '덕성여자대학교': 'https://enter.duksung.ac.kr',
  '한성대학교': 'https://enter.hansung.ac.kr',
  '서경대학교': 'https://go.skuniv.ac.kr',
  '삼육대학교': 'https://ipsi.syu.ac.kr',
  '가톨릭대학교': 'https://ipsi.catholic.ac.kr',

  // 수도권/경기/인천
  '가천대학교': 'https://admission.gachon.ac.kr',
  '단국대학교': 'https://ipsi.dankook.ac.kr',
  '아주대학교': 'https://www.iajou.ac.kr',
  '인하대학교': 'https://admission.inha.ac.kr',
  '경기대학교': 'https://enter.kyonggi.ac.kr',
  '인천대학교': 'https://admission.inu.ac.kr',
  '한국항공대학교': 'https://ibhak.kau.ac.kr',
  '한국공학대학교': 'https://iphak.tukorea.ac.kr',
  '한양대학교(ERICA)': 'https://goerica.hanyang.ac.kr',
  '강남대학교': 'https://admission.kangnam.ac.kr',
  '수원대학교': 'https://ipsi.suwon.ac.kr',
  '용인대학교': 'https://ipsi.yongin.ac.kr',
  '을지대학교': 'https://admission.eulji.ac.kr',
  '차의과학대학교': 'https://admission.cha.ac.kr',
  '한경국립대학교': 'https://ipsi.hknu.ac.kr',
  '한국교통대학교': 'https://www.ut.ac.kr/ipsi.do',
  
  // 지방 거점 국립대 및 주요 대학
  '부산대학교': 'https://go.pusan.ac.kr',
  '경북대학교': 'https://ipsi.knu.ac.kr',
  '전남대학교': 'https://admission.jnu.ac.kr',
  '충남대학교': 'https://ipsi.cnu.ac.kr',
  '충북대학교': 'https://ipsi.chungbuk.ac.kr',
  '전북대학교': 'https://enter.jbnu.ac.kr',
  '강원대학교': 'https://www.kangwon.ac.kr/admission',
  '경상국립대학교': 'https://new.gnu.ac.kr/ad/main.do',
  '제주대학교': 'https://ibsi.jejunu.ac.kr',
  '부경대학교': 'https://iphak.pknu.ac.kr',
  '영남대학교': 'https://enter.yu.ac.kr',
  '계명대학교': 'https://www.gokmu.ac.kr',
  '동아대학교': 'https://ent.donga.ac.kr',
  '조선대학교': 'https://ibsi.chosun.ac.kr',
  '원광대학교': 'https://ipsi.wku.ac.kr',
  '울산대학교': 'https://enter.ulsan.ac.kr',

  // 이공계 특성화 대학
  'KAIST': 'https://admission.kaist.ac.kr',
  '한국과학기술원': 'https://admission.kaist.ac.kr',
  'POSTECH': 'https://adm-u.postech.ac.kr',
  '포항공과대학교': 'https://adm-u.postech.ac.kr',
  'GIST': 'https://www.gist.ac.kr/uadm',
  '광주과학기술원': 'https://www.gist.ac.kr/uadm',
  'DGIST': 'https://www.dgist.ac.kr/adm',
  '대구경북과학기술원': 'https://www.dgist.ac.kr/adm',
  'UNIST': 'https://adm-u.unist.ac.kr',
  '울산과학기술원': 'https://adm-u.unist.ac.kr',
  'KENTECH': 'https://admission.kentech.ac.kr',
  '한국에너지공과대학교': 'https://admission.kentech.ac.kr',

  // 교육대학
  '서울교육대학교': 'https://admission.snue.ac.kr',
  '경인교육대학교': 'https://sub.ginue.ac.kr/admission',
  '한국교원대학교': 'https://ent.knue.ac.kr'
};

const majors = [
  '경영학과', '컴퓨터공학과', '의예과', '전자공학과', '정치외교학과', 
  '국어국문학과', '생명공학과', '심리학과', '경제학과', '기계공학과',
  '화학공학과', '미디어학부', '행정학과', '통계학과', '사회학과',
  '간호학과', '건축학과', '교육학과', '신소재공학과', '인공지능학과'
];

const admissionTypes = ['학생부종합', '학생부교과', '논술전형'];
const admissionDetails = ['일반전형', '지역균형', '기회균형', '학교장추천', '창의인재', '고른기회'];
const failReasons = ['서류 평가 미흡', '면접 결시', '수능 최저 미충족', '예비 번호 초과', '1단계 불합격', '교과 성적 부족'];

const getRandomGrade = (base: number) => {
  const val = base + (Math.random() * 0.8 - 0.4); // 성적 변동폭을 줄여 일관성 유지
  return Number(Math.max(1, Math.min(9, val)).toFixed(2));
};

const genCsatScore = (baseGrade: number) => {
  // 내신 등급과 어느정도 비례하지만 변동성 있음
  const grade = Math.max(1, Math.min(9, Math.floor(baseGrade + (Math.random() * 3 - 1.5))));
  const percentile = 100 - (grade * 11) + Math.floor(Math.random() * 10);
  const stdScore = 145 - (grade * 12) + Math.floor(Math.random() * 5);
  return { 
    standardScore: Math.max(0, stdScore), 
    percentile: Math.max(0, Math.min(100, percentile)), 
    grade 
  };
};

const generateMockData = (): StudentAdmissionData[] => {
  const data: StudentAdmissionData[] = [];
  const TOTAL_STUDENTS = 80; // 학생 수 증가
  
  for (let i = 0; i < TOTAL_STUDENTS; i++) {
    // 1. 학생 1명의 고유 성적 생성 (변하지 않는 값)
    const studentName = `학생 #${String(i + 1).padStart(3, '0')}`;
    const baseGpa = Number((Math.random() * (5.5 - 1.0) + 1.0).toFixed(2)); // 1.0 ~ 5.5
    // 기수 할당: 17기 또는 18기
    const cohort = Math.random() > 0.4 ? '18기' : '17기';
    const studentNumber = `${cohort}_${studentName}_${baseGpa}`;
    
    // 세부 과목 성적 생성
    const k = getRandomGrade(baseGpa);
    const e = getRandomGrade(baseGpa);
    const m = getRandomGrade(baseGpa);
    const s = getRandomGrade(baseGpa);
    const f = getRandomGrade(baseGpa);
    
    const csatScores = {
      korean: { elective: '언어와매체', ...genCsatScore(baseGpa) },
      math: { elective: '미적분', ...genCsatScore(baseGpa) },
      english: { grade: Math.max(1, Math.min(9, Math.floor(baseGpa + (Math.random() - 0.5)))) },
      history: { grade: 1 },
      social1: { elective: '생활과윤리', ...genCsatScore(baseGpa) },
      social2: { elective: '사회문화', ...genCsatScore(baseGpa) },
    };

    const selfIntro = '주도적인 학습 태도와 뛰어난 문제 해결 능력을 보유함.';

    // 2. 학생 1명당 6개의 원서 접수 (수시 6장)
    // 대학 중복 방지
    const studentUniversities = [...universities].sort(() => 0.5 - Math.random()).slice(0, 6);

    for (let j = 0; j < 6; j++) {
      const uni = studentUniversities[j];
      const major = majors[Math.floor(Math.random() * majors.length)];
      
      // 대학 레벨에 따른 합불 로직 시뮬레이션 (간단하게)
      let threshold = 3.0;
      if (['서울대학교', '연세대학교', '가톨릭대학교', '의예과'].includes(uni)) threshold = 1.5;
      else if (['고려대학교', '성균관대학교', '서강대학교', '한양대학교'].includes(uni)) threshold = 2.2;
      else if (['중앙대학교', '경희대학교', '한국외국어대학교', '서울시립대학교', '이화여자대학교'].includes(uni)) threshold = 2.5;
      else if (['건국대학교', '동국대학교', '홍익대학교', '숙명여자대학교'].includes(uni)) threshold = 2.8;
      else if (['국민대학교', '숭실대학교', '세종대학교', '단국대학교', '아주대학교', '인하대학교'].includes(uni)) threshold = 3.2;
      else threshold = 3.8;
      
      // 학과 보정
      if (major === '의예과') threshold = 1.1;
      if (major === '컴퓨터공학과' || major === '인공지능학과') threshold -= 0.3;

      // 합불 결정
      const isPass = baseGpa <= (threshold + Math.random() * 0.6); 
      const status = isPass ? 'PASS' : 'FAIL';
      
      // 1단계 결과 및 불합격 사유
      let stage1 = '-';
      let rejectionReason = '';

      if (status === 'PASS') {
        stage1 = '합격';
      } else {
        stage1 = Math.random() > 0.6 ? '합격' : '불합격';
        // Mock data 불합격 사유 생성
        rejectionReason = failReasons[Math.floor(Math.random() * failReasons.length)];
        if (stage1 === '불합격') rejectionReason = '1단계 불합격'; // 논리적 일관성
      }

      data.push({
        id: `2026-${i}-${j}`, // 고유 ID
        studentNumber,        // 학생 식별자 (공유됨)
        studentName,          // 학생 이름
        cohort,               // 기수 정보
        university: uni,
        admissionType: admissionTypes[Math.floor(Math.random() * admissionTypes.length)],
        admissionDetail: admissionDetails[Math.floor(Math.random() * admissionDetails.length)],
        major,
        status,
        quota: String(Math.floor(Math.random() * 20) + 5),
        stage1,
        rejectionReason: status === 'FAIL' ? rejectionReason : undefined,
        
        // 성적 정보 (학생별 동일)
        gpa: baseGpa,
        gpaCore: Number(((k + e + m + s) / 4).toFixed(2)),
        gpaKorean: k,
        gpaEnglish: e,
        gpaMath: m,
        gpaSocial: s,
        gpaForeign: f,

        csatKorean: csatScores.korean,
        csatMath: csatScores.math,
        csatEnglish: csatScores.english,
        csatHistory: csatScores.history,
        csatSocial1: csatScores.social1,
        csatSocial2: csatScores.social2,

        selfIntroSummary: selfIntro
      });
    }
  }
  return data;
};

export const MOCK_ADMISSION_DATA = generateMockData();
export const UNIVERSITIES = universities;
