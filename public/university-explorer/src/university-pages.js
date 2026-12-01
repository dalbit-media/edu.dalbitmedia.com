import { universities, fields, getUniversityById, getDomesticRankingGroups, domesticRankingGroups, directoryStats, directorySources, getDirectoryInstitutions, getVerifiedPrograms } from './data.js';
import { institutionWarning } from './institution-warnings.js';
import { renderApplicantFacts, renderFinancialDetails, programCount, renderAdmissionsDetails, renderAdmissionsRows } from './university-facts.js';
import { getNationalRankingEvidence, getNationalUniversityRows } from './data.js';
import { currentUniversityId, universityPath } from './navigation.js';

const pageState = { query: '', region: 'all', scope: 'roots', type: 'all', risk: 'all', programQuery: '', degree: 'all', college: 'all', tab: 'departments' };
const disclosureRequests = new Map();
let currentPrograms = [];
let currentSchoolId = '';
let helpers;

export function bookmarkButton(u, { saved, escape, icon }) {
  const active = saved.includes(u.id);
  return `<button class="save-button ${active ? 'saved' : ''}" data-save="${escape(u.id)}" aria-label="${escape(u.name)} 관심 ${active ? '해제' : '저장'}" aria-pressed="${active}">${icon('bookmark')}</button>`;
}

export function loadInstitutionDisclosure(path, expectedCount) {
  if (!disclosureRequests.has(path)) {
    disclosureRequests.set(path, fetch(path).then(async response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const rows = await response.json();
      if (!Array.isArray(rows) || rows.length !== expectedCount) throw new Error(`Incomplete institution disclosure: ${path}`);
      return rows;
    }).catch(error => {
      disclosureRequests.delete(path);
      throw error;
    }));
  }
  return disclosureRequests.get(path);
}

export function schoolLink(u, crest, escape, className = 'verified-school', current = false) {
  return `<span class="school-link"><a class="${className}" href="${universityPath(u.id)}"${current ? ' aria-current="page"' : ''}>${crest(u)}<span><strong>${escape(u.name)}</strong></span></a>${institutionWarning(u, escape)}</span>`;
}

export function renderSchoolDirectory(target, ui) {
  helpers = ui;
  const { escape, icon } = ui;
  target.innerHTML = `<section class="school-directory"><div class="workspace-controls"><button class="mobile-menu icon-button" data-action="menu" aria-label="메뉴 열기" aria-controls="college-sidebar" aria-expanded="false">${icon('menu')}</button><a href="${ui.rankingPath}" class="text-button">탐색 도구 ${icon('arrow')}</a><h1>전체 대학</h1></div>
    <p class="domestic-guidance">대교협 공시자료 ${directoryStats.sourceYear}년 기준 · 대학·전문대·원격대·대학원대학 및 소속 대학원. 공시 등재는 현재 기관평가·전공 인증을 뜻하지 않습니다.</p>
    <div class="school-directory-filters"><label>대학 검색<input id="school-query" type="search" value="${escape(pageState.query)}" placeholder="학교명·영문명" /></label>
    <label>구분<select id="school-scope">${[['roots', '대학·주요 공시기관'], ['undergraduate', '대학·전문대·원격대'], ['junior', '전문·기능대학'], ['graduate', '대학원 전체'], ['historical', '폐교·통합 이력'], ['all', '공시 기관 전체 · 이력 포함']].map(([id, name]) => `<option value="${id}" ${id === pageState.scope ? 'selected' : ''}>${name}</option>`).join('')}</select></label>
    <label>지역<select id="school-region"><option value="all">전국</option>${[...new Set(universities.flatMap(u => u.regions))].sort((a, b) => a.localeCompare(b, 'ko')).map(r => `<option ${r === pageState.region ? 'selected' : ''}>${escape(r)}</option>`).join('')}</select></label>
    <label>설립<select id="school-type"><option value="all">전체</option>${[...new Set(universities.map(u => u.establishment))].sort().map(t => `<option ${t === pageState.type ? 'selected' : ''}>${escape(t)}</option>`).join('')}</select></label>
    <label>주의사항<select id="school-risk">${[['all', '전체'], ['financial', '공식 경영위기'], ['restricted', '학자금 제한 전체']].map(([value, label]) => `<option value="${value}" ${value === pageState.risk ? 'selected' : ''}>${label}</option>`).join('')}</select></label></div>
    <div id="school-directory-results"></div></section>`;
  renderSchoolMatches();
}

