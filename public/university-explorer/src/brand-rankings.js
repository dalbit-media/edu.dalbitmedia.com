const onlineLimit = '온라인 참여·미디어·소통·커뮤니티 활동량입니다. 긍정적 여론, 학문 수준, 입결이나 보편적 명문대 서열을 뜻하지 않습니다. 원표의 옛 명칭·통합 이전 기관은 현행 운영 여부와 구분합니다.';
const surveyLimit = '응답 집단·평가 대상·연도별 설문입니다. 전국민의 대표 여론이나 모든 대학의 교육력 순위가 아닙니다. 다른 집단·연도·온라인 브랜드 지수와 합산하지 않습니다.';
const chart = (title, url, publishedOn, limitation) => ({
  title, url, publishedOn, limitation, kind: 'news', access: '공개 첨부 표 · 표시된 원래 위치와 수치 확인',
});

export const brandRankingSources = {
  'energy-brand-2026-11': {
    title: '에너지신문 · 2026년 11월 대학교 브랜드평판',
    url: 'https://www.energy-news.co.kr/news/articleView.html?idxno=229608',
    kind: 'news', access: '본문 상위 30개 · 첨부 표 전체 100개 확인',
    publishedOn: '2026-11-09', limitation: onlineLimit,
  },
  'businesskorea-brand-2026-11': {
    title: '비즈니스코리아 · 2026년 11월 대학 브랜드평판',
    url: 'https://www.businesskorea.co.kr/news/articleView.html?idxno=280754',
    kind: 'news', access: '기사 본문 · 상위 30개 순서와 분석 방식 교차 확인',
    publishedOn: '2026-11-09',
    limitation: '같은 월간 발표의 교차 보도이며 독립된 두 평가를 합산한 순위가 아닙니다. ' + onlineLimit,
  },
  'university-brand-table': chart('대학교 브랜드평판 · 전체 100개 원표',
    'https://cdn.energy-news.co.kr/news/photo/202611/229608_105516_2227.jpg', '2026-11-09', onlineLimit),
  'junior-brand-report': {
    title: '에너지신문 · 2026년 11월 전문대학 브랜드평판',
    url: 'https://www.energy-news.co.kr/news/articleView.html?idxno=229877',
    kind: 'news', access: '본문 상위 30개 · 첨부 표 전체 97개 확인',
    publishedOn: '2026-11-18', limitation: onlineLimit,
  },
  'junior-brand-table': chart('전문대학 브랜드평판 · 전체 97개 원표',
    'https://cdn.energy-news.co.kr/news/photo/202611/229877_105879_1146.jpg', '2026-11-18', onlineLimit),
  'cyber-brand-report': {
    title: '에너지신문 · 2026년 11월 사이버대학교 브랜드평판',
    url: 'https://www.energy-news.co.kr/news/articleView.html?idxno=230029',
    kind: 'news', access: '본문·첨부 표 전체 19개 확인',
    publishedOn: '2026-11-24', limitation: onlineLimit,
  },
  'cyber-brand-table': chart('사이버대학교 브랜드평판 · 전체 19개 원표',
    'https://cdn.energy-news.co.kr/news/photo/202611/230029_106061_436.jpg', '2026-11-24', onlineLimit),
  'joongang-perception-2026': {
    title: '중앙일보 · 2026 평판도 설문·졸업생 영향력',
    url: 'https://www.joongang.co.kr/article/25481311',
    kind: 'publisher', access: '본문·인사담당자/고교생 20위 표·졸업생 10위 표 확인',
    publishedOn: '2026-11-24',
    limitation: surveyLimit + ' 전체 설문 2,400명이며 인사담당자·고교생 표는 각각 450명·55개 대학 대상입니다. 졸업생 영향력은 인물DB 집계로 여론조사가 아닙니다.',
  },
  'hr-survey-table-2026': chart('2026 인사담당자 평판도 · 원래 1~20위',
    'https://pds.joongang.co.kr/news/component/htmlphoto_mmdata/202611/24/8a7666b5-2600-41cd-8ef7-4146d1bb8cee.jpg', '2026-11-24', surveyLimit),
  'student-survey-table-2026': chart('2026 고교생 선호도 · 원래 1~20위',
    'https://pds.joongang.co.kr/news/component/htmlphoto_mmdata/202611/24/1a73e9ee-13f5-42f0-98ec-2987955cab8e.jpg', '2026-11-24', surveyLimit),
  'influence-table-2026': chart('2026 졸업생 사회 영향력 · 원래 1~10위',
    'https://pds.joongang.co.kr/news/component/htmlphoto_mmdata/202611/24/b9be388e-c2ad-41c3-adfa-b0df72baffbb.jpg', '2026-11-24',
    '정치행정·경제·학계·법조·예술·NGO 활동 인물의 출신 학부를 인물정보DB에서 집계한 결과입니다. 대학 규모·역사·DB 등재에 영향을 받으며 대중 선호도나 개별 학과 평가가 아닙니다.'),
  'joongang-perception-2025': {
    title: '중앙일보 · 2025 고교생·학부모·교사·기업 대학 선호도',
    url: 'https://www.joongang.co.kr/article/25385480',
    kind: 'publisher', access: '본문·고교생/학부모 원래 1~20위 표 확인',
    publishedOn: '2025-11-27', limitation: surveyLimit + ' 전체 2,400명. 고교생·학부모 표는 각각 800명·68개 대학 대상이며 2026의 55개 대학 표와 단순 전년 대비 비교하지 않습니다.',
  },
  'student-survey-table-2025': chart('2025 고교생 선호도 · 원래 1~20위',
    'https://pds.joongang.co.kr/news/component/htmlphoto_mmdata/202511/27/b4720772-4b13-47e1-91bb-1a93160c235b.jpg', '2025-11-27', surveyLimit),
  'parent-survey-table-2025': chart('2025 학부모 선호도 · 원래 1~20위',
    'https://pds.joongang.co.kr/news/component/htmlphoto_mmdata/202511/27/94b4fa8e-274a-46a4-bf27-902770f7533d.jpg', '2025-11-27', surveyLimit),
  'atimes-sky-2005': {
    title: 'Asia Times · Life and death exams in South Korea (2005)',
    url: 'https://web.archive.org/web/20051224180719/http://www.atimes.com/atimes/Korea/GK30Dg01.html',
    kind: 'news', access: '2005-11-30 원문 · 공개 보존본 확인',
    publishedOn: '2005-11-30', limitation: '당시의 사회적 진학 상징에 관한 보도입니다. SKY 내부 순서나 현재 전국 대학 순위를 측정한 조사가 아닙니다.',
  },
  'ijoc-sky-2008': {
    title: 'International Journal of Communication · 한국 커뮤니케이션·미디어 연구 (2008)',
    url: 'https://ijoc.org/index.php/ijoc/article/view/261',
    kind: 'research', access: '학술지 원문 서지·초록 확인 · 공개 PDF의 SKY 서술 검색 색인 확인',
    publishedOn: '2008-04-03', limitation: 'Jukka Pekka Jouhki의 당시 학술적 맥락 서술입니다. 현재의 국민 선호도 조사나 전공별 수치 순위가 아닙니다.',
  },
  'wikipedia-sky-context': {
    title: '위키백과 · SKY 비공식 대학 명칭·문화적 맥락',
    url: 'https://en.wikipedia.org/wiki/SKY_(universities)',
    kind: 'encyclopedia', access: '본문·원출처 연결·2018~2019 드라마 맥락 확인',
    publishedOn: null, limitation: '비공식 별칭과 문화적 사용의 참고자료입니다. 출처 없는 입결 백분위·세계 순위·별칭의 나열 순서를 국내 명문 순위로 사용하지 않습니다.',
  },
};

