import { fields, majors } from './catalog.js';

const aliases = {
  cs: /컴퓨터|전산|소프트웨어/, electrical: /전기|전자|정보통신/, mechanical: /기계|메카트로닉스|(?<!전)기전/,
  'chemical-engineering': /화학공|화공/, materials: /신소재|재료공|금속공/,
  civil: /토목|건설환경/, 'industrial-engineering': /산업공|산업시스템/,
  aerospace: /항공우주|항공기계|항공공/, nuclear: /원자력|핵공/,
  'environmental-engineering': /환경공/, 'energy-engineering': /에너지공/,
  'mining-engineering': /자원공|자원개발|광업/, 'biomedical-engineering': /의공|의용공|바이오메디컬/,
  automotive: /자동차/, 'automotive-it': /자동차IT|자동차소프트웨어/, 'future-mobility': /모빌리티/,
  'semiconductor-engineering': /반도체/, 'optical-engineering': /광학|광공|광기술/,
  'textile-engineering': /섬유/, 'safety-engineering': /안전공|산업안전/,
  'software-engineering': /소프트웨어/, ai: /인공지능|AI융합|AI학|AI공/,
  'data-science': /데이터|빅데이터/, cybersecurity: /정보보호|정보보안|사이버보안|사이버국방/,
  'information-systems': /정보시스템|경영정보/, 'game-engineering': /게임/,
  hci: /HCI|인간컴퓨터|휴먼컴퓨터/, 'computer-graphics': /컴퓨터그래픽/,
  'cloud-computing': /클라우드|네트워크/, 'embedded-systems': /임베디드|사물인터넷/,
  fintech: /핀테크/, business: /경영/, economics: /경제/, accounting: /회계/, finance: /금융|재무/,
  trade: /무역|국제통상/, entrepreneurship: /창업/, taxation: /세무|조세/,
  logistics: /물류|유통/, 'real-estate': /부동산/, physics: /물리학|응용물리/,
  biology: /생명과학|생물학|생물과/, chemistry: /(?<!문|생|의)화학(과|부)|응용화학(?!공)/,
  mathematics: /수학|수리과학/, statistics: /통계/, 'earth-science': /지구과학|지구시스템/,
  geology: /지질/, geophysics: /지구물리/, astronomy: /천문|우주과학/,
  'atmospheric-science': /대기과학|기상/, 'ocean-science': /해양과학|해양학/,
  'environmental-science': /환경과학|환경생태/, literature: /국어국문|한국어문|한국문학/,
  english: /영어영문|영문학|영미어문/, chinese: /중어중문|중국어|중국문학/,
  japanese: /일어일문|일본어|일본문학/, french: /불어불문|프랑스어|프랑스문학/,
  german: /독어독문|독일어|독일문학/, russian: /노어노문|러시아어|러시아문학/,
  spanish: /서어서문|스페인어|스페인문학/, history: /^(국사학|사학)(과|부|전공)?(?:$|\()|한국사학|동양사학|서양사학|역사학/,
  philosophy: /철학/, linguistics: /언어학/, 'modern-languages': /외국어|어문학/,
  archaeology: /고고/, 'religious-studies': /종교|신학|불교/, translation: /통역|번역/,
  social: /사회학과|사회학부/, psychology: /심리/, 'political-science': /정치|외교/,
  'public-administration': /행정/, 'social-work': /사회복지/, anthropology: /인류/,
  geography: /지리학/, 'library-science': /문헌정보|도서관/, 'international-studies': /국제학|국제개발/,
  'gender-studies': /여성학|젠더/, law: /법학|법률/, 'intellectual-property': /지식재산|특허/,
  'public-policy': /공공정책|정책학/, criminology: /경찰|범죄|교정/,
  medicine: /^(의학|의예)(과|부|전공)?$/, nursing: /간호/,
  'medical-science': /의생명|의과학/, 'anatomy-physiology': /해부|생리학/,
  'medical-informatics': /의료정보|의학정보/, 'public-health': /보건학|보건과학/,
  pharmacy: /^(약학|약과학)(과|부|전공)?$/, 'pharmaceutical-science': /제약|의약|신약/,
  'pharmaceutical-industry': /제약산업/, dentistry: /^(치의학|치의예)(과|부|전공)?$/,
  'dental-science': /구강생|치과재료/, 'digital-dentistry': /디지털치/,
  veterinary: /^(수의학|수의예)(과|부|전공)?$/, 'veterinary-biomedicine': /수의생|수의과학/,
  'animal-clinical-science': /수의임상|동물임상/, 'physical-therapy': /물리치료/,
  'occupational-therapy': /작업치료/, 'radiological-science': /방사선/,
  'clinical-laboratory': /임상병리/, 'dental-hygiene': /치위생/, 'emergency-medical': /응급구조/,
  'health-administration': /보건행정|보건관리|병원경영/, 'speech-therapy': /언어치료|언어재활/,
  nutrition: /식품영양|영양학/, rehabilitation: /재활/,
  education: /^(교육학(과|부|전공)?|교육과)(?:$|\()/, teaching: /교육/, 'early-childhood': /유아교육/,
  'elementary-education': /초등교육/, 'special-education': /특수교육/,
  'korean-education': /국어교육/, 'english-education': /영어교육/, 'math-education': /수학교육/,
  'science-education': /과학교육|물리교육|화학교육|생물교육|지구과학교육/,
  'social-education': /사회교육|역사교육|지리교육|윤리교육/, 'physical-education': /체육교육/,
  'lifelong-education': /평생교육/, 'learning-sciences': /학습과학/,
  'educational-technology': /교육공학|교육테크놀로지/, 'educational-counseling': /교육상담|상담교육/,
  architecture: /건축학|건축과|건축설계/, 'architectural-engineering': /건축공|건설공/,
  'urban-planning': /도시공|도시계획/, 'landscape-architecture': /조경/,
  'interior-architecture': /실내건축|실내디자인/, agriculture: /농학|농업|작물|식물자원/,
  horticulture: /원예/, forestry: /산림|목재|임학/, 'animal-science': /동물자원|축산|동물생명/,
  'food-science': /식품공|식품과학/, 'agricultural-economics': /농업경제|농경제/,
  'agricultural-engineering': /농업공|농공|바이오시스템|생물산업기계/,
  'plant-medicine': /식물의학|식물병리|식물보호/, 'rural-development': /농촌|지역개발/,
  biotechnology: /생명공|바이오공/, bioinformatics: /생물정보|생명정보|바이오정보/,
  neuroscience: /뇌과학|신경과학/, microbiology: /미생물/, biochemistry: /생화학/,
  biomaterials: /생체재료|생체소재/, bioprocess: /바이오공정/,
  design: /디자인/, 'visual-design': /시각디자인|시각정보/,
  'industrial-design': /산업디자인|제품디자인/, 'fashion-design': /패션|의상|의류/,
  'digital-design': /디지털디자인|미디어디자인/, 'craft-design': /공예/,
  animation: /애니메이션/, fineart: /미술(?!사)|회화|조형/, painting: /서양화|회화/,
  'korean-painting': /동양화|한국화/, sculpture: /조소|조각/, 'art-history': /미술사/,
  'art-management': /예술경영|문화예술경영/, photography: /사진/,
  music: /음악|작곡|성악|관현악|피아노|국악/, piano: /피아노/,
  'orchestral-music': /관현악|기악|현악|관악/, 'vocal-music': /성악/,
  composition: /작곡/, 'korean-music': /국악|한국음악/, 'practical-music': /실용음악/,
  theater: /연극|연기|뮤지컬/, 'performing-arts': /공연예술/, acting: /연기/,
  'theater-directing': /연극연출/, playwriting: /극작/, 'stage-design': /무대미술|무대디자인/,
  dance: /무용|댄스/, communication: /커뮤니케이션|언론|미디어학/,
  journalism: /신문방송|언론정보|저널리즘/, advertising: /광고|홍보/,
  film: /영화|영상학|영상과/, 'cultural-contents': /문화콘텐츠/,
  'broadcast-production': /방송영상|영상제작|방송제작/, webtoon: /만화|웹툰/,
  tourism: /관광/, 'hotel-management': /호텔경영|호텔관광/,
  'hospitality-management': /Hospitality|호스피탈리티/i, 'culinary-arts': /조리|외식/,
  convention: /컨벤션|이벤트|MICE/i, 'aviation-service': /항공서비스|항공운항서비스/,
  'leisure-studies': /레저|여가/, 'marine-engineering': /조선|해양공/,
  'nautical-science': /항해|선박운항/, 'marine-systems': /기관공|해양기관/,
  fisheries: /수산|양식/, aquaculture: /양식/, 'fish-resources': /수산자원/,
  'fish-medicine': /수산생명의학/, 'fisheries-economics': /수산경영|해양수산/,
  'marine-biotechnology': /해양생명|해양바이오/, 'maritime-logistics': /해운|항만/,
  sports: /체육|스포츠|운동/, 'sports-science': /스포츠과학|운동과학|체육/,
  'sports-management': /스포츠산업|스포츠경영/, 'exercise-prescription': /운동처방|건강운동/,
  'sports-coaching': /스포츠지도|체육지도|스포츠코칭/, 'sports-youth': /스포츠청소년/,
  taekwondo: /태권도/, 'adapted-sports': /특수체육|장애인스포츠/,
  'traditional-architecture': /전통건축/, 'traditional-landscape': /전통조경/,
  'heritage-conservation': /보존과학|문화재보존|문화유산보존|국가유산보존/,
  'traditional-crafts': /전통미술|전통공예/, 'intangible-heritage': /무형유산|무형문화/,
  'heritage-management': /문화재관리|문화유산관리|국가유산관리/,
  'heritage-archaeology': /문화유산|고고/, 'digital-heritage': /디지털유산|디지털문화재/,
};
const majorFields = new Map(fields.flatMap(f => f.disciplines.map(m => [m.id, f.id])));
const defaults = { '01': 'humanities', '02': 'social-sciences', '03': 'education', '04': 'engineering', '05': 'science', '06': 'health', '07': 'arts' };

export function classifyDepartment(name, code = '') {
  const normalized = name.replace(/\s/g, '').replace(/\((?:학[·ㆍ]?연|학과간|산학|협동)[^)]*\)?/g, '');
  const family = code.match(/^[A-Z](\d{2})/)?.[1];
  const teacherTraining = family === '03' || /(?:물리|화학|생물|지구과학|수학|국어|영어|역사|지리|체육)교육/.test(normalized);
  const majorIds = majors.filter(m => {
    if (teacherTraining && majorFields.get(m.id) !== 'education') return false;
    const pattern = aliases[m.id];
    return pattern ? pattern.test(normalized) : normalized.includes(m.name.replace(/[·\s]/g, ''));
  }).map(m => m.id);
  const fieldIds = [...new Set(majorIds.map(id => majorFields.get(id)))];
  if (!fieldIds.length && defaults[family]) fieldIds.push(defaults[family]);
  return { majorIds, fieldIds };
}

export function summarizePrograms(programs) {
  const fieldIds = [...new Set(programs.flatMap(p => p.fieldIds))];
  const majorIds = [...new Set(programs.flatMap(p => p.majorIds))];
  const counts = (records, key) => {
    const result = {};
    for (const p of records) for (const id of p[key]) result[id] = (result[id] || 0) + 1;
    return result;
  };
  const scopes = new Map();
  for (const p of programs) {
    const key = JSON.stringify([p.degree, p.region]);
    if (!scopes.has(key)) scopes.set(key, { degree: p.degree, region: p.region, records: [] });
    scopes.get(key).records.push(p);
  }
  return {
    programCount: programs.length,
    undergraduateCount: programs.filter(p => ['학사', '전문학사', '예술사'].includes(p.degree)).length,
    fieldIds, majorIds, degreeNames: [...new Set(programs.map(p => p.degree))],
    fieldCounts: counts(programs, 'fieldIds'), majorCounts: counts(programs, 'majorIds'),
    majorDegrees: Object.fromEntries(majorIds.map(id => [id, [...new Set(programs.filter(p => p.majorIds.includes(id)).map(p => p.degree))]])),
    programScopes: [...scopes.values()].map(({ records, ...scope }) => ({
      ...scope, count: records.length, fieldCounts: counts(records, 'fieldIds'), majorCounts: counts(records, 'majorIds'),
    })),
  };
}