function renderSchoolMatches() {
  const { crest, escape } = helpers;
  const matches = getDirectoryInstitutions(universities, pageState);
  document.querySelector('#school-directory-results').innerHTML = `<p class="directory-count" role="status">${matches.length}개 기관 · 가나다순 · 순위 아님</p><div class="institution-grid">${matches.map(u => `<article class="institution-card">${schoolLink(u, crest, escape)}<small>${escape(u.kind)} · ${escape(u.region)} · ${escape(u.establishment)}</small><span>${u.lifecycle.state === 'closed' ? `${u.lifecycle.year}년 폐교 · 역사 자료` : u.lifecycle.state === 'merged' ? `${u.lifecycle.year}년 통합${u.lifecycle.integrationAuthorizedOn ? ' 인가' : ''} · ${escape(u.lifecycle.successor)}` : u.financialOnly ? '재정자료 추가 등재 · 학과 공시 미연결' : `학과 공시 ${u.programCount}건`}${u.parentId ? ' · 소속 대학원' : ''}</span></article>`).join('')}</div>${matches.length ? '' : '<p class="empty-state">조건에 맞는 공시 기관이 없습니다.</p>'}`;
}

export async function renderSchoolPage(id, target, ui) {
  helpers = ui;
  const { escape, crest, icon, rankFacts } = ui;
  const u = getUniversityById(id);
  if (!u) { target.innerHTML = '<section class="empty-state"><h1>대학을 찾을 수 없습니다</h1><a href="/universities/">전체 대학 보기</a></section>'; return; }
  const introductionsPromise = import('./university-introductions.js');
  if (currentSchoolId !== id) {
    pageState.programQuery = ''; pageState.degree = 'all'; pageState.college = 'all'; pageState.tab = 'departments';
    currentSchoolId = id; currentPrograms = [];
  }
  document.title = `${u.name} — 대학 탐색기`;
  const children = universities.filter(s => s.parentId === id);
  const parent = getUniversityById(u.parentId);
  const evidence = [...getNationalRankingEvidence().filter(e => e.universityId === id), ...domesticRankingGroups.flatMap(g => {
    const discipline = g.majorIds[0] || g.referenceMajorIds[0] || `${g.fieldIds[0]}-overall`;
    return getDomesticRankingGroups(discipline).filter(result => result.id === g.id)
      .flatMap(result => result.entries.filter(e => e.universityId === id));
  })];
  const source = directorySources[u.sourceId];
  const successor = universities.find(s => s.name.replace(/^국립/, '') === u.lifecycle.successor?.replace(/^국립/, ''));
  const official = fields.flatMap(f => getVerifiedPrograms({ discipline: `${f.id}-overall` }))
    .filter(p => p.universityId === id);
  const uniqueOfficial = [...new Map(official.map(p => [p.id, p])).values()];
  const competition = getNationalUniversityRows().find(r => r.universityId === id)?.competitionTotal;
  const historical = ['closed', 'merged'].includes(u.lifecycle.state);
  const tabs = [['departments', '학과·전공'], ['admissions', '입학·전형'], ['costs', '등록금·장학'], ['campus', '캠퍼스·생활']];
  const panel = tab => `id="school-panel-${tab}" role="tabpanel" aria-labelledby="school-tab-${tab}" tabindex="0"${pageState.tab === tab ? '' : ' hidden'}`;
  target.innerHTML = `<section class="school-page">
    <div class="workspace-controls"><button class="mobile-menu icon-button" data-action="menu" aria-label="메뉴 열기" aria-controls="college-sidebar" aria-expanded="false">${icon('menu')}</button><a class="text-button" href="${ui.rankingPath}">순위로 돌아가기</a><a class="text-button" href="/universities/">전체 대학</a></div>
    <div class="school-page-heading">${crest(u, true)}<div class="school-page-title"><h1>${escape(u.name)} ${institutionWarning(u, escape)}</h1>${u.en ? `<p>${escape(u.en)}</p>` : ''}<small>${escape(u.kind)} · ${escape(u.establishment)} · ${escape(u.region)}</small></div>
    ${bookmarkButton(u, ui)}</div>
    <p class="school-introduction" id="school-introduction" aria-live="polite">학교 소개를 불러오는 중입니다.</p>
    ${u.lifecycle.state === 'closed' || u.lifecycle.state === 'merged' ? `<p class="data-error">${u.lifecycle.integrationAuthorizedOn ? `${u.lifecycle.integrationAuthorizedOn} 폐지·통합 인가 기록이 있는 과거 공시 기관입니다. 인가일을 통합 완료일로 단정하지 않습니다.` : `${u.lifecycle.closedOn || `${u.lifecycle.year}년`} ${u.lifecycle.state === 'closed' ? '폐교' : '통합'}된 과거 공시 기관입니다.`} 아래 학과는 역사 자료이며 현행 모집 목록이 아닙니다. ${successor ? `<a href="${universityPath(successor.id)}">현재 학교: ${escape(successor.name)}</a>` : ''} <a href="${u.lifecycle.source.url}" target="_blank" rel="noopener noreferrer">${escape(u.lifecycle.source.title)}</a></p>` : ''}
    <div class="school-quick-links">${u.profileSource ? `<a href="${escape(u.profileSource)}" target="_blank" rel="noopener noreferrer">공식 홈페이지 ${icon('arrow')}</a>` : '<span>공식 홈페이지 주소 미확인</span>'}
    <a href="${/전문|기능/.test(u.kind) ? 'https://www.procollege.kr/' : 'https://www.adiga.kr/'}" target="_blank" rel="noopener noreferrer">입학정보 확인 ${icon('arrow')}</a></div>
    ${historical ? '' : renderApplicantFacts(u, competition, escape)}
    ${parent ? `<p class="domestic-guidance">소속 학교: <a href="${universityPath(parent.id)}">${escape(parent.name)}</a></p>` : ''}
    <div class="school-tabs" role="tablist" aria-label="대학 상세 정보">${tabs.map(([tab, label]) => `<button id="school-tab-${tab}" role="tab" data-school-tab="${tab}" aria-controls="school-panel-${tab}" aria-selected="${pageState.tab === tab}" tabindex="${pageState.tab === tab ? '0' : '-1'}">${label}</button>`).join('')}</div>
    <div ${panel('departments')}>
    <section class="school-section" id="school-departments"><h2>${historical ? '과거 공시 학과·전공' : '개설 학과·전공'}</h2>
    <div class="school-directory-filters"><label>학과 검색<input id="program-query" type="search" value="${escape(pageState.programQuery)}" placeholder="학과·교과목·진로" /></label><label>학위<select id="program-degree"><option value="all">전체 학위</option>${u.degreeNames.map(d => `<option ${d === pageState.degree ? 'selected' : ''}>${escape(d)}</option>`).join('')}</select></label><label>단과대학<select id="program-college"><option value="all">전체 단과대학</option></select></label></div><div id="school-programs" aria-live="polite">공식 학과자료를 불러오는 중입니다.</div></section>
    ${uniqueOfficial.length ? `<details class="school-section"><summary>공식 학과·교육과정 추가 확인 ${uniqueOfficial.length}개</summary><ul>${uniqueOfficial.map(p => `<li>${escape(p.name)} · ${escape(p.pathway)} <a href="${escape(p.source.url)}" target="_blank" rel="noopener noreferrer">공식 안내</a></li>`).join('')}</ul></details>` : ''}
    ${children.length ? `<details class="school-section"><summary>소속 대학원 ${children.length}개</summary><div class="institution-grid">${children.map(c => `<article class="institution-card">${schoolLink(c, crest, escape)}<small>${escape(c.kind)} · ${escape(c.region)}</small></article>`).join('')}</div></details>` : ''}
    </div>
    <div ${panel('costs')}>${renderFinancialDetails(u, escape)}</div>
    <div ${panel('admissions')}>
    <section class="school-section" id="school-admissions"><h2>입학·전형</h2><p>모집요강·전형 일정·지원 자격·최신 입결은 학교 공식 안내와 <a href="${/전문|기능/.test(u.kind) ? 'https://www.procollege.kr/' : 'https://www.adiga.kr/'}" target="_blank" rel="noopener noreferrer">입학정보 포털</a>에서 확인하세요.</p>${renderAdmissionsDetails(u, escape)}
    <p class="domestic-guidance">지원 경쟁률은 합격률이나 입학 가능성이 아닙니다. 학과 공시 입학정원과 실제 전형별 모집인원은 다를 수 있습니다.</p></section>
    </div>
    <div ${panel('campus')}>
    <section class="school-section" id="school-campus" tabindex="-1"><h2>캠퍼스·생활·연락처</h2>${u.campuses.length ? `<div class="campus-grid">${u.campuses.map(c => `<article><h3>${escape(c.branch)} · ${escape(c.region)}</h3><p>${escape(c.address || '주소 미공시')}</p>${c.phone ? `<a href="tel:${escape(c.phone.replace(/[^\d+]/g, ''))}">${escape(c.phone)}</a>` : '<span>전화 미공시</span>'}${c.foundedOn ? `<small>공시 설립일 ${escape(c.foundedOn)}</small>` : ''}${c.website ? `<a href="${escape(c.website)}" target="_blank" rel="noopener noreferrer">캠퍼스 공식 안내 · 기숙사·생활 정보 확인</a>` : ''}${c.address ? `<a href="https://map.naver.com/p/search/${encodeURIComponent(c.address)}" target="_blank" rel="noopener noreferrer">공시 주소 지도 보기</a>` : ''}</article>`).join('')}</div>` : `<p>${u.financialOnly ? '기본정보·학과 공시가 연결되지 않은 기관입니다. 학교명·지역은 등록금·장학금 재정자료에서 확인했습니다.' : '기본정보 표에 없는 기관입니다. 학과 공시자료에서 학교명·지역·학위만 확인했습니다.'}</p>`}</section>
    </div>
    <details class="school-section school-provenance"><summary>출처·공시 기준</summary>
    <div id="school-introduction-sources" aria-live="polite"></div>
    <p>공시 기준 ${u.year}년 · 갱신 ${u.updatedOn} · 확인 ${directoryStats.reviewedOn}. ${u.financialOnly ? '재정자료 추가 등재 기관이며 학과 공시는 미연결입니다. 학과가 없다는 뜻이 아닙니다.' : '폐과 제외. 동일 학과의 학위·주야·캠퍼스별 기록을 구분하며 현재 모집을 보장하지 않습니다.'}</p>
    <a href="${source.url}" target="_blank" rel="noopener noreferrer">${source.title}</a><br><a href="${directorySources['official-departments'].url}" target="_blank" rel="noopener noreferrer">학과·학위·교과목·관련직업 공시 원문</a>
    ${evidence.length ? `<details><summary>국내 평가·지표 ${evidence.length}건 · 서로 다른 기준</summary>${evidence.map(e => `<article class="school-evidence"><h3>${escape(e.publisher)} ${e.year} · ${escape(e.subject)}</h3>${rankFacts(e)}</article>`).join('')}</details>` : ''}
    <p>${u.logo?.symbolPath ? `<a href="${escape(u.logo.pageUrl)}" target="_blank" rel="noopener noreferrer">${u.logo.publisher ? `${escape(u.logo.publisher)} 대학 로고` : u.logo.kind === 'logo' ? '공식 사이트 로고' : '공식 사이트 아이콘'} 출처</a> · 확인 ${u.logo.reviewedOn} · 교명 워드마크 제외${u.logo.identityOwnerName ? ` · ${escape(u.logo.identityOwnerName)} 공통 학교 상징 · 학과·캠퍼스 소속을 추가 추정하지 않습니다` : ''}` : '공식 심볼 미확인 · 교명 워드마크나 가짜 문장을 대신 표시하지 않습니다.'}</p>
    <p class="domestic-guidance">공시 등재와 기관평가인증은 별개입니다. 일반대학은 <a href="https://aims.kcue.or.kr/" target="_blank" rel="noopener noreferrer">한국대학평가원</a>, 전문대학은 <a href="https://www.kave.or.kr/" target="_blank" rel="noopener noreferrer">고등직업교육평가인증원</a>에서 인증 기간을 확인하세요. 의료·건축 등 전공 인증은 해당 인증기관에서 확인해야 합니다.</p></details>
    </section>`;
  void introductionsPromise.then((introductions) => {
    if (currentUniversityId() !== id) return;
    const introduction = document.querySelector('#school-introduction');
    const sources = document.querySelector('#school-introduction-sources');
    if (introduction) introduction.outerHTML = introductions.renderUniversityIntroduction(u, escape);
    if (sources) sources.outerHTML = introductions.renderIntroductionSources(u, escape);
  }).catch((error) => {
    console.error('Unable to load university introductions:', id, error);
    if (currentUniversityId() !== id) return;
    const introduction = document.querySelector('#school-introduction');
    if (introduction) {
      introduction.className = 'school-introduction data-error';
      introduction.setAttribute('role', 'alert');
      introduction.textContent = '학교 소개를 불러오지 못했습니다. 학교 공시 기준과 출처를 확인해 주세요.';
    }
    const sources = document.querySelector('#school-introduction-sources');
    if (sources) sources.innerHTML = '<p class="data-error" role="alert">학교 소개 근거를 불러오지 못했습니다.</p>';
  });
  if (u.admissions) void loadAdmissions(u);
  try {
    const programs = await loadInstitutionDisclosure(`/university-explorer/src/institution-programs/${id}.json`, u.programCount);
    if (currentSchoolId !== id || currentUniversityId() !== id) return;
    currentPrograms = programs;
    const select = document.querySelector('#program-college');
    if (!select) return;
    select.innerHTML = '<option value="all">전체 단과대학</option>' + [...new Set(currentPrograms.map(p => p.college))].sort((a, b) => a.localeCompare(b, 'ko')).map(c => `<option ${c === pageState.college ? 'selected' : ''}>${escape(c)}</option>`).join('');
    renderPrograms();
  } catch (error) {
    console.error('Unable to load official departments:', id, error);
    if (currentUniversityId() === id) {
      const message = `<p class="data-error" role="alert">학과자료를 불러오지 못했습니다 (${escape(error.message)}). 새로고침하거나 <a href="${directorySources['official-departments'].url}" target="_blank" rel="noopener noreferrer">공시 원문</a>을 확인하세요.</p>`;
      document.querySelector('#school-programs').innerHTML = message;
    }
  }
}