export const brandRankingEdition = {
  publisher: '한국기업평판연구소', period: '2026년 11월',
  from: '2026-10-09', to: '2026-11-09', reviewedOn: '2026-11-26',
  subject: '대학교 브랜드평판',
  sourceIds: ['energy-brand-2026-11', 'businesskorea-brand-2026-11', 'university-brand-table'],
};

const ranked = rows => rows.map(([brandRank, publishedName, index = null]) => ({
  brandRank, publishedName, index, origin: 'brand',
}));
export const brandRankings = ranked([
  [1, '서울대학교', 11010732], [2, '성균관대학교', 6716727],
  [3, '연세대학교', 6690874], [4, '고려대학교', 5555216],
  [5, '경북대학교', 4212286], [6, '부산대학교', 4134864],
  [7, '단국대학교', 2820212], [8, '가톨릭대학교', 2700299],
  [9, '동국대학교', 2683781], [10, '충남대학교', 2590597],
  [11, '건국대학교', 2520389], [12, '충북대학교', 2482088],
  [13, '한양대학교', 2478690], [14, '중앙대학교', 2467191],
  [15, '경희대학교', 2352755], [16, '경남대학교', 2284475],
  [17, '동아대학교', 2220559], [18, '명지대학교', 2201205],
  [19, '대구대학교', 2182602], [20, '세종대학교', 2144669],
  [21, '가천대학교', 2134836], [22, '홍익대학교', 2131496],
  [23, '강원대학교', 2114737], [24, '서강대학교', 2096845],
  [25, '원광대학교', 2072951], [26, '선문대학교', 2062451],
  [27, '경기대학교', 2060628], [28, '계명대학교', 2047874],
  [29, '아주대학교', 2035825], [30, '순천향대학교', 2026323],
  [31, '국민대학교', 1962013], [32, '영남대학교', 1956219],
  [33, '신한대학교', 1914055], [34, '한국외국어대학교', 1897676],
  [35, '조선대학교', 1808285], [36, '서경대학교', 1745168],
  [37, '경상국립대학교', 1715745], [38, '한국공학대학교', 1688098],
  [39, '숭실대학교', 1685989], [40, '서울과학기술대학교', 1682125],
  [41, '창원대학교', 1681621], [42, '전남대학교', 1643395],
  [43, '청주대학교', 1633295], [44, '서울시립대학교', 1601274],
  [45, '공주대학교', 1596695], [46, '제주대학교', 1583967],
  [47, '전북대학교', 1577731], [48, '중부대학교', 1566434],
  [49, '백석대학교', 1527967], [50, '이화여자대학교', 1526367],
  [51, '상명대학교', 1492683], [52, '한림대학교', 1445334],
  [53, '울산대학교', 1378454], [54, '동의대학교', 1377310],
  [55, '전주대학교', 1372997], [56, '을지대학교', 1344851],
  [57, '안양대학교', 1344824], [58, '경성대학교', 1227934],
  [59, '한성대학교', 1211483], [60, '대전대학교', 1205226],
  [61, '인제대학교', 1203407], [62, '동명대학교', 1188670],
  [63, '부경대학교', 1168834], [64, '호서대학교', 1158141],
  [65, '동서대학교', 1149816], [66, '성결대학교', 1141512],
  [67, '한국교통대학교', 1103515], [68, '대구가톨릭대학교', 1072180],
  [69, '서울여자대학교', 1070441], [70, '삼육대학교', 1067278],
  [71, '광주대학교', 1055426], [72, '서원대학교', 1040111],
  [73, '한서대학교', 1034231], [74, '한신대학교', 1030531],
  [75, '우송대학교', 1025104], [76, '인천대학교', 1021613],
  [77, '남부대학교', 1008261], [78, '호남대학교', 1006473],
  [79, '한남대학교', 1004640], [80, '숙명여자대학교', 1003655],
  [81, '한국체육대학교', 989322], [82, '광운대학교', 985963],
  [83, '신라대학교', 983219], [84, '강남대학교', 978453],
  [85, '호원대학교', 977732], [86, '남서울대학교', 953840],
  [87, '순천대학교', 945946], [88, '목포대학교', 937549],
  [89, '부산외국어대학교', 921651], [90, '대진대학교', 913195],
  [91, '건양대학교', 911111], [92, '광주여자대학교', 903731],
  [93, '목원대학교', 865256], [94, '배재대학교', 854707],
  [95, '예수대학교', 817366], [96, '경운대학교', 793246],
  [97, '서울신학대학교', 781657], [98, '경동대학교', 753295],
  [99, '동덕여자대학교', 733997], [100, '우석대학교', 720959],
]);

