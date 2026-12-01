export const domesticSources = {
  'joongang-subject-2026': {
    title: '중앙일보 · 2026 국내 학문분야 평가',
    url: 'https://www.joongang.co.kr/article/25480928',
    kind: 'publisher', access: '본문·최우수 대학 표·평가분야 표 확인', publishedOn: '2026-11-23',
    limitation: '한국 대학의 9개 학문분야 평가입니다. 최우수는 평가 대상 상위 10%, 우수는 상위 30%까지이며 등급 내 숫자 순위는 공개하지 않았습니다. 결합분야의 등급을 개별 학과 순위로 해석하지 않습니다.',
  },
  'joongang-semiconductor-2026': {
    title: '중앙일보 · 국내 31개 대학 반도체 평가·인재 선호도',
    url: 'https://www.joongang.co.kr/article/25481701',
    kind: 'publisher', access: '웹본문 확인', publishedOn: '2026-11-25',
    limitation: '반도체 연구·교육 등급과 기업 인사담당자 인재 선호도 순위는 서로 다른 결과입니다. 선호도는 보도된 상위 3개교만 수록합니다.',
  },
  'joongang-arts-2026': {
    title: '중앙일보 · 2026 예술계 졸업생 사회적 영향력',
    url: 'https://www.joongang.co.kr/article/25481311',
    kind: 'publisher', access: '웹본문 확인', publishedOn: '2026-11-24',
    limitation: '인물정보DB에 학부 학력을 등록한 예술계 활동 인물 기준입니다. 본문에 명시된 예술 분야 1~3위만 수록합니다. 예술계 전체 지표이지 미술·음악·연기 학과별 평가가 아니며 한예종·전문대 등을 포함한 예술학교 전수 순위도 아닙니다.',
  },
  'joongang-arts-2025': {
    title: '중앙일보 · 2025 예술계 졸업생 사회적 영향력',
    url: 'https://www.joongang.co.kr/article/25385128',
    kind: 'publisher', access: '웹본문 확인', publishedOn: '2025-11-26',
    limitation: '예술계 활동 졸업생의 인물정보DB 집계입니다. 명시된 홍익·조선·동국·단국·계명대의 순위만 수록합니다. 누락된 위치를 재번호화하지 않습니다. 2026 결과와 별도이며 학과별 교육력·입결 순위가 아닙니다.',
  },
  'dailyvet-admissions-2026': {
    title: '데일리벳 · 전국 수의대 10개교 2026 정시 경쟁률',
    url: 'https://www.dailyvet.co.kr/news/college/270015',
    kind: 'news', access: '본문·2022~2026 대학별 경쟁률 표 확인', publishedOn: '2026-01-20',
    limitation: '첨부 표의 2026 정시 전체전형 경쟁률을 그대로 수록했습니다. 대학별 일반·지역인재 등의 합계이며 모집군·정원·전형 차이에 영향을 받습니다. 경쟁률 정렬이지 교육력·연구력·입결·명성 순위가 아닙니다.',
  },
  'seoularts-admissions-2026': {
    title: '서울예술대학교 · 2026 수시 전공별 지원 현황',
    url: 'https://www.seoularts.ac.kr/web/cop/bbsWeb/selectBoardDetail.do?bbsId=BBSMSTR_000000000652&nttId=240424',
    kind: 'university', access: '공식 웹본문 확인', publishedOn: null,
    limitation: '보컬·연기 성별 경쟁률, 실용무용·영화 경쟁률의 공식 발표입니다. 성별 수치를 합산하거나 학부 전체로 바꾸지 않습니다. 한 대학의 공개 지표이며 대학 간 순위가 아닙니다. 전문학사 입시를 다른 학교의 학사·예술사 입시와 합쳐 순위화하지 않습니다.',
  },
};

