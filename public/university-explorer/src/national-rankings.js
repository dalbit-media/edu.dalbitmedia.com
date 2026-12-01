export const nationalRankingSources = {
  results: {
    title: '2026 중앙일보 대학 종합평가 · 공표 결과',
    url: 'https://www.joongang.co.kr/article/25481319',
    tableUrl: 'https://pds.joongang.co.kr/news/component/htmlphoto_mmdata/202611/24/040698b7-9e3b-49cc-96c1-517252355a40.jpg',
    componentsUrl: 'https://pds.joongang.co.kr/news/component/htmlphoto_mmdata/202611/24/1aa78b1d-91d5-428c-b837-96dad7ad6286.jpg',
    kind: 'publisher', publishedOn: '2026-11-24', access: '본문·종합표·부문별 TOP5 원표 직접 확인',
    limitation: '55개 종합대 평가 중 공개 종합표 30개 레코드와 부문별 TOP5만 수집. 원표의 캠퍼스·공동순위·정수 점수를 유지하며 나머지 학교나 부문 점수를 추정하지 않음. 이공계 특성화대는 종합평가와 분리.',
  },
  methodology: {
    title: '2026 중앙일보 대학평가 · 32개 지표와 배점',
    url: 'https://www.joongang.co.kr/article/25481316',
    kind: 'publisher', publishedOn: '2026-11-24', access: '평가기관 방법론 본문 직접 확인',
    limitation: '연구 80·교육여건 55·학생성과 75·평판 30점, 총 240점. 표준화한 점수를 정수로 반올림하고 공동순위 적용. 언론사 방법론이며 국가 공식 순위나 전국민 합의가 아님.',
  },
  seoulPreference: {
    title: '2026 서울 사립대·지역거점국립대 선택 설문',
    url: 'https://www.joongang.co.kr/article/25481703',
    kind: 'publisher', publishedOn: '2026-11-25', access: '설문 보도 본문 직접 확인',
    limitation: '고교생·학부모 1,500명 조사. 지역거점국립대 정부 지원 확대 조건에서 서울 사립대 선택 50.3%, 지역거점국립대 49.7%. 실제 등록 선택이나 개별 대학의 순위가 아니며 서울 소재 가산점의 근거로 사용하지 않음.',
  },
  benchmark: {
    title: 'U.S. News 2026 Best Colleges 방법론 · 개념 참고',
    url: 'https://www.usnews.com/media/ai/education/2026BC-methodology',
    kind: 'publisher', publishedOn: '2025-09-08', access: '공식 문서 검색 인덱스 확인 · 직접 본문 요청 시간 초과',
    limitation: '학생성과·자원·평판·연구를 보는 접근만 참고. 미국의 졸업률·Pell·대출·소득 지표와 가중치를 한국 자료에 복제하거나 U.S. News 산식이라고 주장하지 않음.',
  },
};

export const nationalRankingMethod = {
  year: 2026, assessed: 55, publishedRecords: 30, maximum: 240, respondents: 2400,
  components: [
    { id: 'research', label: '교수연구', indicators: 10, maximum: 80 },
    { id: 'education', label: '교육여건', indicators: 8, maximum: 55 },
    { id: 'outcomes', label: '학생성과', indicators: 10, maximum: 75 },
    { id: 'reputation', label: '평판도', indicators: 4, maximum: 30 },
  ],
};

export const separateAssessmentIds = ['kaist', 'postech', 'gist', 'unist', 'dgist'];

export const nationalUniversityGroups = [
  { id: 'general', label: '일반·종합대학' },
  { id: 'specialized', label: '특성화 대학' },
  { id: 'other', label: '전문·원격 등' },
];

const specializedFocus = new Map([
  ...separateAssessmentIds.map(id => [id, '과학기술 특성화']),
  ['kentech', '에너지공학 특성화'],
  ['knue', '교원양성 특성화'],
  ['karts', '예술 특성화'],
  ['knsu', '체육 특성화'],
  ['knuh', '문화유산 특성화'],
  ['kmou', '해양 특성화'],
  ['mokpo-maritime', '해양 특성화'],
]);