const juniorRankings = ranked([
  [1, '경복대학교', 2733089], [2, '서울예술대학교', 2521537],
  [3, '부천대학교', 1940858], [4, '한양여자대학교', 1931424],
  [5, '대구보건대학교', 1835200], [6, '대전보건대학교', 1794465],
  [7, '한국영상대학교', 1789814], [8, '계명문화대학교', 1745783],
  [9, '연성대학교', 1624203], [10, '동서울대학교', 1523921],
  [11, '안산대학교', 1517054], [12, '백석문화대학교', 1468227],
  [13, '대림대학교', 1455410], [14, '서일대학교', 1421716],
  [15, '영남이공대학교', 1320450], [16, '신구대학교', 1312956],
  [17, '동남보건대학교', 1308142], [18, '인하공업전문대학', 1302951],
  [19, '경남정보대학교', 1301767], [20, '수원여자대학교', 1294312],
  [21, '울산과학대학교', 1277605], [22, '유한대학교', 1227651],
  [23, '광주보건대학교', 1222641], [24, '경민대학교', 1194881],
  [25, '동양미래대학교', 1152137], [26, '서정대학교', 1145932],
  [27, '충청대학교', 1142358], [28, '대구과학대학교', 1114878],
  [29, '인덕대학교', 1098249], [30, '대경대학교', 1097890],
  [31, '오산대학교', 1030653], [32, '대전과학기술대학교', 1022432],
  [33, '영진전문대학교', 1018355], [34, '경북보건대학교', 990933],
  [35, '동의과학대학교', 987060], [36, '경기과학기술대학교', 982986],
  [37, '포항대학교', 897241], [38, '마산대학교', 895493],
  [39, '신안산대학교', 865293], [40, '청강문화산업대학교', 855286],
  [41, '여주대학교', 852626], [42, '대동대학교', 835819],
  [43, '경북전문대학교', 832870], [44, '부산과학기술대학교', 820542],
  [45, '경인여자대학교', 812755], [46, '구미대학교', 810358],
  [47, '한림성심대학교', 806979], [48, '대원대학교', 802481],
  [49, '제주관광대학교', 760809], [50, '전북과학대학교', 738697],
  [51, '김해대학교', 721927], [52, '동원대학교', 707940],
  [53, '재능대학교', 705027], [54, '서영대학교', 699184],
  [55, '춘해보건대학교', 694071], [56, '제주한라대학교', 653387],
  [57, '연암대학교', 635023], [58, '배화여자대학교', 601953],
  [59, '한국관광대학교', 592869], [60, '전주비전대학교', 590870],
  [61, '충북보건과학대학교', 575968], [62, '안동과학대학교', 574004],
  [63, '거제대학교', 573011], [64, '명지전문대학', 572485],
  [65, '전남과학대학교', 556891], [66, '서울여자간호대학교', 553313],
  [67, '동원과학기술대학교', 535787], [68, '진주보건대학교', 529313],
  [69, '부산경상대학교', 489460], [70, '농협대학교', 462368],
  [71, '삼육보건대학교', 456909], [72, '장안대학교', 444998],
  [73, '용인예술과학대학교', 440820], [74, '연암공과대학교', 435783],
  [75, '부산여자대학교', 433606], [76, '선린대학교', 412997],
  [77, '한국승강기대학교', 400682], [78, '목포과학대학교', 380226],
  [79, '문경대학교', 376085], [80, '조선간호대학교', 358011],
  [81, '한영대학교', 332761], [82, '조선이공대학교', 329171],
  [83, '원광보건대학교', 328133], [84, '군산간호대학교', 311685],
  [85, '충남도립대학교', 302981], [86, '순천제일대학교', 293840],
  [87, '우송정보대학', 289947], [88, '가톨릭상지대학교', 286269],
  [89, '강원도립대학교', 225661], [90, '충북도립대학교', 212853],
  [91, '군장대학교', 200841], [92, '아주자동차대학교', 146511],
  [93, '경북도립대학교', 122760], [94, '동주대학교', 119483],
  [95, '경남도립거창대학교', 61247], [96, '경남도립남해대학교', 45451],
  [97, '한국복지대학교', 40838],
]);

