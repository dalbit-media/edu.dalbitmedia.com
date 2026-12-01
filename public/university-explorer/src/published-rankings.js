export const rankingSources = {
  'veritas-summary': {
    title: '베리타스알파 · QS 2026 세부학과 국내 선두 및 세계순위 보도',
    url: 'https://www.veritas-a.com/news/articleView.html?idxno=605789',
    kind: 'news', access: '본문·첨부 표 확인', publishedOn: '2026-04-14',
    limitation: '언론의 QS 결과 보도이며 QS 원표 독립 검증 아님. 기사 내 상위권 학과 개수와 표 항목 수가 불일치하여 합계·개수 주장은 사용하지 않았습니다.',
  },
  'veritas-engineering': {
    title: '베리타스알파 · QS 2026 기술/공학 세부 결과',
    url: 'https://www.veritas-a.com/news/articleView.html?idxno=603380',
    kind: 'news', access: '본문·첨부 표 확인', publishedOn: '2026-03-27',
    limitation: '본문·첨부 표의 해당 연도 순위·구간만 사용. 석유공학의 본문 학교명 오기는 첨부 표의 인하대로 확인했습니다. 제목·전년 대비 설명의 일부 불일치와 QS 원표 열람 제한을 주의하세요.',
  },
  'veritas-medicine': {
    title: '베리타스알파 · QS 2026 의학 국내 27개교 결과',
    url: 'https://www.veritas-a.com/news/articleView.html?idxno=603146',
    kind: 'news', access: '본문·첨부 표 확인', publishedOn: '2026-03-26',
    limitation: '기사에 나온 한국 대학 27개교의 세계 순위·구간을 수록했습니다. 국내 순위는 본문에 명시된 값만 사용하며, 한양대·가톨릭대 공동 5위를 보존합니다. QS 원표 독립 검증 아님. 의학 분야 연구 평가이며 의대·학위 개설 보장이 아닙니다.',
  },
  'sejong-qs': {
    title: '세종대학교 · QS 2026 공식 발표',
    url: 'https://pr.sejong.ac.kr/news/today/sejong-prism.do?mode=view&articleNo=866361',
    kind: 'university', access: '웹본문 확인', publishedOn: '2026-04-22',
    limitation: '대학이 발표한 QS 결과이며 QS 원표 독립 검증 아님.',
  },
  'postech-evaluation': {
    title: 'POSTECH · 공식 대학평가 현황',
    url: 'https://www.postech.ac.kr/eng/about/university_evaluation.do',
    kind: 'university', access: '웹본문 확인', publishedOn: null,
    limitation: '페이지에 QS 2026 및 THE 학과별 2025 결과가 함께 있습니다. 평가기관·연도를 혼합하지 않습니다.',
  },
  'yonsei-qs': {
    title: '연세대학교 · QS 2026 치의학·간호학 발표',
    url: 'https://news.yonsei.ac.kr/kr/news/detail?bbSeq=35786',
    kind: 'university', access: '공식 검색 색인 확인 · 동적 본문 미확인', publishedOn: '2026-04-22',
    limitation: '공식 검색 색인의 발표 내용으로 확인. 실제 페이지는 동적 본문으로 동일 내용을 재열람하지 못했습니다.',
  },
};