export function getNationalUniversityGroup(university) {
  const focus = specializedFocus.get(university.id);
  if (focus || university.kind === '교육대학') {
    return { id: 'specialized', reason: focus || '공시 학교종류: 교육대학' };
  }
  if (['대학교', '산업대학'].includes(university.kind)) {
    return { id: 'general', reason: `공시 학교종류: ${university.kind} · 명시 특성화 분류 제외` };
  }
  return { id: 'other', reason: `공시 학교종류: ${university.kind || '미확인'}` };
}

const totals = [
  ['korea', '고려대(서울)', 1, 183, '서울'],
  ['yonsei', '연세대(서울)', 1, 183, '서울'],
  ['snu', '서울대', 3, 181],
  ['skku', '성균관대', 4, 178],
  ['hanyang', '한양대(서울)', 5, 174, '서울'],
  ['konkuk', '건국대(서울)', 6, 150, '서울'],
  ['kyunghee', '경희대', 7, 148],
  ['ewha', '이화여대', 8, 146],
  ['dongguk', '동국대(서울)', 9, 144, '서울'],
  ['sogang', '서강대', 10, 143],
  ['chungang', '중앙대', 11, 138],
  ['ajou', '아주대', 12, 131],
  ['inha', '인하대', 13, 130],
  ['uos', '서울시립대', 14, 128],
  ['kr-e975b96a05887d5a', '한양대(ERICA)', 15, 127, 'ERICA'],
  ['kookmin', '국민대', 16, 125],
  ['seoultech', '서울과학기술대', 17, 117],
  ['hufs', '한국외국어대', 18, 115],
  ['kyungpook', '경북대', 19, 114],
  ['pusan', '부산대', 19, 114],
  ['incheon', '인천대', 21, 107],
  ['jeonbuk', '전북대', 22, 106],
  ['chonnam', '전남대', 23, 104],
  ['kr-3d2db909c0a0c989', '광운대', 24, 103],
  ['sookmyung', '숙명여대', 24, 103],
  ['chungnam', '충남대', 26, 102],
  ['sejong', '세종대', 27, 100],
  ['soongsil', '숭실대', 27, 100],
  ['gachon', '가천대', 29, 97],
  ['hongik', '홍익대', 29, 97],
];

const componentResults = {
  research: [['yonsei', 1, 59.7], ['snu', 2, 59.2], ['skku', 3, 57.8], ['korea', 4, 56.5], ['hanyang', 5, 55.3]],
  education: [['yonsei', 1, 41.0], ['korea', 2, 37.8], ['hanyang', 3, 35.9], ['snu', 4, 34.9], ['skku', 5, 34.6]],
  outcomes: [['korea', 1, 59.1], ['hanyang', 2, 58.4], ['skku', 3, 57.8], ['snu', 4, 57.1], ['yonsei', 5, 53.2]],
  reputation: [['snu', 1, 30.0], ['korea', 2, 29.2], ['yonsei', 3, 28.9], ['skku', 4, 27.6], ['kyunghee', 5, 24.6]],
};

export const nationalRankingRecords = totals.map(([universityId, publishedName, overallRank, score, campus]) => ({
  id: `joongang-overall-2026:${universityId}`, universityId, publishedName, overallRank, score,
  campus: campus || null, scope: campus ? `${campus} 캠퍼스` : '공표 대학 단위 · 캠퍼스 구분 미표기',
  tied: totals.filter(row => row[2] === overallRank).length > 1,
  year: 2026, origin: 'overall', publisher: '중앙일보', subject: '대학 종합평가',
  reviewedOn: '2026-11-26', sources: [nationalRankingSources.results, nationalRankingSources.methodology],
  components: nationalRankingMethod.components.map(component => {
    const result = componentResults[component.id].find(row => row[0] === universityId);
    return { ...component, rank: result ? result[1] : null, score: result ? result[2] : null };
  }),
}));