const campus = { korea: '서울', yonsei: '서울', hanyang: '서울' };
const majorUniversities = ['korea', 'snu', 'skku', 'yonsei', 'hanyang'];
const institutes = ['gist', 'kaist', 'postech', 'unist'];
function academic(id, subject, majorIds, fieldIds, best, other = [], science = false) {
  const upper = [...majorUniversities, ...(science ? institutes : [])]
    .filter(universityId => !best.includes(universityId) && !other.some(e => e.universityId === universityId));
  return {
    id, publisher: '중앙일보', year: 2026, subject, kind: 'academic', scope: 'combined',
    majorIds, fieldIds, referenceMajorIds: [],
    sourceId: 'joongang-subject-2026',
    note: '국내 학문분야 전체의 등급 평가 · 개별 학과의 독립 순위 아님 · 등급 내 가나다순',
    entries: [
      ...best.map(universityId => ({ universityId, grade: '최우수', label: '평가 대상 상위 10%', campus: campus[universityId] })),
      ...other,
      ...upper.map(universityId => ({ universityId, grade: '우수 이상', label: '본문의 전 분야 우수 이상 확인', campus: campus[universityId] })),
    ],
  };
}

const artsReferences = [
  'design', 'visual-design', 'industrial-design', 'fashion-design', 'digital-design', 'craft-design', 'animation',
  'fineart', 'painting', 'korean-painting', 'sculpture', 'art-history', 'art-management', 'photography',
  'music', 'piano', 'orchestral-music', 'vocal-music', 'composition', 'korean-music', 'practical-music',
  'theater', 'performing-arts', 'acting', 'theater-directing', 'playwriting', 'stage-design', 'dance',
  'film', 'cultural-contents', 'broadcast-production', 'webtoon',
];
function artsImpact(year, entries) {
  return {
    id: `arts-impact-${year}`, publisher: '중앙일보', year, subject: '예술계 졸업생 사회적 영향력',
    kind: 'influence', scope: 'broad-field', majorIds: [], fieldIds: ['arts', 'fine-arts', 'music'],
    referenceMajorIds: artsReferences, sourceId: `joongang-arts-${year}`,
    note: '예술계 전체의 국내 활동 졸업생 지표 · 선택 학과의 순위 아님 · 보도된 위치만 표시',
    entries: entries.map(([universityId, domesticRank, value]) => ({ universityId, domesticRank, value, label: value ? `DB 집계 ${value}명` : '예술 분야 · 원문 명시 순위' })),
  };
}

function seoulartsMetric(id, subject, majorIds, fieldIds, valueText, label) {
  return {
    id, publisher: '서울예술대학교', year: 2026, subject, kind: 'admissions', scope: 'subject',
    majorIds, fieldIds, referenceMajorIds: [], sourceId: 'seoularts-admissions-2026',
    note: '공식 전공별 수시 지원 현황 · 한 대학의 지표이며 대학 간 순위 아님',
    entries: [{ universityId: 'seoularts', valueText, label, campus: '안산' }],
  };
}