const cyberRankings = ranked([
  [1, '서울사이버대학교', 2823772], [2, '경희사이버대학교', 2229312],
  [3, '서울디지털대학교', 1793202], [4, '고려사이버대학교', 1762415],
  [5, '부산디지털대학교', 1373912], [6, '대구사이버대학교', 1167853],
  [7, '한양사이버대학교', 1112266], [8, '국제사이버대학교', 1106994],
  [9, '숭실사이버대학교', 1061285], [10, '건양사이버대학교', 960683],
  [11, '글로벌사이버대학교', 874488], [12, '영진사이버대학교', 790073],
  [13, '원광디지털대학교', 677624], [14, '세종사이버대학교', 646489],
  [15, '사이버한국외국어대학교', 517851], [16, '한국열린사이버대학교', 491410],
  [17, '한국복지사이버대학', 465025], [18, '화신사이버대학교', 400971],
  [19, '디지털서울문화예술대학교', 187581],
]);

const surveyEntries = ids => ids.map((universityId, i) => ({
  universityId, brandRank: i + 1, index: null, origin: 'brand',
}));
const stated = rows => rows.map(([brandRank, universityId]) => ({
  universityId, brandRank, index: null, origin: 'brand',
}));
const commonFour = ['snu', 'korea', 'yonsei', 'skku'];
const survey = (id, year, subject, entries, label, extraSource, note) => ({
  id, publisher: '중앙일보', year, period: `${year}년`, subject, kind: 'survey',
  reviewedOn: '2026-11-26', label, entries,
  sourceIds: [`joongang-perception-${year}`, ...(extraSource ? [extraSource] : [])],
  note: `${note} ${surveyLimit}`,
});