export const publicReferences = [
  { id: 'qs-methodology', title: 'QS · 2026 학문분야 평가 안내', url: 'https://www.qs.com/insights/qs-world-university-ranking-subject', kind: 'publisher', access: '공식 검색 색인·페이지 확인', note: '55개 세부 평가분야와 5개 광역분야. 사이트의 모든 세부 주제에 개별 순위가 있다는 의미가 아닙니다.' },
  { id: 'wikipedia-rankings', title: '위키백과 · 대학 순위', url: 'https://ko.wikipedia.org/wiki/대학_순위', kind: 'encyclopedia', access: '페이지 확인', note: '여러 평가제도와 참고문헌을 탐색하는 출발점. 단일한 정답 순위나 학과 개설 증거로 사용하지 않습니다.' },
  { id: 'wikipedia-qs', title: '위키백과 · QS 세계 대학 랭킹', url: 'https://ko.wikipedia.org/wiki/QS_세계_대학_랭킹', kind: 'encyclopedia', access: '웹본문 확인', note: '평가기관·역사·분류의 맥락 참고. 문서의 인용 원출처와 평가연도를 확인하세요.' },
  { id: 'wikipedia-sch', title: '위키백과 · 순천향대학교 프로필', url: 'https://ko.wikipedia.org/wiki/순천향대학교', kind: 'encyclopedia', access: '웹본문 확인', note: '대학명·영문명·사립대학 분류 참고. 수치 순위는 의학 평가 보도에 별도 귀속합니다.' },
  { id: 'namu-qs', title: '나무위키 · QS 세계 대학 랭킹', url: 'https://namu.wiki/w/QS%20%EC%84%B8%EA%B3%84%20%EB%8C%80%ED%95%99%20%EB%9E%AD%ED%82%B9', kind: 'community-wiki', access: '검색 색인만 확인 · 원문 HTTP 403', note: '커뮤니티 편집 문서. 원문 전체를 검증하지 못했으며 수치 순위의 근거로 채택하지 않았습니다.' },
  { id: 'namu-hierarchy', title: '나무위키 · 대학 서열화', url: 'https://namu.wiki/w/%EB%8C%80%ED%95%99%20%EC%84%9C%EC%97%B4%ED%99%94', kind: 'community-wiki', access: '검색 색인 확인 · 전체 원문 미검증', note: '대학 이미지·서열 담론의 맥락 참고. 밈·입결·학문 역량을 같은 순위로 합치지 않습니다.' },
];

const records = new Map();

function report(publisher, year, subject, majorIds, fieldIds, scope, sourceId, rows) {
  for (const [universityId, worldRank, domesticRank = null, domesticTied = false] of rows) {
    const id = `${publisher}:${year}:${subject}:${universityId}`;
    const existing = records.get(id);
    if (existing) {
      if ((worldRank !== null && existing.worldRank !== null && worldRank !== existing.worldRank)
        || (domesticRank !== null && existing.domesticRank !== null && domesticRank !== existing.domesticRank)) {
        throw new Error(`Conflicting published rank: ${id}`);
      }
      if (existing.worldRank === null) existing.worldRank = worldRank;
      if (existing.domesticRank === null) existing.domesticRank = domesticRank;
      if (domesticTied) existing.domesticTied = true;
      if (!existing.sourceIds.includes(sourceId)) existing.sourceIds.push(sourceId);
    } else {
      records.set(id, { id, universityId, publisher, year, subject, majorIds, fieldIds, scope, worldRank, domesticRank, domesticTied, sourceIds: [sourceId] });
    }
  }
}
const qs = (subject, ids, rows, source = 'veritas-summary') => report('QS', 2026, subject, ids, [], 'subject', source, rows);
const broad = (subject, ids, rows) => report('QS', 2026, subject, [], ids, 'broad-field', 'veritas-summary', rows);

broad('Engineering & Technology', ['engineering'], [['snu', '24', '1'], ['korea', '67'], ['postech', '67'], ['yonsei', '70'], ['hanyang', '102']]);
broad('Natural Sciences', ['science'], [['snu', '35', '1'], ['postech', '64'], ['korea', '87'], ['yonsei', '96'], ['skku', '171']]);
broad('Social Sciences & Management', ['business', 'social-sciences'], [['snu', '34', '1'], ['korea', '51'], ['yonsei', '53'], ['skku', '187'], ['hanyang', '202']]);
broad('Life Sciences & Medicine', ['medicine', 'life-sciences'], [['snu', '36', '1'], ['yonsei', '73'], ['korea', '138'], ['skku', '161'], ['hanyang', '316']]);
broad('Arts & Humanities', ['humanities'], [['snu', '59', '1'], ['yonsei', '75'], ['korea', '96'], ['hanyang', '193'], ['hufs', '218']]);