export const domesticRankingGroups = [
  academic('humanities-2026', '인문학', ['philosophy', 'history', 'archaeology', 'literature', 'english', 'chinese', 'japanese', 'french', 'german', 'russian', 'spanish', 'modern-languages', 'linguistics'], ['humanities'],
    ['korea', 'dongguk', 'pusan', 'snu', 'hanyang'], [{ universityId: 'chonnam', grade: '우수', label: '본문 명시 등급' }]),
  academic('social-2026', '사회과학', ['social', 'political-science', 'social-work', 'public-administration', 'journalism'], ['social-sciences'],
    ['korea', 'snu', 'skku', 'yonsei', 'hanyang']),
  academic('business-2026', '경영경제', ['business', 'economics', 'trade', 'tourism'], ['business'],
    ['korea', 'snu', 'skku', 'yonsei', 'hanyang'], [
      { universityId: 'pusan', grade: '우수', label: '본문 명시 등급' },
      { universityId: 'chonnam', grade: '우수', label: '본문 명시 등급' },
    ]),
  academic('computing-2026', '전자·컴퓨터', ['electrical', 'cs', 'ai', 'semiconductor-engineering'], ['engineering', 'computing'],
    ['kyunghee', 'skku', 'yonsei', 'kaist', 'postech'], [
      { universityId: 'pusan', grade: '우수', label: '본문 명시 등급' },
      { universityId: 'kyungpook', grade: '우수', label: '본문 명시 등급' },
    ], true),
  academic('construction-2026', '건설·시스템', ['architectural-engineering', 'civil', 'industrial-engineering'], ['engineering', 'architecture'],
    ['korea', 'skku', 'gist', 'postech'], [], true),
  academic('mechanical-2026', '기계·모빌리티', ['mechanical', 'aerospace', 'automotive'], ['engineering'],
    ['korea', 'skku', 'hanyang', 'postech'], [], true),
  academic('materials-2026', '재료·화공', ['materials', 'chemical-engineering', 'energy-engineering'], ['engineering'],
    ['korea', 'skku', 'hanyang', 'postech', 'unist'], [], true),
  academic('math-2026', '수학물리', ['mathematics', 'physics', 'earth-science', 'astronomy'], ['science'],
    ['korea', 'yonsei', 'ewha', 'kaist', 'postech'], [{ universityId: 'kyungpook', grade: '우수', label: '본문 명시 등급' }], true),
  academic('biology-2026', '생명·화학', ['chemistry', 'biology', 'agriculture', 'forestry'], ['science', 'agriculture', 'life-sciences'],
    ['skku', 'yonsei', 'gist', 'kaist', 'postech'], [], true),
  {
    id: 'semiconductor-2026', publisher: '중앙일보', year: 2026, subject: '반도체 연구·교육 평가',
    kind: 'academic', scope: 'subject', majorIds: ['semiconductor-engineering'], fieldIds: ['engineering'], referenceMajorIds: [],
    sourceId: 'joongang-semiconductor-2026', note: '국내 31개 대학 평가 · 최우수 상위 10%, 우수 상위 30% · 등급 내 숫자 순위 미공표',
    entries: [
      ...['skku', 'yonsei', 'unist'].map(universityId => ({ universityId, grade: '최우수', label: '국내 평가 대상 상위 10%', campus: campus[universityId] })),
      ...['korea', 'snu', 'hanyang', 'dgist', 'kaist', 'postech'].map(universityId => ({ universityId, grade: '우수', label: '국내 평가 대상 상위 30%', campus: campus[universityId] })),
    ],
  },
  {
    id: 'semiconductor-preference-2026', publisher: '중앙일보', year: 2026, subject: '반도체 인재 기업 선호도',
    kind: 'influence', scope: 'subject', majorIds: ['semiconductor-engineering'], fieldIds: [], referenceMajorIds: [],
    sourceId: 'joongang-semiconductor-2026', note: '기업 인사담당자 조사 · 보도된 국내 1~3위 · 연구·교육 등급과 별도',
    entries: [['kaist', '1'], ['postech', '2'], ['snu', '3']].map(([universityId, domesticRank]) => ({ universityId, domesticRank, label: '기업 인사담당자 선호도' })),
  },
  artsImpact(2026, [['snu', '1'], ['hongik', '2'], ['ewha', '3']]),
  artsImpact(2025, [['hongik', '2', 690], ['chosun', '9'], ['dongguk', '12', 94], ['dankook', '13', 83], ['keimyung', '18', 59]]),
  {
    id: 'veterinary-admissions-2026', publisher: '데일리벳', year: 2026, subject: '전국 수의대 정시 경쟁률',
    kind: 'admissions', scope: 'subject', majorIds: ['veterinary'], fieldIds: ['veterinary'],
    referenceMajorIds: ['veterinary-biomedicine', 'animal-clinical-science'],
    sourceId: 'dailyvet-admissions-2026',
    note: '전국 수의대 10개교 · 정시 전체전형 경쟁률 내림차순 · 모집군·전형 차이 있음 · 교육력·입결 순위 아님',
    entries: [
      ['kangwon', 8.8], ['konkuk', 5.96], ['kyungpook', 11.33], ['gyeongsang', 9.45], ['snu', 3.61],
      ['chungnam', 6.35], ['chungbuk', 10.29], ['chonnam', 6], ['jeonbuk', 6.06], ['jeju', 29.4],
    ].map(([universityId, value]) => ({ universityId, value, label: '정시 전체전형 · 지원/모집' })),
  },
  seoulartsMetric('seoularts-vocal-2026', '실용음악 보컬 수시 경쟁률', ['practical-music'], ['music'], '여 391.7 · 남 243.7:1', '보컬 성별 모집 · 전문학사'),
  seoulartsMetric('seoularts-acting-2026', '연기 수시 경쟁률', ['theater', 'acting'], ['music'], '여 147.4 · 남 94.4:1', '연기 성별 모집 · 전문학사'),
  seoulartsMetric('seoularts-dance-2026', '실용무용 수시 경쟁률', ['dance'], ['music'], '89:1', '실용무용 · 전문학사'),
  seoulartsMetric('seoularts-film-2026', '영화 수시 경쟁률', ['film'], ['media'], '56.7:1', '영화 · 전문학사'),
];
