import { getUniversityById, fields, directorySources, directoryStats } from './data.js';
import { universityIntroductionData, introductionStats } from './university-introduction-data.js';

export { introductionStats };

export const reviewedIntroductions = {
  '서울대학교': {
    history: '1946년 여러 고등교육기관을 통합해 출범했으며, 2011년 국립대학법인으로 전환했습니다.',
    character: '인문·사회·자연·공학·의학·예술을 아우르는 종합대학으로, 관악캠퍼스를 중심으로 교육·연구를 이어 왔습니다.',
  },
  '한국과학기술원': {
    history: '1971년 대학원 중심의 한국과학원으로 출발했으며, 1989년 한국과학기술대학과 통합해 대덕캠퍼스로 이전했습니다.',
    character: '기초과학·공학 연구와 과학기술 인재 양성을 중심에 둔 이공계 특성화 교육기관입니다.',
  },
  '포항공과대학교': {
    history: '1986년 포항에 설립된 이공계 연구중심 대학입니다.',
    character: '소수정예 과학기술 교육과 산학연 협력을 지향하며, 방사광가속기 같은 대형 연구시설과 연결된 연구가 특징입니다.',
  },
  '연세대학교': {
    history: '1885년 광혜원으로 이어지는 의료교육의 역사와 연희전문학교의 전통을 바탕으로, 1957년 연희대학교와 세브란스 의과대학이 통합했습니다.',
    character: '의료교육의 역사와 인문·사회·자연·공학을 함께 갖춘 종합대학이라는 성격을 지닙니다.',
  },
  '고려대학교': {
    history: '1905년 보성전문학교로 출발해 1946년 종합대학으로 승격하면서 고려대학교라는 이름을 사용하게 됐습니다.',
    character: '인문·사회·이공·의학을 함께 갖추었으며, 4·18 의거와 같은 학생운동의 역사로도 알려져 있습니다.',
  },
  '성균관대학교': {
    history: '1398년 설립된 성균관의 전통을 계승하며, 현대 성균관대학은 1946년 설립 인가를 받았습니다.',
    character: '서울의 인문사회과학캠퍼스와 수원의 자연과학캠퍼스로 나뉜 교육·연구 체제가 특징입니다.',
  },
  '한양대학교': {
    history: '1939년 동아공과학원에서 출발해 1959년 종합대학으로 개편됐습니다.',
    character: '공학교육의 뿌리를 가진 종합대학으로, 기업·연구소와 연계한 산학연 협력 과정을 운영해 왔습니다.',
  },
  '서강대학교': {
    history: '예수회가 1960년 서울 마포구에 설립한 가톨릭계 대학입니다.',
    character: '예수회 교육 전통을 바탕으로 인문·사회·자연·공학 분야의 교육을 함께 제공합니다.',
  },
  '중앙대학교': {
    history: '유치원 교사 양성을 위한 보육교육의 역사를 바탕으로 성장해 1953년 종합대학으로 개편됐습니다.',
    character: '서울과 안성에 교육 기반을 두고 있으며, 예술·약학을 포함한 다양한 분야를 운영합니다.',
  },
  '경희대학교': {
    history: '1949년 신흥초급대학으로 출발해 1960년 경희대학교로 교명을 바꿨습니다.',
    character: '서울·국제캠퍼스를 중심으로 교육을 운영하며, 후마니타스 칼리지를 통한 교양교육도 학교의 특징입니다.',
  },
  '이화여자대학교': {
    character: '여성 고등교육의 역사를 가진 종합대학으로, 인문·사회·자연·공학·의학·예술에 걸친 교육과정을 갖추고 있습니다.',
  },
  '홍익대학교': {
    history: '1946년 홍문대학관으로 출발했으며, 1971년 종합대학으로 승격됐습니다.',
    character: '미술·디자인·건축 분야와의 연관성이 잘 알려져 있으며, 서울 홍대앞 문화권의 중심에 자리합니다.',
  },
  '건국대학교': {
    history: '1946년 조선정치학관으로 시작해 1959년 종합대학 승격과 함께 건국대학교로 이름을 바꿨습니다.',
    character: '수의학·축산·부동산 관련 교육의 전통을 지니며, 인문·사회·이공·의학을 함께 갖춘 종합대학입니다.',
  },
  '숭실대학교': {
    history: '1897년 평양의 숭실학당에서 시작해 1954년 서울에서 재건된 개신교계 대학입니다.',
    character: '신사참배 거부와 평양 숭실의 역사, 오늘날의 컴퓨팅·AI 분야 교육이 학교 소개의 주요 축입니다.',
  },
  '세종대학교': {
    history: '1940년 경성인문중등학원에서 시작했으며, 1978년 남녀공학 전환과 함께 세종대학이라는 이름을 사용했습니다.',
    character: '호텔·관광, 애니메이션·공연예술과 함께 소프트웨어·AI 분야를 교육의 주요 영역으로 두고 있습니다.',
  },
  '숙명여자대학교': {
    history: '1906년 순헌황귀비가 세운 명신여학교를 모체로 하며, 1955년 종합대학으로 승격했습니다.',
    character: '여성 고등교육의 전통을 이어 온 대학으로, 용산캠퍼스와 르 꼬르동 블루 교육기관의 연계도 특징입니다.',
  },
  '한국외국어대학교': {
    character: '외국어·지역학 교육에 특성화된 대학으로, 서울과 용인에 교육 기반을 두고 있습니다.',
  },
  '서울시립대학교': {
    history: '1918년 경성공립농업학교를 전신으로 하는 서울 소재 공립 종합대학입니다.',
  },
  '아주대학교': {
    history: '한·불 기술교육 협력을 배경으로 1973년 아주공업초급대학으로 개교해 1981년 종합대학으로 개편됐습니다.',
    character: '공학교육에서 출발해 의학·경영·인문사회 분야로 확대된 수원 소재 대학입니다.',
  },
  '부산대학교': {
    history: '1946년 설립된 부산·경남 지역의 거점국립대학교입니다.',
    character: '부산·아미·밀양·양산에 교육·연구 기반을 두고 인문사회·이공·의료 분야를 함께 운영합니다.',
  },
  '경북대학교': {
    history: '대구의 사범·의학·농학 교육기관 등을 바탕으로 1951년 종합대학으로 출범했습니다.',
    character: '대구·경북 지역의 거점국립대학교로, 대구와 상주에 교육 기반을 두고 있습니다.',
  },
  '전남대학교': {
    history: '1952년 출범한 거점국립대학교입니다.',
    character: '광주를 중심으로 여수·화순에도 교육·연구 기반을 두고 인문사회·이공·의료 분야를 운영합니다.',
  },
  '전북대학교': {
    history: '1947년 설립된 전북 지역의 거점국립대학교입니다.',
    character: '전주를 중심으로 익산·고창·정읍 등에도 교육·연구 기반을 두고 있습니다.',
  },
  '충북대학교': {
    history: '1951년 청주초급농과대학으로 출발해 종합대학으로 발전한 충북 지역의 거점국립대학교입니다.',
  },
  '광주과학기술원': {
    history: '1993년 설립돼 1995년 석사과정을 시작했으며, 2010년부터 학사과정도 운영하고 있습니다.',
    character: '광주에 자리한 과학기술 연구중심 교육기관으로, 대학원 교육과 기초·응용 연구가 학교의 중심입니다.',
  },
  '대구경북과학기술원': {
    history: '2004년 연구기관으로 출범한 뒤 2011년 대학원, 2014년 학부 교육을 시작했습니다.',
    character: '대구에 자리한 과학기술 특성화 교육·연구기관입니다.',
  },
  '울산과학기술원': {
    character: '울산의 산업 기반과 연계한 과학기술 연구와 산학협력을 설립 목적으로 삼은 특성화 교육기관입니다.',
  },
  '한국에너지공과대학교': {
    history: '2022년 문을 연 에너지 분야 특성화 대학입니다.',
    character: '에너지공학 교육·연구를 중심에 두며, 나주에 교육 기반을 두고 있습니다.',
  },
  '한국교원대학교': {
    history: '1984년 설립된 국립 종합교원양성대학입니다.',
    character: '유아·초등·중등·특수교육 교원 양성과 현직 교원 연수, 교육연구를 함께 맡는 것이 특징입니다.',
  },
  '한국예술종합학교': {
    history: '1993년 예술 전문인력 양성을 위해 개교한 국립 예술교육기관입니다.',
    character: '음악·연극·영상·무용·미술·전통예술을 아우르는 실기·이론 교육이 중심입니다.',
  },
  '한국체육대학교': {
    history: '1976년 설립돼 1977년 개교한 서울 소재 국립 체육대학입니다.',
    character: '스포츠 실기와 체육 관련 학문을 중심으로 교육하는 특성화 대학입니다.',
  },
  '한국전통문화대학교': {
    history: '2000년 전통문화·문화유산 분야 전문인력 양성을 위해 설립된 부여 소재 국립대학입니다.',
    character: '전통문화의 계승과 문화유산 보존·관리·활용에 관련된 교육을 중심에 둡니다.',
  },
  '국립한국해양대학교': {
    character: '해기사 양성과 해운·해양 관련 연구를 중심에 두며, 실습선과 승선교육 시설을 갖춘 해양 특성화 대학입니다.',
  },
  '국립목포해양대학교': {
    history: '1950년 개교한 목포수산상선학교를 모체로 하는 국립대학입니다.',
    character: '해사·해양공학 교육과 실습선 승선교육을 함께 운영하는 것이 특징입니다.',
  },
  '한국항공대학교': {
    history: '1952년 교통부 산하 항공교육 과정에서 출발해 1968년 한국항공대학으로 개편됐습니다.',
    character: '항공우주공학·항공운항·항공교통물류 등 항공 관련 분야에 특성화되어 있습니다.',
  },
  '한국공학대학교': {
    history: '한국산업기술대학교라는 이름을 사용하다 2022년 한국공학대학교로 교명을 바꿨습니다.',
    character: '실험·실습과 산학협력에 무게를 두며, 학생·교수·기업 연구원이 함께하는 엔지니어링 하우스를 운영합니다.',
  },
  '한국기술교육대학교': {
    character: '고용노동부가 설립한 대학으로, 직업훈련·기술교육 인력 양성과 실무 중심 공학교육에 초점을 둡니다.',
  },
  '동아방송예술대학교': {
    history: '1997년 방송 전문 고등교육기관으로 개교했으며, 이후 방송예술 분야를 중심으로 교명을 변경해 왔습니다.',
    character: '방송·영상·공연예술 분야의 제작과 실무교육에 특성화된 대학입니다.',
  },
  '인하대학교': {
    history: '1954년 인하공과대학으로 개교했으며, 교명은 인천과 하와이의 인연에서 유래했습니다.',
    character: '공학교육을 뿌리로 성장한 인천 소재 종합대학입니다.',
  },
  '국민대학교': {
    history: '1946년 설립됐으며, 1981년 종합대학으로 승격했습니다.',
    character: '디자인·자동차 분야의 교육과 실무 중심 교육을 학교의 주요 특징으로 소개하고 있습니다.',
  },
  '동국대학교': {
    history: '1906년 불교계가 세운 명진학교에서 시작해 1953년 종합대학으로 승격했습니다.',
    character: '불교 교육의 전통을 가진 종합대학으로, 서울 본교와 경주 WISE캠퍼스의 이력은 구분해 확인해야 합니다.',
  },
  '서울과학기술대학교': {
    history: '1910년 공립어의동실업보습학교를 모체로 하며, 서울산업대학교를 거쳐 2010년 현재 교명으로 바뀌었습니다.',
    character: '공업·기술교육의 역사를 가진 국립대학으로, 2012년 산업대학에서 일반대학으로 전환했습니다.',
  },
  '서울예술대학교': {
    character: '안산과 서울에 교육 기반을 두고 연극·방송·영상·공연 등 예술 분야의 전문교육을 제공합니다.',
  },
  '충남대학교': {
    character: '대전에 위치한 거점국립대학교로, 인문사회·이공·농생명·의료 분야를 함께 운영합니다.',
  },
  '강원대학교': {
    history: '1947년 설립된 강원 지역의 거점국립대학교입니다.',
  },
  '제주대학교': {
    character: '제주 지역의 거점국립대학교로, 해양·농생명 분야를 포함한 다양한 전공을 운영합니다.',
  },
  '경상국립대학교': {
    character: '진주농과대학으로 이어지는 교육의 역사를 가진 경남 지역의 국립대학입니다.',
  },
  '단국대학교': {
    history: '1947년 서울에서 개교했으며, 2007년 서울캠퍼스를 용인 죽전으로 이전했습니다.',
    character: '죽전과 천안의 이원화 캠퍼스를 두고 정보통신·문화콘텐츠와 의생명·외국어 분야 등을 운영합니다.',
  },
  '가천대학교': {
    history: '2012년 가천의과학대학교와 경원대학교의 통합으로 현재의 대학이 출범했습니다.',
    character: '성남과 인천에 교육 기반을 두고 의학·보건과 인문사회·이공 분야를 함께 운영합니다.',
  },
  '국립부경대학교': {
    history: '1996년 부산수산대학교와 부산공업대학교가 통합해 출범했으며, 2023년 현재 교명으로 변경됐습니다.',
    character: '수산·해양 교육과 공학교육의 역사를 함께 가진 부산 소재 국립대학입니다.',
  },
  '경안대학원대학교': {
    history: '2004년 경안신학대학원대학교로 설립 인가를 받아 2005년 개교했으며, 2020년 현재 교명으로 변경했습니다.',
    character: '안동에 소재한 대학원대학으로 석사과정 교육을 운영해 왔습니다.',
    sources: [{
      title: '경안대학원대학교 공식 학교역사 · 2020년 교명 변경',
      url: 'https://gyeongan.ac.kr:8023/board/index.php?doc=program/doc.php&do_id=7',
      reviewedOn: '2026-11-26',
    }],
  },
};