qs('Computer Science & Information Systems', ['cs'], [
  ['snu', '47', '1'], ['yonsei', '80', '2'], ['korea', '82', '3'], ['postech', '121', '4'],
  ['hanyang', '201–250'], ['skku', '201–250'], ['kyunghee', '251–300'], ['sejong', '251–300'],
  ['chungang', '351–400'], ['dgist', '401–450'], ['kyungpook', '401–450'], ['sogang', '451–500'],
  ['ajou', '501–550'], ['dongguk', '501–550'], ['chungbuk', '551–600'], ['gachon', '551–600'],
  ['unist', '551–600'], ['gist', '601–650'], ['inha', '601–650'], ['seoultech', '601–650'],
  ['ewha', '651–700'], ['pusan', '701–750'],
], 'veritas-engineering');
qs('Chemical Engineering', ['chemical-engineering'], [
  ['snu', '13', '1'], ['korea', '51', '2'], ['yonsei', '56', '3'], ['postech', '57'], ['hanyang', '91'],
  ['dgist', '101–150'], ['skku', '101–150'], ['gachon', '151–200'], ['unist', '201–250'],
  ['inha', '251–300'], ['jeonbuk', '251–300'], ['kyunghee', '301–350'], ['kyungpook', '301–350'],
  ['pukyong', '301–350'], ['chungang', '351–400'], ['pusan', '351–400'], ['seoultech', '351–400'],
  ['sogang', '351–400'], ['ajou', '401–450'], ['konkuk', '401–450'],
], 'veritas-engineering');
qs('Civil & Structural Engineering', ['civil'], [
  ['snu', '32', '1'], ['korea', '51–100'], ['yonsei', '51–100'], ['hanyang', '51–100'],
  ['skku', '201–275'], ['chungang', '201–275'], ['sejong', '201–275'],
], 'veritas-engineering');
qs('Electrical & Electronic Engineering', ['electrical'], [
  ['snu', '28', '1'], ['yonsei', '38', '2'], ['korea', '68', '3'], ['postech', '73'], ['hanyang', '115'],
  ['skku', '151–200'], ['dgist', '201–250'], ['unist', '201–250'], ['kyunghee', '251–300'],
  ['ajou', '301–350'], ['gist', '301–350'], ['sejong', '301–350'], ['chungang', '351–400'],
  ['kyungpook', '351–400'], ['pusan', '351–400'], ['seoultech', '351–400'], ['inha', '451–500'],
  ['jeonbuk', '451–500'], ['sogang', '451–500'], ['gachon', '501–550'], ['uos', '501–550'],
], 'veritas-engineering');
qs('Mechanical, Aeronautical & Manufacturing Engineering', ['mechanical', 'aerospace'], [
  ['snu', '24', '1'], ['yonsei', '54'], ['postech', '57'], ['korea', '85'], ['hanyang', '99'],
  ['skku', '151–200'], ['unist', '201–250'], ['dgist', '251–300'], ['inha', '251–300'],
  ['pusan', '251–300'], ['sejong', '251–300'], ['kyunghee', '301–350'], ['ajou', '351–400'],
  ['chungang', '401–450'], ['dongguk', '401–450'], ['gachon', '401–450'], ['gist', '401–450'],
  ['jeonbuk', '401–450'], ['seoultech', '401–450'], ['kyungpook', '451–500'],
], 'veritas-engineering');
qs('Data Science & Artificial Intelligence', ['data-science', 'ai'], [
  ['snu', '29', '1'], ['korea', '51–100'], ['yonsei', '51–100'], ['postech', '51–100'], ['skku', '101–200'],
], 'veritas-engineering');
qs('Petroleum Engineering', ['petroleum-engineering'], [
  ['hanyang', '50', '1'], ['kyunghee', '51–100'], ['kyungpook', '51–100'], ['chungang', '101–150'],
  ['dankook', '101–150'], ['inha', '101–150'], ['jeonbuk', '101–150'], ['chungbuk', '151–175'],
], 'veritas-engineering');
qs('Mineral & Mining Engineering', ['mining-engineering'], [['hanyang', '51–100', '1'], ['yonsei', '51–100', '1']], 'veritas-engineering');