async function loadAdmissions(u) {
  const { escape } = helpers;
  try {
    const rows = await loadInstitutionDisclosure(`/university-explorer/src/institution-admissions/${u.id}.json`, u.admissions.count);
    if (currentSchoolId === u.id && currentUniversityId() === u.id) {
      document.querySelector('#school-current-admissions').innerHTML = renderAdmissionsRows(rows, escape);
    }
  } catch (error) {
    console.error('Unable to load official admissions:', u.id, error);
    if (currentUniversityId() === u.id) {
      document.querySelector('#school-current-admissions').innerHTML = `<p class="data-error" role="alert">신입생 충원 공시를 불러오지 못했습니다 (${escape(error.message)}). 새로고침하거나 <a href="${directorySources['official-admissions'].url}" target="_blank" rel="noopener noreferrer">공시 원문</a>을 확인하세요.</p>`;
    }
  }
}

function renderPrograms() {
  const { escape } = helpers;
  const school = getUniversityById(currentSchoolId);
  const query = pageState.programQuery.trim().toLowerCase();
  const programs = currentPrograms.filter(p => (pageState.degree === 'all' || p.degree === pageState.degree)
    && (pageState.college === 'all' || p.college === pageState.college)
    && (!query || `${p.name} ${p.college} ${p.sourceSchool} ${p.courses} ${p.careers}`.toLowerCase().includes(query)));
  document.querySelector('#school-programs').innerHTML = `<p class="directory-count">${programs.length}개 공시 결과 · 폐과 제외</p><div class="school-program-list">${programs.map(p => `<details class="school-program"><summary><strong>${escape(p.name)}</strong><span>${escape(p.degree)} · ${escape(p.college)}</span></summary><p>${escape(p.sourceSchool)} · ${escape(p.region)} ${escape(p.city)} · ${escape(p.schedule)} · ${escape(p.duration)} · 상태: ${escape(p.status)}</p>${p.courses ? `<p><b>주요 교과목</b> ${escape(p.courses.replaceAll('+', ' · '))}</p>` : ''}${p.careers ? `<p><b>관련 직업</b> ${escape(p.careers.replaceAll('+', ' · '))}</p>` : ''}
    <p class="program-outcomes">공시 입학정원 ${programCount(p.seats)} · ${escape(school.year)}년 기준 · 현재 모집인원과 다를 수 있습니다.</p>
    </details>`).join('')}</div>${programs.length ? '' : `<p>${school.financialOnly ? '학과 공시 자료 미연결 · 학과 미개설을 뜻하지 않습니다.' : '현재 검색·학위·단과대학 조건의 학과가 없습니다.'}</p>`}`;
}

