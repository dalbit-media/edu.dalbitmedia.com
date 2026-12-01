export const cutoffSources = {
  'kbs-cutoffs-2024': {
    title: 'KBS · 2024 정시 합격선 비교',
    url: 'https://news.kbs.co.kr/news/pc/view/view.do?ncd=7988666',
    kind: 'news', publishedOn: '2024-06-16', access: '기사 본문 · 계열별 값·비교 순서 확인',
    limitation: '종로학원의 대학어디가 공시 분석 보도입니다. 서울대·고려대·연세대의 계열별 최종등록자 국수탐 백분위 평균 70%컷 비교이며 전국 모든 대학의 순위가 아닙니다. 자연계열은 의학계열 제외입니다.',
  },
  'sbs-cutoffs-2024': {
    title: 'SBS · 2024 정시 계열별 합격선',
    url: 'https://news.sbs.co.kr/news/endPage.do?news_id=N1007685850',
    kind: 'news', publishedOn: '2024-06-17', access: '본문 · 같은 발표의 값·대상 범위 교차 확인',
    limitation: 'KBS와 동일한 종로학원 발표의 교차 보도입니다. 독립된 두 평가의 합산이 아니며 학과별·전형별 차이를 대학 전체의 입학 보장선으로 해석하지 않습니다.',
  },
  'edonga-cutoffs-2025': {
    title: 'E동아 · 2025 정시 70%컷과 공개 방식 차이',
    url: 'https://edu.donga.com/news/articleView.html?idxno=91320',
    kind: 'news', publishedOn: '2025-07-08', access: '본문 · 수치·대학별 공개 방식 차이 확인',
    limitation: '고려대는 공개 백분위 평균, 연세대는 과목별 70% 학생 성적을 바탕으로 종로학원이 분석한 값입니다. 서울대는 600점 만점 자체 환산점수입니다. 서로 같은 측정 방식으로 간주하거나 전국 순위를 부여하지 않습니다.',
  },
};

const sources2024 = ['kbs-cutoffs-2024', 'sbs-cutoffs-2024'];
const positions = values => values.map(([universityId, value], i) => ({
  universityId, value, cutoffRank: i + 1,
}));
const references = values => values.map(([universityId, value]) => ({
  universityId, value, cutoffRank: null,
}));
const group = (id, year, subject, entries, note, scale = 'percentile') => ({
  id, year, publisher: '종로학원 · 공시 분석 보도', subject, scale,
  reviewedOn: '2026-11-26', entries, note,
  sourceIds: year === 2024 ? sources2024 : ['edonga-cutoffs-2025'],
});

export const admissionCutoffGroups = [
  group('humanities-2024', 2024, '인문계열 · 공표 합격선 비교',
    positions([['snu', 96.79], ['korea', 93.90], ['yonsei', 91.33]]),
    '2024학년도 정시 · 최종등록자 국수탐 백분위 평균 70%컷의 계열별 분석값. 표시한 순서는 이 보도의 3개교 비교 안에서만 유효하며 전국 1~3위를 뜻하지 않습니다.'),
  group('sciences-2024', 2024, '자연계열 · 공표 합격선 비교',
    positions([['snu', 96.24], ['korea', 94.78], ['yonsei', 93.83]]),
    '2024학년도 정시 · 의학계열 제외 · 최종등록자 국수탐 백분위 평균 70%컷의 계열별 분석값. 인문계열·의대와 합산하지 않으며 이 보도의 3개교 안에서만 비교합니다.'),
  group('medicine-2024', 2024, '의대 · 같은 합격선 참고',
    references([['snu', 99.0], ['korea', 99.0], ['yonsei', 99.0]]),
    '2024학년도 정시 · 3개 의대 모두 99.0으로 공표됐습니다. 같은 값에 개별 우열을 부여하지 않으며 대학 전체의 입결로 상속하지 않습니다.'),
  group('humanities-2025', 2025, '인문계열 · 공개 방식이 다른 참고값',
    references([['korea', 94.00], ['yonsei', 91.73]]),
    '2025학년도 정시 · 고려대 공개 평균과 연세대의 과목별 결과를 바탕으로 한 종로학원 분석값입니다. 공개 방식이 달라 이 표에는 순위를 부여하지 않습니다. 2024 값과 직접 합산·전년 순위 비교하지 않습니다.'),
  group('sciences-2025', 2025, '자연계열 · 공개 방식이 다른 참고값',
    references([['korea', 94.49], ['yonsei', 94.04]]),
    '2025학년도 정시 · 고려대 공개 평균과 연세대의 과목별 결과를 바탕으로 한 종로학원 분석값입니다. 같은 측정 방식이나 전국 대학 순위로 취급하지 않습니다.'),
  group('snu-humanities-2025', 2025, '서울대 인문계열 · 자체 환산점수',
    references([['snu', 395.7]]),
    '2025학년도 정시 · 서울대 자체 환산점수 600점 만점. 백분위 70%컷을 공개하지 않아 다른 대학 백분위와 비교·정렬하거나 백분위로 변환하지 않습니다.', 'snu-600'),
  group('snu-sciences-2025', 2025, '서울대 자연계열 · 자체 환산점수',
    references([['snu', 401.5]]),
    '2025학년도 정시 · 서울대 자체 환산점수 600점 만점. 수능 난이도·표준점수에 영향을 받으므로 다른 연도·대학 점수와 단순 비교하지 않습니다.', 'snu-600'),
];