qs('Materials Science', ['materials'], [['snu', '20', '1'], ['postech', '26'], ['yonsei', '39']]);
qs('Chemistry', ['chemistry'], [['snu', '20', '1']]);
qs('Physics & Astronomy', ['physics', 'astronomy'], [['snu', '28', '1']]);
qs('Environmental Sciences', ['environmental-science'], [['snu', '43', '1']]);
qs('Mathematics', ['mathematics'], [['snu', '46', '1']]);
qs('Modern Languages', ['modern-languages'], [['snu', '14', '1'], ['yonsei', '26'], ['korea', '29'], ['hufs', '46']]);
qs('Linguistics', ['linguistics'], [['snu', '18', '1']]);
qs('Architecture & Built Environment', ['architecture'], [['snu', '31', '1']]);
qs('Art & Design', ['design', 'fineart'], [['snu', '39', '1'], ['hongik', '48']]);
qs('History', ['history'], [['snu', '46', '1']]);
qs('Pharmacy & Pharmacology', ['pharmacy'], [['snu', '34', '1']]);
qs('Medicine', ['medicine'], [['snu', '36', '1']]);
qs('Biological Sciences', ['biology'], [['snu', '41', '1']]);
qs('Social Policy & Administration', ['social-policy', 'public-administration'], [['snu', '11', '1'], ['yonsei', '14']]);
qs('Sports-related Subjects', ['sports', 'sports-science'], [['snu', '24', '1']]);
qs('Accounting & Finance', ['accounting', 'finance'], [['snu', '35', '1']]);
qs('Business & Management Studies', ['business'], [['snu', '49', '1'], ['korea', '50']]);
qs('Law & Legal Studies', ['law'], [['snu', '44', '1']]);
qs('Marketing', ['marketing'], [['korea', '33', '1'], ['yonsei', '41'], ['snu', '49']]);
qs('Statistics & Operational Research', ['statistics'], [['snu', '49', '1']]);
qs('Communication & Media Studies', ['communication', 'journalism'], [['snu', null, '1'], ['yonsei', '46']]);
qs('Nursing', ['nursing'], [['yonsei', '33', '1']]);
qs('Dentistry', ['dentistry'], [['yonsei', '43', '1']]);
qs('Anatomy & Physiology', ['anatomy-physiology'], [['yonsei', '45', '1']]);
qs('Performing Arts', ['performing-arts'], [['karts', '21', '1']]);
qs('Hospitality & Leisure Management', ['hotel-management', 'tourism'], [['sejong', '37', '1'], ['kyunghee', '40']]);

// Only first-place claims explicitly reported in the source; no missing global ranks are inferred.
for (const [subject, ids] of [
  ['Anthropology', ['anthropology']], ['Development Studies', ['development-studies']],
  ['Economics & Econometrics', ['economics']], ['Education & Training', ['education']],
  ['Politics & International Studies', ['political-science']], ['Sociology', ['social']],
  ['Archaeology', ['archaeology']], ['English Language & Literature', ['english']],
  ['Music', ['music']], ['Earth & Marine Sciences', ['earth-science', 'ocean-science']],
  ['Geology', ['geology']], ['Geophysics', ['geophysics']],
  ['Veterinary Science', ['veterinary']], ['Agriculture & Forestry', ['agriculture', 'forestry']],
]) qs(subject, ids, [['snu', null, '1']]);
qs('Psychology', ['psychology'], [['snu', null, '1'], ['yonsei', null, '1'], ['korea', null, '1']]);
qs('Library & Information Management', ['library-science'], [['yonsei', null, '1'], ['skku', null, '1']]);
qs('Philosophy', ['philosophy'], [['snu', null, '1'], ['skku', null, '1']]);
qs('Geography', ['geography'], [['snu', null, '1'], ['yonsei', null, '1']]);
qs('History of Art', ['art-history'], [['snu', null, '1'], ['hongik', null, '1']]);
qs('Theology, Divinity & Religious Studies', ['religious-studies'], [['yonsei', null, '1'], ['dongguk', null, '1'], ['sogang', null, '1']]);