export const brandRankingGroups = [
  {
    id: 'brand-university-2026-11', ...brandRankingEdition, kind: 'online',
    entries: brandRankings, label: '온라인 활동 지수',
    note: '전체 100행 원표. ' + onlineLimit,
  },
  {
    id: 'brand-junior-2026-11', ...brandRankingEdition, kind: 'online',
    subject: '전문대학 브랜드평판', from: '2026-10-18', to: '2026-11-18',
    sourceIds: ['junior-brand-report', 'junior-brand-table'],
    entries: juniorRankings, label: '온라인 활동 지수',
    note: '전체 97행 원표. 대학·사이버대학 표와 별도 순위입니다. ' + onlineLimit,
  },
  {
    id: 'brand-cyber-2026-11', ...brandRankingEdition, kind: 'online',
    subject: '사이버대학교 브랜드평판', from: '2026-10-24', to: '2026-11-24',
    sourceIds: ['cyber-brand-report', 'cyber-brand-table'],
    entries: cyberRankings, label: '온라인 활동 지수',
    note: '전체 19행 원표. 학사·전문학사 원격기관을 포함한 발표이며 다른 표와 합산하지 않습니다. ' + onlineLimit,
  },
  survey('hr-2026', 2026, '기업 인사담당자 평판도', surveyEntries([
    ...commonFour, 'hanyang', 'kyunghee', 'konkuk', 'dongguk', 'sogang', 'chungang',
    'uos', 'ewha', 'kyungpook', 'inha', 'kookmin', 'hongik', 'hufs', 'pusan', 'soongsil', 'seoultech',
  ]), '인사담당자 450명 · 55개교 대상', 'hr-survey-table-2026', '첨부 표의 1~20위 전체.'),
  survey('student-2026', 2026, '고교생 대학 선호도', surveyEntries([
    ...commonFour, 'konkuk', 'kyunghee', 'ewha', 'chungang', 'hanyang', 'sogang',
    'dongguk', 'uos', 'kookmin', 'soongsil', 'sejong', 'hongik', 'pusan', 'kyungpook', 'gachon', 'sookmyung',
  ]).map(e => ['korea', 'yonsei', 'konkuk', 'hanyang', 'dongguk'].includes(e.universityId)
    ? { ...e, campus: '서울' } : e),
  '고교생 450명 · 55개교 대상', 'student-survey-table-2026', '첨부 표의 1~20위 전체. 서울 표기 캠퍼스를 유지하며 학과별 순위로 상속하지 않습니다.'),
  survey('parent-2026', 2026, '학부모 대학 선호도', surveyEntries([
    ...commonFour, 'chungang',
  ]), '본문에서 확인한 1~5위', null, '학부모 집단 · 명시된 위치만 수록. 개인 집단별 표본수 미확인.'),
  survey('teacher-2026', 2026, '진학지도 교사 추천', stated([
    [1, 'snu'], [2, 'yonsei'], [3, 'korea'], [4, 'skku'], [5, 'hanyang'], [6, 'sogang'], [10, 'konkuk'],
  ]), '본문에서 확인한 7개 위치', null, '진학지도 교사 집단 · 7~9위는 미수집이며 빈 위치를 재번호화하지 않습니다. 집단별 표본수 미확인.'),
  {
    id: 'influence-2026', publisher: '중앙일보', year: 2026, period: '2026년',
    subject: '졸업생 사회적 영향력', kind: 'influence', reviewedOn: '2026-11-26',
    sourceIds: ['joongang-perception-2026', 'influence-table-2026'],
    entries: surveyEntries(['snu', 'korea', 'yonsei', 'hanyang', 'skku', 'kyungpook', 'ewha', 'pusan', 'chungang', 'hongik']),
    label: '인물정보DB · 출신 학부 집계',
    note: '첨부 표 1~10위 전체. 정치행정·경제·학계·법조·예술·NGO 활동 졸업생 집계이며 여론조사·현행 학과 교육력 순위가 아닙니다. 대학 규모·역사와 DB 등재 범위에 영향을 받습니다.',
  },
  survey('student-2025', 2025, '고교생 대학 선호도 · 과거 자료', [
    ...surveyEntries([
      ...commonFour, 'konkuk', 'kyunghee', 'chungang', 'dongguk', 'hanyang', 'sogang',
      'kyungpook', 'kookmin', 'catholic', 'ewha', 'sejong', 'gachon', 'pusan', 'seoultech', 'uos', 'ajou',
    ]), ...stated([[26, 'postech'], [27, 'kaist']]),
  ], '고교생 800명 · 68개교 대상', 'student-survey-table-2025', '2025 원표 1~20위와 본문의 26·27위. 21~25위 미수집. 2026은 대상 대학·표본수가 달라 단순 순위 변동을 계산하지 않습니다.'),
  survey('parent-2025', 2025, '학부모 대학 선호도 · 과거 자료', surveyEntries([
    ...commonFour, 'kaist', 'hanyang', 'postech', 'ewha', 'chungang', 'konkuk',
    'gist', 'unist', 'sogang', 'kyunghee', 'uos', 'seoultech', 'inha', 'kyungpook', 'dgist', 'pusan',
  ]), '학부모 800명 · 68개교 대상', 'parent-survey-table-2025', '2025 첨부 표 1~20위 전체. 2026 표와 대상 대학·조사 설계를 동일하다고 가정하지 않습니다.'),
  survey('teacher-2025', 2025, '교사 대학 선호도 · 과거 자료', stated([
    [1, 'snu'], [2, 'yonsei'], [3, 'korea'], [4, 'skku'], [5, 'kaist'],
    [10, 'kyunghee'], [16, 'konkuk'], [22, 'dongguk'], [39, 'sejong'],
  ]), '본문에서 확인한 9개 위치', null, '2025 교사 집단 · 본문에 명시된 위치만 수록. 나머지 위치와 집단별 표본수 미수집.'),
  survey('hr-2025', 2025, '기업 대학 선호도 · 과거 자료', stated([
    [1, 'snu'], [2, 'korea'], [3, 'yonsei'], [4, 'skku'], [5, 'hanyang'],
    [10, 'kyunghee'], [13, 'konkuk'], [49, 'gachon'],
  ]), '본문에서 확인한 8개 위치', null, '2025 기업 인사담당자 집단 · 본문에 명시된 위치만 수록. 나머지 위치와 집단별 표본수 미수집.'),
];