const majorNames = new Map(fields.flatMap(f => f.disciplines.map(d => [d.id, d.name])));

export function getUniversityIntroduction(u) {
  const facts = universityIntroductionData[u.id];
  const reviewed = facts?.scope === 'institution' ? reviewedIntroductions[u.name] : undefined;
  const historical = ['closed', 'merged'].includes(u.lifecycle.state);
  const parent = getUniversityById(u.parentId);
  const source = directorySources[u.sourceId];
  const sources = [{ title: source.title, url: source.url, reviewedOn: directoryStats.reviewedOn }];
  if (reviewed?.sources) sources.push(...reviewed.sources);
  const examples = Object.entries(u.majorCounts || {}).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([id]) => majorNames.get(id)).filter(Boolean).slice(0, 2);
  if (u.degreeNames.length) sources.push({
    title: directorySources['official-departments'].title, url: directorySources['official-departments'].url, reviewedOn: directoryStats.reviewedOn,
  });
  let history = reviewed?.history;
  if (!history && facts?.years.length) {
    history = `설립 연혁에는 ${facts.years.map(year => `${year}년`).join('·')}의 이력이 기록되어 있습니다.`;
  }
  if (!history) history = parent ? `${parent.name}에 소속된 ${u.kind}입니다.`
    : `${u.region} 소재 ${u.kind}이며, ${u.year}년 공시자료에 등재되어 있습니다.`;
  if (historical) {
    const status = u.lifecycle.integrationAuthorizedOn ? `${u.lifecycle.integrationAuthorizedOn} 폐지·통합 인가 기록이 있는`
      : `${u.lifecycle.closedOn || `${u.lifecycle.year}년`} ${u.lifecycle.state === 'closed' ? '폐교' : '통합'}된`;
    history = `${status} 과거 공시 기관${facts?.years.length
      ? `으로, 설립 연혁에는 ${facts.years.map(year => `${year}년`).join('·')}의 이력이 기록되어 있습니다.` : '입니다.'}`;
    sources.push({ title: u.lifecycle.source.title, url: u.lifecycle.source.url, reviewedOn: directoryStats.reviewedOn });
  }
  const character = reviewed?.character || (facts?.scope === 'network'
    ? '한국폴리텍대학 체계의 직업·기술교육 캠퍼스로, 공시 학과에서 기술 분야 교육과정을 확인할 수 있습니다.'
    : examples.length ? `${historical ? '과거 ' : ''}공시 학과에는 ${examples.join('·')} 관련 과정이 ${historical ? '기록되어' : '포함되어'} 있습니다.`
      : u.financialOnly ? '등록금·장학금 자료로 확인한 기관이며 학과 공시는 아직 연결되지 않았습니다.'
        : `${u.degreeNames.join('·') || '학위 확인이 필요한'} 과정의 학과 공시를 확인할 수 있습니다.`);
  const alumni = facts?.alumni || [];
  if (facts) sources.push(facts.source, ...alumni.flatMap(a => [a.source,
    { title: `${a.name} · 학력 교차 확인 (${a.qualification})`, url: a.wikidataUrl, reviewedOn: facts.source.reviewedOn }]));
  return {
    sentences: [history, character, ...(alumni.length ? [`이 학교에서 수학한 인물로는 ${alumni.map(a => a.name).join('·')} 등이 있습니다.`] : [])],
    alumni, sources, hasWikipedia: !!facts, wikipediaScope: facts?.scope || null,
  };
}