report('QS', 2026, 'Hospitality & Leisure Management', ['hotel-management', 'tourism'], [], 'subject', 'sejong-qs', [['sejong', '37', '1']]);
report('QS', 2026, 'Nursing', ['nursing'], [], 'subject', 'yonsei-qs', [['yonsei', '33', '1']]);
report('QS', 2026, 'Dentistry', ['dentistry'], [], 'subject', 'yonsei-qs', [['yonsei', '43', '1']]);
report('QS', 2026, 'Engineering & Technology', [], ['engineering'], 'broad-field', 'veritas-engineering', [
  ['snu', '24', '1'], ['korea', '67'], ['postech', '67'], ['yonsei', '70'], ['hanyang', '102'],
  ['skku', '149'], ['unist', '240'], ['gist', '276'], ['dgist', '290'], ['sejong', '319'],
  ['kyunghee', '338'], ['pusan', '371'], ['ajou', '451–500'], ['chungang', '451–500'],
  ['inha', '451–500'], ['kyungpook', '451–500'], ['sogang', '501–550'],
]);
qs('Medicine', ['medicine'], [
  ['snu', '36', '1'], ['yonsei', '70', '2'], ['korea', '129', '3'], ['skku', '155'],
  ['hanyang', '251–300', '5', true], ['catholic', '251–300', '5', true],
  ['ulsan', '301–350'], ['kyunghee', '351–400'], ['ajou', '401–450'], ['ewha', '401–450'],
  ['dankook', '451–500'], ['postech', '451–500'], ['chungang', '551–600'],
  ['inha', '601–650'], ['kyungpook', '601–650'], ['pusan', '601–650'], ['soonchunhyang', '651–700'],
  ['chonnam', '701–850'], ['chungbuk', '701–850'], ['chungnam', '701–850'], ['dongguk', '701–850'],
  ['gachon', '701–850'], ['hallym', '701–850'], ['jeonbuk', '701–850'], ['kangwon', '701–850'],
  ['konkuk', '701–850'], ['sejong', '701–850'],
], 'veritas-medicine');
report('QS', 2026, 'Engineering & Technology', [], ['engineering'], 'broad-field', 'postech-evaluation', [['postech', '67']]);
report('QS', 2026, 'Natural Sciences', [], ['science'], 'broad-field', 'postech-evaluation', [['postech', '64']]);
report('THE', 2025, 'Computer Science', ['cs'], [], 'subject', 'postech-evaluation', [['postech', '101–125']]);
report('THE', 2025, 'Engineering', [], ['engineering'], 'broad-field', 'postech-evaluation', [['postech', '69']]);
report('THE', 2025, 'Life Sciences', [], ['life-sciences'], 'broad-field', 'postech-evaluation', [['postech', '126–150']]);
report('THE', 2025, 'Physical Sciences', [], ['science'], 'broad-field', 'postech-evaluation', [['postech', '126–150']]);

rankingSources['edurank-methodology'] = {
  title: 'EduRank · 학문분야 연구성과 방법론',
  url: 'https://edurank.org/methodology/', kind: 'publisher',
  access: '공식 본문 확인 · 임시 방법론 요약본', publishedOn: null,
  limitation: '학문분야 페이지는 논문·인용 기반 연구성과 평가라고 명시합니다. 방법론의 OpenAlex·논문 연령·저자 소속 보정을 참고하되, 종합평가의 45% 연구·45% 비학술적 인지도·10% 동문 배점을 학문분야 산식으로 적용하지 않습니다. 학부·대학원과 현재 개설 전공을 구별하지 않으며 고교생 선호·교육력·입결 평가가 아닙니다.',
};