export const prestigeContext = [
  {
    period: '2005', title: 'SKY라는 사회적 진학 상징',
    sourceId: 'atimes-sky-2005',
    universityIds: ['korea', 'snu', 'yonsei'],
    note: '2005년 보도는 서울대·고려대·연세대를 묶는 SKY 별칭과 학벌·동문 네트워크의 사회적 의미를 설명합니다. 세 학교 내부 순서나 오늘의 전국 서열을 측정한 결과는 아닙니다.',
  },
  {
    period: '2008', title: '학술 연구 속 대학 위계의 맥락',
    sourceId: 'ijoc-sky-2008',
    universityIds: ['korea', 'snu', 'yonsei'],
    note: '한국 커뮤니케이션·미디어 연구를 소개하는 학술 논문에서도 SKY 명칭과 대학의 사회적 위계를 다룹니다. 당시 서술을 현재의 대중 선호도 점수로 바꾸지 않습니다.',
  },
  {
    period: '2018~2019', title: '대중문화 속 명문 이미지',
    sourceId: 'wikipedia-sky-context',
    universityIds: ['korea', 'snu', 'yonsei'],
    note: 'SKY 캐슬의 제목·진학 소재에도 쓰인 비공식 별칭입니다. 드라마·인터넷 별칭의 인지도는 여론조사나 학교별 숫자 순위가 아닙니다.',
  },
];

export const brandNameAliases = {
  '동주대학교': '부산보건대학교',
  '경남도립거창대학교': '경남도립거창대학',
  '경남도립남해대학교': '경남도립남해대학',
  '한국복지사이버대학': '한국복지사이버대학교',
};