export function renderUniversityIntroduction(u, escape) {
  const introduction = getUniversityIntroduction(u);
  return `<p class="school-introduction">${introduction.sentences.map(escape).join(' ')}</p>`;
}

export function renderIntroductionSources(u, escape) {
  const introduction = getUniversityIntroduction(u);
  return `<details class="school-introduction-sources"><summary>학교 소개·출신 인물 근거</summary>
    <p>학교 소개는 출처의 사실을 요약한 문구이며 위키 문장을 전재하지 않습니다. 설립 연혁은 전신·인가·개교 시점이 다를 수 있고, 공시 교육분야를 유명세·순위로 해석하지 않습니다. 소개 인물은 일부 예시이며 동문 순위가 아닙니다. 졸업·중퇴·수료 등 학적은 인물 원문을 확인하세요. 명예학위·최고위과정만 확인된 인물은 제외하며, 본교 동문을 분교·소속 대학원의 동문으로 옮겨 쓰지 않습니다.</p>
    ${!introduction.hasWikipedia ? '<p>이 기관 범위의 독립 위키 문서는 확인하지 못해 공식 공시 사실만 소개합니다.</p>' : ''}
    ${introduction.wikipediaScope === 'network' ? '<p>위키백과는 한국폴리텍대학 공통 체계를 설명하는 자료입니다. 개별 캠퍼스의 개교 연도나 동문 근거로 사용하지 않습니다.</p>' : ''}
    ${!introduction.alumni.length ? '<p>이 기관에 귀속되는 출신 인물의 학력을 교차 확인하지 못했습니다. 유명 동문이 없다는 뜻이 아닙니다.</p>' : ''}
    <ul>${introduction.sources.map(source => `<li><a href="${escape(source.revisionUrl || source.url)}" target="_blank" rel="noopener noreferrer">${source.revisionUrl ? '위키백과 · ' : source.url.startsWith('https://www.wikidata.org/') ? 'Wikidata · ' : ''}${escape(source.title)}</a> · 확인 ${escape(source.reviewedOn)}</li>`).join('')}</ul></details>`;
}