export function handleSchoolClick(event) {
  const button = event.target.closest('button');
  if (!button?.dataset.schoolTab) return false;
  selectSchoolTab(button.dataset.schoolTab);
  if (button.getAttribute('role') !== 'tab') document.querySelector(`#school-tab-${pageState.tab}`).focus();
  return true;
}

function selectSchoolTab(tab) {
  pageState.tab = tab;
  document.querySelectorAll('.school-tabs [role="tab"]').forEach(button => {
    const active = button.dataset.schoolTab === tab;
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
    document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
    if (active) button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
}

export function handleSchoolKeydown(event) {
  const tab = event.target.closest('.school-tabs [role="tab"]');
  if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return false;
  event.preventDefault();
  const tabs = [...tab.parentElement.querySelectorAll('[role="tab"]')];
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
    : (tabs.indexOf(tab) + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
  selectSchoolTab(tabs[next].dataset.schoolTab);
  tabs[next].focus();
  return true;
}

export function handleSchoolInput(event) {
  const directoryFilters = { 'school-query': 'query', 'school-region': 'region', 'school-scope': 'scope', 'school-type': 'type', 'school-risk': 'risk' };
  const programFilters = { 'program-query': 'programQuery', 'program-degree': 'degree', 'program-college': 'college' };
  const id = event.target.id;
  if ((id === 'school-query' || id === 'program-query') ? event.type !== 'input' : event.type !== 'change') return;
  if (directoryFilters[id]) { pageState[directoryFilters[id]] = event.target.value; renderSchoolMatches(); }
  if (programFilters[id]) { pageState[programFilters[id]] = event.target.value; renderPrograms(); }
}