const additionalResearchSubjects = [
  ['Computer Science', ['cs'], 'cs', [
    ['snu', '85'], ['kaist', '126'], ['yonsei', '165'], ['korea', '242'], ['skku', '311'],
    ['hanyang', '380'], ['postech', '419'], ['kyunghee', '479'], ['kyungpook', '553'], ['ulsan', '594'],
    ['pusan', '618'], ['chungang', '676'], ['inha', '710'], ['ajou', '711'], ['sejong', '762'],
    ['catholic', '839'], ['yeungnam', '850'], ['chungnam', '853'], ['ewha', '902'], ['jeonbuk', '913'],
    ['chungbuk', '918'], ['dongguk', '927'], ['chonnam', '928'], ['konkuk', '955'], ['sogang', '1078'],
    ['gyeongsang', '1111'], ['pukyong', '1126'], ['soongsil', '1142'], ['gachon', '1181'], ['kangwon', '1202'],
    ['unist', '1216'], ['chosun', '1225'], ['seoultech', '1270'], ['hallym', '1333'], ['kr-3d2db909c0a0c989', '1344'],
    ['kookmin', '1364'], ['dankook', '1466'], ['hongik', '1472'], ['soonchunhyang', '1517'], ['keimyung', '1561'],
  ]],
  ['Artificial Intelligence (AI)', ['ai'], 'cs/ai', [
    ['kaist', '79'], ['snu', '83'], ['yonsei', '172'], ['korea', '198'], ['postech', '301'],
    ['hanyang', '310'], ['skku', '357'], ['pusan', '547'], ['kyungpook', '549'], ['kyunghee', '562'],
    ['chungang', '640'], ['ulsan', '649'], ['sejong', '661'], ['inha', '694'], ['yeungnam', '794'],
  ]],
  ['Human-Computer Interaction (HCI)', ['hci'], 'cs/hci', [
    ['kaist', '32'], ['yonsei', '104'], ['snu', '106'], ['skku', '153'], ['korea', '192'],
    ['hanyang', '233'], ['kyunghee', '306'], ['postech', '327'], ['chungang', '481'], ['sejong', '556'],
    ['kyungpook', '583'], ['unist', '589'], ['ajou', '665'], ['pusan', '690'], ['soongsil', '716'],
  ]],
  ['Industrial Engineering', ['industrial-engineering'], 'engineering/industrial', [
    ['snu', '103'], ['kaist', '162'], ['hanyang', '225'], ['yonsei', '283'], ['postech', '285'],
    ['skku', '297'], ['korea', '462'], ['pusan', '499'], ['ajou', '525'], ['inha', '591'],
  ]],
  ['Aerospace Engineering', ['aerospace'], 'engineering/aerospace', [
    ['snu', '70'], ['kaist', '101'], ['yonsei', '178'], ['hanyang', '240'], ['skku', '257'],
    ['korea', '296'], ['pusan', '300'], ['ulsan', '384'], ['postech', '389'], ['inha', '422'],
  ]],
  ['Automotive Engineering', ['automotive'], 'engineering/automotive', [
    ['hanyang', '41'], ['snu', '44'], ['kaist', '57'], ['korea', '146'], ['skku', '168'],
    ['pusan', '182'], ['yonsei', '238'], ['inha', '264'], ['ulsan', '362'], ['chungnam', '368'],
  ]],
  ['Marine Engineering', ['marine-engineering'], 'engineering/marine', [
    ['snu', '19'], ['pusan', '30'], ['kmou', '86'], ['kaist', '149'], ['inha', '167'],
    ['pukyong', '172'], ['ulsan', '299'], ['gyeongsang', '310'], ['mokpo-maritime', '311'], ['postech', '329'],
    ['hanyang', '355'], ['chungnam', '393'], ['skku', '397'], ['kr-62684c9ee147ca3c', '451'], ['jeju', '461'],
  ]],
  ['Education Majors', ['education'], 'liberal-arts/pedagogy', [
    ['snu', '324'], ['kaist', '484'], ['korea', '489'], ['yonsei', '541'], ['hanyang', '663'],
    ['chungang', '842'], ['ewha', '859'], ['skku', '875'], ['postech', '890'], ['snue', '987'],
    ['kyunghee', '1048'], ['kyungpook', '1061'], ['pusan', '1104'], ['knue', '1248'], ['inha', '1382'],
    ['hufs', '1504'], ['ajou', '1632'], ['chungnam', '1657'], ['chonnam', '1703'], ['sogang', '1829'],
  ]],
  ['Early Childhood Education', ['early-childhood'], 'liberal-arts/early-education', [
    ['ewha', '430'], ['korea', '501'], ['snu', '554'], ['pusan', '736'], ['kr-31f1e167c29c0374', '852'], ['yonsei', '937'],
  ]],
  ['Psychology', ['psychology'], 'psychology', [
    ['snu', '152'], ['yonsei', '165'], ['skku', '286'], ['korea', '326'], ['ulsan', '347'],
    ['kaist', '383'], ['catholic', '403'], ['kyunghee', '484'], ['hanyang', '488'], ['kyungpook', '654'],
  ]],
  ['Economics', ['economics'], 'economics', [
    ['snu', '176'], ['yonsei', '318'], ['korea', '353'], ['kaist', '421'], ['skku', '551'],
    ['hanyang', '659'], ['kyunghee', '761'], ['pusan', '920'], ['chungang', '933'], ['ewha', '968'],
    ['inha', '1022'], ['kyungpook', '1079'], ['sogang', '1093'], ['postech', '1094'], ['sejong', '1262'],
  ]],
  ['Business', ['business'], 'business', [
    ['snu', '125'], ['kaist', '170'], ['yonsei', '252'], ['korea', '324'], ['hanyang', '385'],
    ['skku', '432'], ['kyunghee', '554'], ['postech', '589'], ['pusan', '693'], ['chungang', '782'],
    ['kyungpook', '869'], ['inha', '904'], ['sejong', '930'], ['yeungnam', '933'], ['ajou', '996'],
  ]],
  ['Architecture', ['architecture'], 'art-design/architecture', [
    ['snu', '105'], ['kaist', '138'], ['kyungpook', '178'], ['yonsei', '238'], ['hanyang', '310'],
    ['postech', '328'], ['korea', '330'], ['skku', '385'], ['soongsil', '410'], ['kyunghee', '416'],
  ]],
  ['Nursing', ['nursing'], 'medicine/nursing', [
    ['yonsei', '219'], ['snu', '225'], ['catholic', '397'], ['skku', '441'], ['korea', '457'],
    ['ulsan', '504'], ['kyunghee', '539'], ['ewha', '555'], ['chungang', '624'], ['hanyang', '704'],
    ['ajou', '726'], ['kyungpook', '801'], ['hallym', '856'], ['chungnam', '893'], ['pusan', '899'],
  ]],
  ['Dentistry', ['dentistry'], 'medicine/dentistry', [
    ['yonsei', '40'], ['snu', '58'], ['kyungpook', '220'], ['kyunghee', '227'], ['catholic', '296'],
    ['pusan', '311'], ['dankook', '312'], ['chonnam', '360'], ['skku', '361'], ['chosun', '388'],
    ['korea', '400'], ['wonkwang', '406'], ['ulsan', '438'], ['jeonbuk', '450'], ['ewha', '486'],
  ]],
  ['Physical Therapy', ['physical-therapy'], 'medicine/physical-therapy', [
    ['yonsei', '143'], ['snu', '184'], ['kyunghee', '251'], ['skku', '253'], ['korea', '355'],
    ['catholic', '384'], ['ulsan', '414'], ['kaist', '448'], ['hanyang', '554'], ['pusan', '563'],
    ['chungang', '575'], ['kyungpook', '640'], ['inje', '672'], ['yeungnam', '680'], ['ewha', '691'],
    ['kr-b516dba10095b277', '697'], ['chungnam', '705'], ['keimyung', '710'], ['hallym', '715'], ['konkuk', '775'],
  ]],
  ['Veterinary', ['veterinary'], 'medicine/veterinary', [
    ['snu', '92'], ['jeonbuk', '324'], ['gyeongsang', '330'], ['konkuk', '373'], ['kangwon', '395'],
    ['kyungpook', '429'], ['chungbuk', '431'], ['yonsei', '482'], ['chungnam', '518'], ['korea', '525'],
    ['dankook', '607'], ['chonnam', '686'], ['ewha', '790'], ['chungang', '936'], ['pusan', '945'],
    ['chosun', '985'], ['yeungnam', '1028'], ['jeju', '1047'], ['skku', '1069'], ['kr-4a563575acc73506', '1121'],
  ]],
  ['Pharmacy', ['pharmacy'], 'medicine/pharmacy', [
    ['kaist', '135'], ['snu', '145'], ['chonnam', '283'], ['ewha', '309'], ['yonsei', '322'],
    ['skku', '337'], ['hanyang', '423'], ['postech', '453'], ['korea', '484'], ['kangwon', '490'],
    ['kyungpook', '515'], ['inha', '576'], ['yeungnam', '620'], ['pusan', '639'], ['gyeongsang', '673'],
  ]],
];
const researchSubjects = [
  ['Cyber Security', ['cybersecurity'], 'cs/cybersecurity', [
    ['snu', '95'], ['korea', '107'], ['kaist', '112'], ['yonsei', '205'], ['skku', '219'],
  ]],
  ['Robotics', ['robotics'], 'engineering/robotics', [
    ['kaist', '18'], ['snu', '39'], ['korea', '78'], ['hanyang', '86'], ['skku', '133'],
    ['yonsei', '153'], ['postech', '197'], ['pusan', '210'], ['chonnam', '376'], ['chungnam', '415'],
    ['ulsan', '441'], ['kyunghee', '500'], ['inha', '503'], ['kyungpook', '510'], ['ajou', '551'],
    ['chungang', '559'], ['seoultech', '562'], ['koreatech', '569'], ['unist', '573'], ['yeungnam', '640'],
  ]],
  ['Environmental Engineering', ['environmental-engineering'], 'engineering/environmental', [
    ['snu', '60'], ['korea', '158'], ['kaist', '162'], ['hanyang', '198'], ['pusan', '233'],
  ]],
  ['Public Health', ['public-health'], 'medicine/public', [
    ['snu', '157'], ['yonsei', '187'], ['korea', '328'], ['skku', '380'], ['catholic', '416'],
    ['ulsan', '476'], ['hanyang', '601'], ['ewha', '602'], ['kyunghee', '613'], ['kyungpook', '697'],
    ['ajou', '711'], ['chungang', '754'], ['hallym', '792'], ['pusan', '859'], ['konkuk', '1009'],
    ['chonnam', '1016'], ['chungnam', '1045'], ['gachon', '1062'], ['soonchunhyang', '1063'], ['kaist', '1081'],
  ]],
  ['Software Engineering', ['software-engineering'], 'cs/software-engineering', [
    ['kaist', '142'], ['snu', '240'], ['korea', '462'], ['yonsei', '469'], ['postech', '483'],
    ['kyunghee', '540'], ['skku', '573'], ['hanyang', '606'], ['kyungpook', '698'], ['pusan', '785'],
    ['soongsil', '871'], ['sejong', '895'], ['ajou', '950'], ['inha', '1010'], ['dongguk', '1037'],
    ['sogang', '1065'], ['ulsan', '1183'], ['chungang', '1199'], ['kookmin', '1240'], ['chungnam', '1279'],
  ]],
  ['Nuclear Engineering', ['nuclear'], 'engineering/nuclear', [
    ['kaist', '21'], ['snu', '40'], ['hanyang', '91'], ['korea', '98'], ['unist', '152'],
  ]],
  ['Biomedical Engineering', ['biomedical-engineering'], 'engineering/bioengineering', [
    ['snu', '34'], ['yonsei', '53'], ['postech', '100'], ['kaist', '135'], ['skku', '146'],
  ]],
  ['Nutrition and Food Science', ['nutrition', 'food-science'], 'chemistry/nutrition', [
    ['snu', '60'], ['korea', '134'], ['konkuk', '149'], ['kyunghee', '209'], ['kyungpook', '231'],
  ]],
];
for (const [subject, ids, path, rows] of [...additionalResearchSubjects, ...researchSubjects]) {
  const sourceId = `edurank-${ids[0]}-2026`;
  rankingSources[sourceId] = {
    title: `EduRank · ${subject} · South Korea (2026 갱신)`,
    url: `https://edurank.org/${path}/kr/`, kind: 'publisher',
    access: '공식 국가별 학문분야 본문 확인 · 2026-03-15 갱신', publishedOn: null,
    reviewedOn: additionalResearchSubjects.some(s => s[0] === subject) ? '2026-11-26' : '2026-11-25',
    limitation: `연구 논문·인용 기반 학문분야 자료입니다. 한국 페이지의 상위 ${rows.length}개 학교에 명시된 세계 순위만 수집했으며, 목록 위치에서 국내 순위를 만들지 않습니다. 전체 국내 대학 순위가 아니며 미수집은 낮은 순위를 뜻하지 않습니다. 대학 단위 연구평가로 학부·대학원·현행 전공 개설·캠퍼스별 값을 구별하지 않습니다.${ids.length > 1 ? ' 영양·식품과학 결합분야는 식품공학의 단독 평가가 아닙니다.' : ''}`,
  };
  report('EduRank', 2026, subject, ids, [], 'subject', sourceId, rows);
  report('EduRank', 2026, subject, ids, [], 'subject', 'edurank-methodology', rows);
}

export const publishedRankings = [...records.values()];
