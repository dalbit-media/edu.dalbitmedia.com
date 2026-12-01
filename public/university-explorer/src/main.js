import { fields, majors, catalogStats, regions, universities, searchCatalog, getVerifiedPrograms, getRankingEvidence, getPublishedRankingGroups, getRankingCoverage, rankingSources, publicReferences, verificationStats, reviewedOn, getDomesticRankingGroups, getDomesticRankingCoverage, domesticSources, directoryStats, getDirectoryInstitutions } from './data.js';
import { schoolLink, bookmarkButton, renderSchoolPage, renderSchoolDirectory, handleSchoolInput, handleSchoolClick, handleSchoolKeydown } from './university-pages.js';
import { institutionWarning, initializeInstitutionWarnings } from './institution-warnings.js';
import { renderInstitutionSymbol } from './university-identity.js';
import { getUniversityById, getBrandRankingEvidence, getBrandRankingGroups, brandRankingSources, prestigeContext } from './data.js';
import { getNationalUniversityRows, getDepartmentRankingRows, getDepartmentPrimaryAssessment, getAvailableDepartmentFields, getDepartmentAssessmentGroups, cutoffSources } from './data.js';
import { getAdmissionCompetitionGroups, getAdmissionCompetitionEvidence, competitionStats, competitionSource } from './data.js';
import { nationalRankingSources, nationalRankingMethod, nationalUniversityGroups, fallbackScoringMethod, directorySources } from './data.js';
import { publicConfig } from '../site-config.js';
import { readRoute, currentUniversityId, homePath, rankingPath, universityPath, navigate } from './navigation.js';
import { escapeHtml as escape, pageMetadata, updatePageMetadata, getRankingTopic } from './seo.js';
import { createAnalytics } from './analytics.js';

const icons = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  graduation: '<path d="m2 9 10-5 10 5-10 5-10-5Z"/><path d="M6 11v6c4 3 8 3 12 0v-6M22 9v7"/>',
  chart: '<path d="M4 3v17h17M8 16v-5m5 5V6m5 10V9"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 1v5m6-5v5M9 18v5m6-5v5M1 9h5m-5 6h5m12-6h5m-5 6h5"/><rect x="9" y="9" width="6" height="6"/>',
  briefcase: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12c6 4 12 4 18 0m-9 1v3"/>',
  flask: '<path d="M9 3h6m-5 0v7L4 19a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3M7 15h10"/>',
  book: '<path d="M12 5c-4-3-8-2-10-1v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-1-6-2-10 1Zm0 0v15"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-4 2 2 0 0 1 1-4h3a3 3 0 0 0 3-3c0-4-4-7-9-7Z"/><circle cx="7" cy="10" r=".6"/><circle cx="10" cy="6" r=".6"/><circle cx="15" cy="6" r=".6"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4V3Z"/>',
  compare: '<path d="M8 3v18M16 3v18M3 7h10m-5-4-4 4 4 4m13 6H11m5-4 4 4-4 4"/>',
  sparkles: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Zm7-2v4m-2-2h4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  filter: '<path d="M4 7h3m4 0h9M4 17h9m4 0h3"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  reset: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
};
const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.book}</svg>`;
let storageWarning = false;
function loadSaved() {
  try {
    const value = JSON.parse(localStorage.getItem('university-saved') || '[]');
    return Array.isArray(value) ? value.filter(id => getUniversityById(id)) : [];
  } catch { storageWarning = true; return []; }
}
const state = { field: 'engineering', discipline: 'cs', specialty: '전체 세부전공', region: 'all', type: 'all', query: '', edition: 'all', criterion: 'all', brandComparison: 'all', cutoffComparison: 'all', competitionComparison: 'all', nationalGroup: 'general', nationalSort: 'subject', sortDirection: 'asc', dataView: 'department', level: 'undergraduate', tab: 'rankings', saved: loadSaved(), compare: [] };
const brandGroups = getBrandRankingGroups();
const competitionGroups = getAdmissionCompetitionGroups();
const rankingCoverage = getRankingCoverage();
const domesticCoverage = getDomesticRankingCoverage();
const directoryCount = getDirectoryInstitutions(universities).length;
const availableFields = () => getAvailableDepartmentFields({ level: state.level });
const currentField = () => availableFields().find(f => f.id === state.field);
const currentDiscipline = () => currentField().disciplines.find(d => d.id === state.discipline);
let toastTimer;
const analytics = createAnalytics(publicConfig, globalThis, message => {
  console.error(message);
  if (document.querySelector('#toast')) notify(message);
});

function crest(u, large = false) {
  const symbol = renderInstitutionSymbol(u.logo, escape);
  return `<div class="crest ${large ? 'large' : ''} ${symbol ? 'official-identity' : 'identity-unavailable'}" style="--identity-background:${escape(u.logo?.background || '#ffffff')}" title="${symbol ? '학교 공식 심볼' : '공식 심볼 미확인'}" aria-hidden="true">${symbol || icon('graduation')}</div>`;
}
const rankingContextPath = () => state.dataView === 'department' ? rankingPath(state.discipline) : state.dataView === 'cutoff' ? rankingPath() : '/';
const pageUI = () => ({ escape, crest, icon, rankFacts, saved: state.saved, rankingPath: rankingContextPath() });
initializeInstitutionWarnings();
function leaveUniversityPage() {
  if (['university', 'directory'].includes(readRoute().type)) history.pushState(null, '', rankingContextPath());
}

function applyRoute() {
  const route = readRoute();
  if (route.type === 'department' || route.type === 'home') {
    const topic = getRankingTopic(route.type === 'home' ? 'cs' : route.id);
    if (!topic) return;
    const changed = state.dataView !== 'department' || state.discipline !== topic.id;
    state.dataView = 'department'; state.field = topic.field; state.discipline = topic.id;
    if (route.type === 'home' || !availableFields().some(f => f.disciplines.some(d => d.id === topic.id))) state.level = topic.level;
    if (changed) { state.specialty = '전체 세부전공'; state.nationalSort = 'subject'; state.sortDirection = 'asc'; }
  } else if (route.type === 'national') {
    if (state.dataView !== 'cutoff') { state.nationalSort = 'preference'; state.sortDirection = 'asc'; }
    state.dataView = 'cutoff';
  }
}

function departmentAssessments(filters) {
  const groups = getDepartmentAssessmentGroups(filters);
  if (!groups.length) return '<p class="domestic-guidance subject-assessment-missing">현재 조건에 연결할 전공 평가 수치 미수집 · 대학 전체 선호·지원 지표를 학과 순위로 해석하지 마세요.</p>';
  return `<details class="department-assessments" ${document.querySelector('.department-assessments')?.open ? 'open' : ''}><summary>전공 평가·관련 분야 근거 · ${groups.length}개 비교 · 대학 선호도와 별개</summary>
    <p class="domestic-guidance">국내 평가가 제한적인 전공은 QS·THE·EduRank 등 수집한 외부 자료를 함께 제공합니다. 서로 다른 평가·연도는 합산하지 않습니다. 아래는 수집 결과 중 현재 학위·전공의 개설 근거와 필터가 일치하는 학교만 표시한 부분 목록입니다. 연구평가 자체는 학위·학과 개설 증거가 아니며, 대학 선호도·입결·교육력과 다릅니다. 원래 세계 순위·등급·공동순위를 그대로 유지합니다.</p>
    ${groups.map(g => {
      const scope = g.isReference || g.scope === 'broad-field' ? '광역·관련 분야 참고'
        : g.scope === 'combined' || g.entries[0].majorIds?.length > 1 ? '결합분야 · 개별 학과 단독 평가 아님' : '학문분야 자료';
      const measure = g.publisher === 'EduRank' ? '논문·인용 연구성과 · 학위과정 미구분'
        : g.kind === 'admissions' ? '지원 경쟁률 · 교육력 순위 아님'
        : g.kind === 'influence' ? '졸업생·기업 지표'
        : g.kind === 'academic' ? '등급 평가 · 등급 내 숫자 순위 없음' : '세계 학문분야 평가';
      return `<section class="published-group" data-assessment-publisher="${escape(g.publisher)}" data-assessment-subject="${escape(g.subject)}"><div class="published-group-heading"><h2>${escape(g.publisher)} ${g.year} · ${escape(g.subject)}</h2><span>${g.entries.length}/${g.collectedSize}개 수집 학교 · ${scope}</span></div><p class="domestic-guidance">${measure}${g.note ? ` · ${escape(g.note)}` : ''}</p>${g.entries.map(rankingRow).join('')}</section>`;
    }).join('')}</details>`;
}

function evidenceFilter() {
  if (state.dataView === 'competition') return `<label for="competitionComparison">공시 유형·연도</label><select id="competitionComparison"><option value="all">전체 공시 · 유형별 별도 표</option>${competitionGroups.map(g => `<option value="${g.id}" ${state.competitionComparison === g.id ? 'selected' : ''}>${g.year} · ${escape(g.subject)}</option>`).join('')}</select>`;
  if (['cutoff', 'department'].includes(state.dataView)) return `<label for="nationalOrder">정렬</label><select id="nationalOrder">${[...(state.dataView === 'department' ? [['subject-asc', '전공 평가 · 높은 순 (기본)'], ['subject-desc', '전공 평가 · 낮은 순']] : []), ['preference-asc', '고교생 선호 · 보완점수 순'], ['preference-desc', '고교생 선호 · 낮은 순'], ['overall-asc', '종합평가 · 높은 순'], ['overall-desc', '종합평가 · 낮은 순'], ['fallback-desc', '자체 보완점수 · 높은 순'], ['fallback-asc', '자체 보완점수 · 낮은 순'], ['competition-desc', '지원 경쟁률 · 높은 순'], ['competition-asc', '지원 경쟁률 · 낮은 순'], ['name-asc', '대학명 · 가나다순'], ['name-desc', '대학명 · 역순']].map(([value, label]) => `<option value="${value}" ${`${state.nationalSort}-${state.sortDirection}` === value ? 'selected' : ''}>${label}</option>`).join('')}</select>`;
  if (state.dataView === 'brand') return `<label for="brandComparison">평판 기준·연도</label><select id="brandComparison"><option value="all">전체 자료 · 별도 표</option>${brandGroups.map(g => `<option value="${g.id}" ${state.brandComparison === g.id ? 'selected' : ''}>${escape(g.period)} · ${escape(g.subject)}</option>`).join('')}</select>`;
  const [id, label, options] = state.dataView === 'domestic'
    ? ['criterion', '국내 비교 기준', [['all', '전체 기준 · 별도 표'], ['academic', '학문분야 평가'], ['influence', '졸업생·기업 선호도'], ['admissions', '입시 경쟁률']]]
    : state.dataView === 'published'
      ? ['edition', '세계 평가', [['QS:2026', 'QS 2026'], ['THE:2025', 'THE 2025'],       ['EduRank:2026', 'EduRank 2026 · 연구성과'], ['all', '전체 · 별도 표']]]
      : ['level', '학위', [['all', '전체 과정'], ['undergraduate', '학부'], ['graduate', '대학원'], ['unknown', '학위 미확인']]];
  return `<label for="${id}">${label}</label><select id="${id}">${options.map(([value, name]) => `<option value="${value}" ${state[id] === value ? 'selected' : ''}>${name}</option>`).join('')}</select>`;
}

function currentRankingEntries() {
  if (state.dataView === 'competition') return getAdmissionCompetitionEvidence({ competitionComparison: state.competitionComparison });
  if (['cutoff', 'department'].includes(state.dataView)) {
    const national = getNationalUniversityRows()
      .flatMap(r => [...(r.overall ? [r.overall] : []), ...r.brand, ...r.cutoffs, ...r.competition]);
    return state.dataView === 'department' ? [
      ...getDepartmentAssessmentGroups({ discipline: state.discipline, specialty: state.specialty, level: state.level }).flatMap(g => g.entries),
      ...national,
    ] : national;
  }
  if (state.dataView === 'brand') return getBrandRankingEvidence({ brandComparison: state.brandComparison });
  const filters = { specialty: state.specialty, edition: state.edition, criterion: state.criterion };
  return state.dataView === 'published' ? getRankingEvidence(state.discipline, filters)
    : getDomesticRankingGroups(state.discipline, filters).flatMap(g => g.entries);
}

function rankingFilters(globalView, inProfile) {
  const search = `<div class="search-input">${icon('search')}<input id="search" type="search" placeholder="대학 검색" value="${escape(state.query)}" aria-label="대학 이름 검색" /></div>`;
  const controls = `${globalView ? '' : `<div class="filter-select"><label for="specialty">세부 주제</label><select id="specialty" ${currentDiscipline().specialties.length === 1 ? 'disabled' : ''}>${currentDiscipline().specialties.map(s => `<option ${s === state.specialty ? 'selected' : ''}>${s}</option>`).join('')}</select>${icon('down')}</div>`}${state.dataView === 'department' ? `<div class="filter-select"><label for="level">학위과정</label><select id="level">${[['undergraduate', '학부'], ['graduate', '대학원'], ['all', '학부·대학원 전체']].map(([id, label]) => `<option value="${id}" ${state.level === id ? 'selected' : ''}>${label}</option>`).join('')}</select>${icon('down')}</div>` : ''}<div class="filter-select"><label for="region">지역</label><select id="region">${[['all', '전국'], ['수도권', '수도권'], ['비수도권', '비수도권'], ...regions.map(r => [r, r])].map(([v, n]) => `<option value="${v}" ${state.region === v ? 'selected' : ''}>${n}</option>`).join('')}</select>${icon('down')}</div><div class="filter-select"><label for="type">유형</label><select id="type">${[['all', '전체'], ['국립', '국립'], ['공립', '공립'], ['사립', '사립'], ['특수', '과학기술원'], ['특별법 대학', '특별법 대학']].map(([v, n]) => `<option value="${v}" ${state.type === v ? 'selected' : ''}>${n}</option>`).join('')}</select>${icon('down')}</div><div class="filter-select">${evidenceFilter()}${icon('down')}</div><button class="reset-button" data-action="reset" aria-label="필터 초기화">${icon('reset')}</button>`;
  return `<div class="filters">${inProfile ? `${search}<details class="ranking-filter-menu" id="ranking-filter-menu"><summary aria-label="필터 및 정렬" title="필터 및 정렬">${icon('filter')}</summary><div class="ranking-filter-controls">${controls}</div></details>` : controls + search}</div>`;
}

function render() {
  const initialRoute = readRoute();
  if (['home', 'department', 'national'].includes(initialRoute.type)) {
    const path = initialRoute.type === 'home' && state.dataView === 'department' && state.discipline === 'cs' ? homePath : rankingContextPath();
    if (location.pathname !== path) history.replaceState(null, '', path);
  }
  const page = pageMetadata(readRoute(), publicConfig.siteUrl);
  const app = document.querySelector('#app');
  if (!page.found) {
    app.classList.remove('ranking-profile');
    app.innerHTML = '<main id="main-content" tabindex="-1"><h1>페이지를 찾을 수 없습니다</h1><p>주소를 확인하거나 <a href="/">전공별 대학 탐색</a>으로 돌아가세요.</p></main>';
    updatePageMetadata(page); analytics.track('/404/', page.title);
    return;
  }
  const available = availableFields();
  const selectedField = currentField() || available[0];
  const selectedMajor = selectedField.disciplines.find(d => d.id === state.discipline) || selectedField.disciplines[0];
  state.field = selectedField.id; state.discipline = selectedMajor.id;
  if (!selectedMajor.specialties.includes(state.specialty)) state.specialty = '전체 세부전공';
  const field = currentField();
  const majorName = currentDiscipline().isCollege ? field.name : currentDiscipline().name;
  const brand = state.dataView === 'brand';
  const cutoff = state.dataView === 'cutoff';
  const competition = state.dataView === 'competition';
  const globalView = brand || cutoff || competition;
  const rankingProfile = currentUniversityId() !== null && ['department', 'cutoff'].includes(state.dataView);
  app.classList.toggle('ranking-profile', rankingProfile);
  app.innerHTML = `
    <aside class="sidebar" id="college-sidebar">
      <div class="sidebar-brand"><a class="brand" href="/" aria-label="대학 탐색기 홈">${icon('graduation')} 대학 탐색기</a><button class="sidebar-close icon-button" data-action="menu" aria-label="메뉴 닫기">${icon('close')}</button></div>
      <div class="sidebar-shortcuts">
      <button class="side-link ${state.tab === 'rankings' && !globalView ? 'active' : ''}" data-tab="rankings">${icon('chart')} 전공별 대학 순위</button>
      <a class="side-link" href="/universities/">${icon('graduation')} 전체 대학 <span class="count">${directoryCount}</span></a>
      <button class="side-link ${state.tab === 'saved' ? 'active' : ''}" data-tab="saved">${icon('bookmark')} 관심 대학 <span class="count">${state.saved.length}</span></button>
      <button class="side-link" data-action="compare">${icon('compare')} 대학 비교 <span class="count">${state.compare.length}</span></button>
      </div>
      <div class="side-divider"></div>
      <div class="side-label">계열 <span>${available.length}</span></div>
      <button class="side-catalog" data-action="fields">${icon('search')} 전공 찾기</button>
      <nav class="field-navigation" aria-label="국내 대학 순위·단과대학 선택"><button class="side-link field-link cutoff-navigation ${globalView ? 'selected' : ''}" data-view="cutoff" aria-pressed="${globalView}">${icon('chart')} 국내 대학 순위${globalView ? '<span class="selected-dot"></span>' : ''}</button>      ${available.map(f => `<button class="side-link field-link ${f.id === state.field && !globalView ? 'selected' : ''}" data-field="${f.id}">${icon(f.icon)} ${f.name}${f.id === state.field && !globalView ? '<span class="selected-dot"></span>' : ''}</button>`).join('')}</nav>
    </aside>
    <div class="page">
      <main id="main-content" tabindex="-1">
        <section class="ranking-section" aria-labelledby="rank-title">
          <div class="workspace-controls">${rankingProfile ? '' : `<button class="mobile-menu icon-button" data-action="menu" aria-label="메뉴 열기" aria-controls="college-sidebar" aria-expanded="false">${icon('menu')}</button>`}<${rankingProfile ? 'h2' : 'h1'} id="rank-title">${state.tab === 'saved' ? '관심 대학 · ' : ''}${competition ? '지원 경쟁률' : cutoff ? '한국 대학 순위' : brand ? '브랜드·평판' : state.dataView === 'department' ? `${majorName} · 전공별 대학 순위` : field.name}</${rankingProfile ? 'h2' : 'h1'}></div>
          ${globalView ? '' : `<div class="major-navigation"><div class="discipline-tabs" role="tablist" aria-label="전공 선택">${field.disciplines.map(d => `<button role="tab" id="major-tab-${d.id}" aria-controls="ranking-results" tabindex="${state.discipline === d.id ? '0' : '-1'}" aria-selected="${state.discipline === d.id}" class="${state.discipline === d.id ? 'active' : ''} ${d.isCollege ? 'college-tab' : ''}" data-discipline="${d.id}">${d.name}${state.discipline === d.id ? '<span class="tab-dot"></span>' : ''}</button>`).join('')}</div><button class="all-fields" data-action="fields">${icon('grid')} 전공 찾기</button></div>`}
          ${rankingFilters(globalView, rankingProfile)}
          <div id="ranking-results"${globalView ? '' : ` role="tabpanel" aria-labelledby="major-tab-${state.discipline}"`}></div>
        </section>
      </main>${rankingProfile ? '<aside class="school-detail-pane" id="school-detail-pane" aria-label="대학 상세 정보" tabindex="-1"></aside>' : ''}
    </div><div id="compare-tray"></div><dialog id="modal"></dialog><div id="toast" role="status"></div>`;
  renderResults();
  updatePageMetadata(page);
  analytics.track(page.path, page.title);
  if (rankingProfile) centerCurrentRankingSchool();
  renderTray();
  const tabs = document.querySelector('.discipline-tabs');
  if (tabs) {
    const activeTab = tabs.querySelector('.active');
    tabs.scrollLeft = Math.max(0, activeTab.getBoundingClientRect().right - tabs.getBoundingClientRect().right + 20);
  }
  const fieldNav = document.querySelector('.field-navigation');
  if (fieldNav) fieldNav.scrollTop += fieldNav.querySelector('.selected').getBoundingClientRect().top - fieldNav.getBoundingClientRect().top - 80;
  if (storageWarning) { notify('브라우저 저장소에 접근할 수 없어 관심 대학은 이번 방문 동안만 유지됩니다.'); storageWarning = false; }
}

function renderResults({ updateProfile = true } = {}) {
  const main = document.querySelector('main');
  const profilePane = document.querySelector('#school-detail-pane');
  const previousTitle = document.title;
  if (readRoute().type === 'directory') { document.title = '전체 대학 — 대학 탐색기'; renderSchoolDirectory(main, pageUI()); return; }
  if (currentUniversityId() !== null && !profilePane) {
    renderSchoolPage(currentUniversityId(), main, pageUI());
    return;
  }
  document.title = '대학 탐색기 — 전공 탐색 도구';
  if (state.dataView === 'department') { document.title = `대학 탐색기 — ${currentDiscipline().name} 전공별 대학 순위`; renderCutoffResults(); }
  else if (state.dataView === 'competition') { document.title = '대학 탐색기 — 지원 경쟁률'; renderCompetitionResults(); }
  else if (state.dataView === 'cutoff') { document.title = '대학 탐색기 — 한국 대학 순위'; renderCutoffResults(); }
  else if (state.dataView === 'brand') { document.title = '대학 탐색기 — 브랜드·평판'; renderBrandResults(); }
  else {
    if (state.dataView === 'verified') renderVerifiedResults();
    else if (state.dataView === 'domestic') renderDomesticResults();
    else renderPublishedResults();
    renderInstitutionDiscovery();
    document.querySelector('#ranking-results').insertAdjacentHTML('beforeend', rankingSourceFooter());
  }
  if (profilePane) {
    if (updateProfile) renderSchoolPage(currentUniversityId(), profilePane, pageUI());
    else document.title = previousTitle;
  }
  document.title = pageMetadata(readRoute(), publicConfig.siteUrl).title;
}

function renderInstitutionDiscovery() {
  const filters = { ...state, scope: state.tab === 'saved' ? 'all' : 'roots', savedOnly: state.tab === 'saved' };
  let related = state.specialty !== '전체 세부전공';
  let schools = getDirectoryInstitutions(universities, { ...filters, related });
  if (!schools.length && !currentDiscipline().isCollege) {
    related = true;
    schools = getDirectoryInstitutions(universities, { ...filters, related });
  }
  document.querySelector('#ranking-results').insertAdjacentHTML('beforeend', `<section class="institution-discovery"><div class="published-group-heading"><h2>${related ? '계열 참고 · 관련 개설대학' : '전공 개설대학 · 공시자료'}</h2><span>${schools.length}개 기관 · 가나다순 · 순위 아님</span><a href="#/universities">전체 대학 보기 ${icon('arrow')}</a></div><p class="domestic-guidance">${directoryStats.sourceYear}년 대교협 학과 공시 · 폐과 제외 · 학과명·7대계열 코드 기반 탐색 분류${related ? ' · 선택한 세부 주제의 독립 학과 개설을 보장하지 않음' : ''}. 실제 학과·학위·캠퍼스는 대학 페이지에서 확인하세요.</p><div class="institution-grid">${schools.map(u => `<article class="institution-card">${schoolLink(u, crest, escape)}<small>${escape(u.kind)} · ${escape(u.region)}</small><span>${related || currentDiscipline().isCollege ? `관련 계열 공시 ${u.fieldCounts[state.field] || 0}건` : `관련 학과 공시 ${u.majorCounts[state.discipline] || 0}건`}</span></article>`).join('')}</div>${schools.length ? '' : '<p class="domestic-guidance">현재 조건의 개설 공시가 없습니다. 전체 대학에서 학교 이름으로 탐색하세요.</p>'}</section>`);
}

function rankFacts(e) {
  let primary, secondary;
  let counts = '';
  if (e.origin === 'overall') {
    primary = `종합 ${e.tied ? '공동 ' : ''}${e.overallRank}위 · ${e.score}/${nationalRankingMethod.maximum}점`;
    secondary = `${e.publishedName} · ${e.scope}`;
    counts = e.components.map(c => `<small>${escape(c.label)}: ${c.score === null ? '공표 TOP5 밖 · 점수 미수집' : `${c.score.toFixed(1)}/${c.maximum}점 · ${c.rank}위`}</small>`).join('');
  } else if (e.origin === 'competition') {
    primary = e.ratio === null ? '경쟁률 비교 불가' : `${e.ratio.toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}:1 · ${e.competitionRank}위`;
    secondary = `${e.branch} · ${e.region} · 합격률 미공시`;
    const value = number => number === null ? '미공시' : number.toLocaleString('ko-KR');
    counts = `<small>정원내 지원 ${value(e.applicants)}건 / 모집 ${value(e.recruited)}명</small>${e.unavailableReason ? `<small>${escape(e.unavailableReason)}</small>` : ''}`;
  } else if (e.origin === 'cutoff') {
    const value = e.scale === 'percentile' ? `백분위 ${e.value.toFixed(2)}` : `${e.value.toFixed(1)}/600점`;
    primary = e.cutoffRank === null ? value : `표 내 ${e.cutoffRank}위`;
    secondary = e.cutoffRank === null ? '참고값 · 순위 부여 안 함' : `${value} · 70%컷 분석`;
  } else if (e.origin === 'brand') {
    primary = `${e.kind === 'online' ? '브랜드' : e.kind === 'influence' ? '영향력' : '설문'} ${e.brandRank}위`;
    secondary = e.kind === 'online' ? (e.index === null ? '브랜드평판지수 미수집' : `평판지수 ${e.index.toLocaleString('ko-KR')}`) : e.label;
    if (e.publishedName !== e.university.name) secondary += ` · 원표: ${e.publishedName}`;
    if (e.campus) secondary += ` · 원표 ${e.campus} 캠퍼스`;
    if (['closed', 'merged'].includes(e.university.lifecycle.state)) secondary += ' · 폐교·통합 이전 기관';
  } else if (e.origin === 'domestic') {
    primary = e.grade || (e.kind === 'admissions' ? e.valueText || `${e.value}:1` : `국내 ${e.domesticRank}위`);
    secondary = e.comparisonRank ? `경쟁률 ${e.comparisonRank}위/${e.cohortSize}교` : e.label;
    if (e.isReference) secondary = `분야 참고 · ${secondary}`;
    if (e.campus) secondary += ` · ${e.campus}`;
  } else {
    const world = e.worldRank === null ? '세계 순위 미확인' : `세계 ${e.worldRank}위${/[–-]/.test(e.worldRank) ? ' 구간' : ''}`;
    const domestic = e.domesticRank === '1' && !e.domesticTied ? '국내 1위군' : `국내 ${e.domesticTied ? '공동 ' : ''}${e.domesticRank}위`;
    primary = e.domesticRank === null ? world : domestic;
    secondary = e.domesticRank === null ? '국내 순위 미확인' : `${world}${e.domesticRank === '1' && !e.domesticTied ? ' · 공동 포함' : ''}`;
  }
  return `<div class="published-position"><strong>${escape(primary)}</strong><small>${escape(secondary)}</small>${counts}</div><details class="evidence-detail"><summary>출처 ${e.sources.length}</summary><div class="ranking-citations">${e.sources.map(s => `<a href="${escape(s.url)}" target="_blank" rel="noopener noreferrer">${icon('globe')} ${escape(s.title)}</a>`).join('')}</div>${e.origin === 'competition' ? `<p>원표: ${escape(e.school)} · 학교코드 ${escape(e.schoolCode)} · ${escape(e.branch)} · 기준 ${e.year}년 / 공시 ${e.disclosureYear}년 · 학과 ${e.count}행</p>` : ''}${e.sources.map(s => `<p>${e.origin === 'competition' ? '정부 공시 원문' : s.kind === 'publisher' ? '평가기관 원문' : s.kind === 'news' ? '언론 보도' : '대학 발표'} · ${escape(s.access)} · ${s.publishedOn || '발행일 미표기'}<br>${escape(s.limitation)}</p>`).join('')}<small>확인 ${e.reviewedOn || reviewedOn} · 결과는 표에 표시된 기준에 한함</small></details>`;
}

function rankingRow(e) {
  const u = e.university;
  return `<article class="published-row ${e.origin === 'domestic' ? 'domestic-row' : e.origin === 'brand' ? 'brand-row' : e.origin === 'cutoff' ? 'cutoff-row' : e.origin === 'competition' ? 'competition-row' : ''}"${e.origin === 'competition' ? ` data-competition-id="${escape(e.id)}"${e.competitionRank === null ? '' : ` data-competition-rank="${e.competitionRank}"`}` : e.origin === 'brand' ? ` data-brand-rank="${e.brandRank}"` : e.origin === 'cutoff' && e.cutoffRank !== null ? ` data-cutoff-rank="${e.cutoffRank}"` : ''}>${schoolLink(u, crest, escape)}${rankFacts(e)}<div class="row-actions"><button class="compare-check ${state.compare.includes(u.id) ? 'checked' : ''}" data-compare="${u.id}" aria-label="${u.name} 비교 선택" aria-pressed="${state.compare.includes(u.id)}">${state.compare.includes(u.id) ? icon('check') : ''}</button>${bookmarkButton(u, pageUI())}</div></article>`;
}

function renderCompetitionResults() {
  const filters = { ...state, savedOnly: state.tab === 'saved' };
  const groups = getAdmissionCompetitionGroups(filters);
  const entries = groups.flatMap(g => g.entries);
  const known = new Set(getAdmissionCompetitionEvidence().map(e => e.universityId));
  const otherSchools = state.competitionComparison === 'all' ? getDirectoryInstitutions(universities, { ...filters, discipline: undefined })
    .filter(u => !/대학원/.test(u.kind) && !known.has(u.id)) : [];
  document.querySelector('#ranking-results').innerHTML = `
    <div class="results-meta"><div><strong>공시 지원 경쟁률 전체 · 합격률 아님</strong><span>${new Set(entries.map(e => e.universityId)).size}/${competitionStats.institutions}개 기관 · ${entries.length}/${competitionStats.scopes}개 공시 캠퍼스</span></div><details class="result-guidance"><summary>계산 기준·주의</summary><p>${escape(competitionSource.limitation)}</p><p>학교코드·본분교·기준연도별 학과 합계를 사용하며 학과별 경쟁률을 평균하지 않습니다. 정원외·대학원은 제외합니다. 대면·원격 대학은 별도 표입니다. 순위는 공시 범위의 계산 순서이며 원표 공표 순위나 대학 전체 입학 난도가 아닙니다. 동률은 공동 위치·가나다순, 필터를 바꿔도 위치를 유지합니다.</p><a href="${competitionSource.url}" target="_blank" rel="noopener noreferrer">공식 공시 원자료</a></details></div>
    <p class="domestic-guidance">합격률(합격자 ÷ 지원자)은 합격자 수 미공시로 제공할 수 없습니다. 아래는 정원내 지원 건수 ÷ 모집인원이며, 그 역수나 입학자 ÷ 지원자를 합격률로 표시하지 않습니다.</p>
    ${groups.map(g => `<section class="published-group competition-group" data-competition-group="${g.id}"><div class="published-group-heading"><h2>${g.year}년 기준 · ${escape(g.subject)}</h2><span>${g.entries.filter(e => e.competitionRank !== null).length}/${g.cohortSize}개 공시 캠퍼스 · 계산 순위</span></div>${g.entries.filter(e => e.competitionRank !== null).map(rankingRow).join('')}${g.entries.some(e => e.competitionRank === null) ? `<h3>비교 불가 공시 · 순위 없음</h3>${g.entries.filter(e => e.competitionRank === null).map(rankingRow).join('')}` : ''}</section>`).join('')}
    ${entries.length ? '' : '<div class="empty-state"><h3>현재 조건의 경쟁률 공시 미수집</h3><p>합격률·경쟁률을 추정하지 않습니다. 낮은 입학 난도를 뜻하지 않습니다.</p><button data-action="reset">필터 초기화</button></div>'}
    ${otherSchools.length ? `<section class="institution-discovery competition-unranked"><div class="published-group-heading"><h2>추가 대학 · 경쟁률 자료 미수집</h2><span>${otherSchools.length}개교 · 가나다순 · 순위 아님</span><a href="#/universities">전체 대학 보기</a></div><p class="domestic-guidance">전문대학 등 현재 경쟁률 원자료에 없는 학교입니다. 합격률은 위 공시 기관을 포함해 미확인입니다. 수집하지 못한 학교에 낮은 순위나 추정 합격률을 부여하지 않습니다.</p><div class="institution-grid">${otherSchools.map(u => `<article class="institution-card">${schoolLink(u, crest, escape)}<small>${escape(u.kind)} · ${escape(u.region)}</small></article>`).join('')}</div></section>` : ''}`;
}

function nationalMethodologyNotes(department = false) {
  return `<p>${department ? '전공 기준 평가가 없는 학교의 보완 정렬은' : '전국 대학 기본 정렬은'} <a href="${brandRankingSources['joongang-perception-2026'].url}" target="_blank" rel="noopener noreferrer">2026 중앙일보 고교생 대학 선호도</a>입니다. 고교생 450명·55개교 대상 설문의 공개 20개 순위를 그대로 유지합니다. 전공 선택은 공시 학과명·계열에 따른 개설대학 분류이고, 세부 주제는 공식 원문으로 확인한 프로그램만 포함합니다. 실제 학과·학위·캠퍼스는 학교 페이지에서 확인하세요. <strong>학과별 선호도 조사가 아니라 해당 전공 개설대학의 대학 전체 선호도입니다.</strong> 필터로 순위를 다시 매기거나 미수집 대학에 낮은 순위를 만들지 않습니다.</p><p>보조 열의 <a href="${nationalRankingSources.results.url}" target="_blank" rel="noopener noreferrer">2026 중앙일보 종합평가</a>는 ${nationalRankingMethod.assessed}개 종합대 평가 중 공개표 ${nationalRankingMethod.publishedRecords}개 레코드입니다. 원래 공동순위·점수·캠퍼스를 유지하며 고교생 선호도와 합산하지 않습니다. KAIST·POSTECH 등 이공계 특성화대는 이 종합대 평가와 직접 비교할 수 없고, 미수집은 낮은 경쟁력을 뜻하지 않습니다.</p><p><a href="${nationalRankingSources.methodology.url}" target="_blank" rel="noopener noreferrer">32개 종합지표 · ${nationalRankingMethod.maximum}점 만점</a>: ${nationalRankingMethod.components.map(c => `${c.label} ${c.maximum}점`).join(' · ')}. 연구비·논문 질, 교육비·장학금, 취업·유지취업·창업, 기업·교사·고교생·학부모 ${nationalRankingMethod.respondents.toLocaleString('ko-KR')}명 평판을 반영합니다. <a href="${nationalRankingSources.benchmark.url}" target="_blank" rel="noopener noreferrer">U.S. News</a>처럼 여러 성과·자원을 보되 미국 산식을 복제한 평가는 아닙니다. 부문 점수는 공개 TOP5만 확인했으며 누락 점수를 역산하지 않습니다.</p><p>인서울 수요는 실제 선호·지역 필터로 확인하고 소재지 가산점은 만들지 않습니다. <a href="${nationalRankingSources.seoulPreference.url}" target="_blank" rel="noopener noreferrer">고교생·학부모 1,500명 조사</a>에서는 정부 지원이 확대된 지역거점국립대와 서울 사립대 중 서울 선택 50.3%, 지역거점국립대 49.7%였습니다. 조건부 설문이지 실제 등록률이나 전국민이 동의하는 서열은 아닙니다.</p>`;
}

function renderCutoffResults() {
  const filters = { ...state, savedOnly: state.tab === 'saved' };
  const department = state.dataView === 'department';
  const allGroups = department ? [] : getNationalUniversityRows({ ...filters, level: 'all', nationalGroup: 'all' });
  const rows = department ? currentUniversityRankingRows(filters) : allGroups.filter(r => r.nationalGroup.id === state.nationalGroup);
  const primary = department ? getDepartmentPrimaryAssessment(filters) : null;
  const profileOpen = !!document.querySelector('#school-detail-pane');
  document.querySelector('#ranking-results').innerHTML = `
    ${department ? '' : `<div class="discipline-tabs national-cohort-tabs" role="tablist" aria-label="전국 대학 비교군">${nationalUniversityGroups.map(g => `<button role="tab" id="national-group-${g.id}" data-national-group="${g.id}" aria-controls="national-group-panel" aria-selected="${state.nationalGroup === g.id}" tabindex="${state.nationalGroup === g.id ? '0' : '-1'}" class="${state.nationalGroup === g.id ? 'active' : ''}">${g.label} <span>${allGroups.filter(r => r.nationalGroup.id === g.id).length}</span></button>`).join('')}</div>
    <div id="national-group-panel" role="tabpanel" aria-labelledby="national-group-${state.nationalGroup}" tabindex="0">`}
    <div class="results-meta"><div><strong>${rows.length}개 대학</strong><span>${department ? primary ? `${primary.year} · ${primary.combined ? '결합분야' : '전공'} 평가${primary.publisher === 'EduRank' ? ' · 연구성과' : ''} · ${rows.filter(r => r.subjectAssessment).length}곳` : '전공 평가 미수집 · 대학 지표 보완' : '2026 · 대학 전체 선호'}</span></div></div>
    ${universityRankingTable(rows, { brief: profileOpen })}
    ${rows.length ? '' : '<div class="empty-state"><h3>조건에 맞는 대학이 없습니다</h3><p>비교군이나 필터를 변경해보세요.</p><button data-action="reset">필터 초기화</button></div>'}${department ? '' : '</div>'}
    ${profileOpen && rows.length && !rows.some(r => currentUniversityId() === r.universityId) ? '<p class="domestic-guidance">현재 대학은 이 순위·필터 목록에 없습니다.</p>' : ''}
    ${rankingSourceFooter(rows, filters, department)}`;
}

function universityRankingTable(rows, { brief = false } = {}) {
  const department = state.dataView === 'department';
  const metric = state.nationalSort === 'name' ? department ? 'subject' : 'preference' : state.nationalSort;
  const header = (key, label) => `<th scope="col" aria-sort="${state.nationalSort === key ? state.sortDirection === 'asc' ? 'ascending' : 'descending' : 'none'}"><button data-national-sort="${key}" aria-label="${label}" title="${label}">${label}${icon('down', state.nationalSort === key && state.sortDirection === 'asc' ? 'sort-ascending' : '')}</button></th>`;
  return `<table class="difficulty-chart national-chart ${department ? 'department-chart' : ''}"${brief ? ` data-ranking-metric="${metric}"` : ''} aria-label="${department ? '전공 평가 우선' : '고교생 대학 선호도'} 순위표"><thead><tr>${header('name', '대학')}${department ? header('subject', '전공 평가') : ''}${header('preference', '고교생 대학 선호')}${header('overall', '대학 종합평가')}${header('competition', '대학 지원 경쟁률')}${header('fallback', '자체 보완점수')}${brief ? '' : '<th scope="col">비교·관심</th>'}</tr></thead><tbody>${rows.map(row => difficultyRow(row, { brief })).join('')}</tbody></table>`;
}

function currentUniversityRankingRows(filters = { ...state, savedOnly: state.tab === 'saved' }) {
  return state.dataView === 'department' ? getDepartmentRankingRows(filters)
    : getNationalUniversityRows({ ...filters, level: 'all' });
}

function centerCurrentRankingSchool() {
  const list = document.querySelector('.ranking-profile main');
  const selected = list?.querySelector('.current-school');
  if (selected) list.scrollTop += selected.getBoundingClientRect().top - list.getBoundingClientRect().top
    - (list.clientHeight - selected.offsetHeight) / 2;
}

function rankingSourceFooter(rows = [], filters = state, department = false) {
  const national = ['cutoff', 'department'].includes(state.dataView);
  const scored = rows.filter(r => r.fallback?.score !== null && r.fallback?.score !== undefined);
  const schools = new Set(rows.map(r => r.universityId));
  const programs = department ? getVerifiedPrograms(filters).filter(p => schools.has(p.universityId)) : [];
  const primary = department ? getDepartmentPrimaryAssessment(filters) : null;
  return `<footer class="ranking-source-footer" aria-label="자료 출처">
    <details id="ranking-sources" ${document.querySelector('#ranking-sources')?.open ? 'open' : ''}>
      <summary>출처·산정 기준</summary>
      <nav class="footer-source-actions" aria-label="자료 안내"><button class="text-button" data-action="accuracy">자료 범위</button><button class="text-button" data-action="methodology">출처 정책</button><button class="text-button" data-action="community">참고자료·문화</button></nav>
      ${national ? `<p class="domestic-guidance">기본 순서: ${department ? '선택 전공의 기준 평가 → 기준 평가가 없는 학교는 ' : ''}공표 대학 선호도 → 공표 종합평가 → 둘 다 없는 대학의 자체 보완점수. 고교생 선호도는 공개 20곳 / 조사 대상 55곳 중 현재 ${rows.filter(r => r.preference).length}곳이 표시됩니다. 보완점수는 경쟁률 ${fallbackScoringMethod.weights.competition}% + 나머지 5개 속성 각 ${fallbackScoringMethod.weights.age}%이며 온라인 전용 별도 감점은 없습니다. 보완점수는 공식 평가·학과 교육력 순위가 아닙니다.</p>
      ${department ? `<details id="subject-ranking-source"><summary>전공 기본 정렬 · 기준 평가${primary ? ` · ${escape(primary.publisher)} ${primary.year}` : ' 미수집'}</summary>
      <p>같은 평가기관·연도·분야·척도의 결과 하나를 기준으로 사용하며 서로 다른 세계 순위나 등급을 합산하지 않습니다. 선택 전공에 직접 대응하는 단독분야를 결합분야보다 우선하고, 같은 범위에서는 국내 학문평가 → 최신연도 → 전국의 선택 학위 개설대학과 일치하는 수집 학교 수 → QS·THE·EduRank 순으로 기준을 선택합니다. 수집 범위가 넓다는 것은 더 우수한 방법론을 뜻하지 않습니다. 광역·졸업생·입시 참고자료는 개별 학과의 기본 순위로 사용하지 않습니다.</p>
      <p>기준은 지역·유형·검색·관심 대학 필터 이전에 선택합니다. 원래 세계·국내 순위·구간·등급을 유지하고 국내 순위를 새로 만들지 않습니다. 같은 순위·구간·등급 내에는 가나다순을 사용합니다. 기준 결과가 없는 학교는 대학 지표로 보완하며 미수집을 낮은 전공 순위로 해석하지 않습니다. 다른 평가의 결과는 별도 근거로 보존합니다.</p>
      ${primary ? `<h3>${escape(primary.publisher)} ${primary.year} · ${escape(primary.subject)}</h3><p>${primary.metric === 'grade' ? '국내 학문평가 등급 · 등급 내 숫자 순위 미공표' : primary.metric === 'worldRank' ? '공표 세계 순위 · 국내 순위로 환산하지 않음' : '원문 명시 국내 순위'} · 현재 학위의 전국 개설대학과 ${primary.entries.length}/${primary.collectedSize}개 수집 결과 일치${primary.combined ? ' · 결합분야이며 개별 학과 단독 평가 아님' : ''}. 연구평가는 고교생 선호·입결·학부 교육력 평가가 아니며 학위·개설·캠퍼스를 보장하지 않습니다.</p><ul>${[...new Set(primary.entries.flatMap(e => e.sources))].map(s => `<li><a href="${escape(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.title)}</a> · ${escape(s.limitation)}</li>`).join('')}</ul>` : '<p>해당 전공·학위·세부 주제에 사용할 수 있는 비교 평가를 아직 수집하지 못했습니다. 상위 분야의 결과를 임의 상속하지 않습니다.</p>'}</details>` : ''}
      ${department ? departmentAssessments(filters) : '<p class="domestic-guidance">특성화 대학은 교육대학과 명시 분류한 과학기술·에너지·교원양성·예술·체육·문화유산·해양 기관입니다. 규모만으로 분류하지 않으며 공식 평가군이 아닙니다. 전문·기능·원격 등은 별도 탭에 유지하고, 탭은 순위·점수를 바꾸지 않습니다.</p>'}
      <details class="result-guidance difficulty-guidance"><summary>평가·계산 방법</summary>${nationalMethodologyNotes(department)}${fallbackMethodologyNotes()}<p>지원 경쟁률은 같은 기준연도의 전체 공시 캠퍼스 정원내 지원자 합계 ÷ 모집인원 합계입니다. 학과별 경쟁률·합격률·입결이 아니며 필터로 다시 계산하지 않습니다. 합격자 수가 없어 합격률은 제공하지 않습니다.</p><p>학부가 기본입니다. 전공·학위·지역이 같은 공시 레코드에 있어야 하며 공식 프로그램은 명시된 지역만 사용합니다. 폐과 제외 공시가 현재 모집·인증을 보장하지는 않습니다.</p></details>
      ${department ? `<details class="offering-source-notes"><summary>전공 개설 근거</summary><p><a href="${directorySources['official-departments'].url}" target="_blank" rel="noopener noreferrer">대교협 ${directoryStats.sourceYear}년 학과 공시</a> · 학과명·계열 분류 및 학위·지역을 함께 확인합니다.</p>${programs.length ? `<ul>${programs.map(p => `<li><a href="${escape(p.source.url)}" target="_blank" rel="noopener noreferrer">${escape(p.university.name)} · ${escape(p.name)}</a></li>`).join('')}</ul>` : ''}</details>` : ''}
      ${scored.length ? `<details id="score-sources"><summary>대학별 보완점수 상세 · ${scored.length}곳</summary>${scored.map(r => `<section class="score-source-entry" id="score-source-${r.universityId}"><h4>${escape(r.university.name)}</h4>${fallbackScoreDetails(r)}</section>`).join('')}</details>` : ''}` : ''}
      <details class="footer-source-directory"><summary>전체 출처 목록</summary>${publicSourceList()}</details>
    </details>
  </footer>`;
}

function fallbackMethodologyNotes() {
  const { weights: w, caps: c, referenceYear } = fallbackScoringMethod;
  return `<h3>공표 선호·종합평가가 모두 없는 대학 · 자체 보완점수</h3>
    <p>최대 100점: 경쟁률 ${w.competition}점 + 설립연혁 ${w.age}점 + 국공립 ${w.public}점 + 학부 모집규모 ${w.size}점 + 학부 분야 폭 ${w.breadth}점 + 등록금 부담 ${w.affordability}점. 온라인 전용 학교에 별도 감점을 적용하지 않습니다. 사이트 편집 가중치이지 검증된 대학 우수성 산식이 아닙니다. 경쟁률은 합격률·교육력·입결이 아니며 오래됨·국공립·대규모·다양한 분야·저렴한 등록금도 더 좋은 교육을 보장하지 않습니다. 특성화·예술·전문·원격대 등은 이 기준에서 불리할 수 있습니다.</p>
    <p>경쟁률 = ${w.competition} × min(ln(1+지원 경쟁률) / ln(1+${c.competition}), 1). 설립연혁 = ${w.age} × min((${referenceYear}−공시 설립연도) / ${c.age}, 1). 국립·공립은 ${w.public}점, 사립은 0점, 미확인 유형은 미반영. 모집규모 = ${w.size} × min(ln(1+정원내 모집인원) / ln(1+${c.size}), 1). 학부 분야 폭 = ${w.breadth} × min(학부 공시의 중복 없는 탐색 분야 수 / ${c.breadth}, 1). 등록금 부담 = ${w.affordability} × max(1−학부 평균등록금 / ${c.tuition.toLocaleString('ko-KR')}원, 0).</p>
    <p>경쟁률은 같은 기준연도의 대학 전체 정원내 지원자 합계 ÷ 모집인원 합계이며 전공별 수치가 아닙니다. 설립연도는 해당 프로필의 가장 이른 공시 설립일이며 전신 역사를 추정하지 않습니다. 모집인원은 현재 재학생 수가 아닌 규모 대리지표입니다. 분야 폭은 학부 공시 분류의 다양성이지 학과 수·교육력 평가가 아니며 대학원 분야는 제외합니다. 등록금은 최신 수집연도의 학부 공시가 한 행인 경우만 사용합니다. 복수 캠퍼스·구분의 평균을 임의 평균하지 않으며 장학금·생활비를 차감한 실부담금이 아닙니다.</p>
    <p>미확인 항목은 점수를 추정하거나 나머지 배점을 늘리지 않습니다.     확인 배점이 ${w.age + w.public}/100이면 최대 ${w.age + w.public}점까지만 산출하므로 부분점수에는 자료 부족의 영향도 있습니다. 기본 보완군 정렬은 점수 내림차순 → 확인 배점 내림차순 → 가나다순입니다. 필터는 점수·배점을 바꾸지 않습니다. 경쟁률은 별도 열에서도 정렬할 수 있습니다. 장학금 총액은 재학생 분모가 없어 가산하지 않으며 연구·취업·현재 재학생 수도 비교 가능한 수집 자료가 없어 제외합니다.</p>`;
}

function fallbackScoreCell(row) {
  const score = row.fallback;
  if (!score) return '<span class="difficulty-missing">미적용</span>';
  if (score.score === null) return '<span class="difficulty-missing">산출 근거 없음</span>';
  return `<button class="fallback-score-link" data-score-source="${row.universityId}" aria-controls="score-source-${row.universityId}" aria-label="${escape(row.university.name)} 보완점수 ${score.score.toFixed(1)}점 · 하단 상세 보기"><strong>${score.score.toFixed(1)}<span>/100</span></strong><small>${score.coverage < 100 ? '부분 산출' : '자체 산출'}</small></button>`;
}

function fallbackScoreDetails(row) {
  const score = row.fallback;
  if (!score) return '<span class="difficulty-missing">공표자료 우선 · 미적용</span>';
  if (score.score === null) return '<span class="difficulty-missing">산출 근거 없음</span>';
  const value = c => c.value === null ? '미확인 · 미반영'
    : c.id === 'competition' ? `${c.value.toLocaleString('ko-KR', { maximumFractionDigits: 2 })}:1`
    : c.id === 'age' ? `${c.value}년 설립`
    : c.id === 'size' ? `${c.value.toLocaleString('ko-KR')}명 모집 · 재학생 수 아님`
    : c.id === 'breadth' ? `${c.value}개 학부 탐색 분야`
    : c.id === 'affordability' ? `${c.value.toLocaleString('ko-KR')}원` : c.value;
  return `<details class="fallback-score-detail"><summary aria-label="${escape(row.university.name)} 자체 보완점수 ${score.score.toFixed(1)}점 · 산식 상세"><strong>${score.score.toFixed(1)}<span>/100</span></strong><small>${score.coverage < 100 ? '부분 산출' : '자체 산출'}</small><small>확인 배점 ${score.coverage}/100</small></summary><ul>${score.components.map(c => `<li><a href="${directorySources[c.sourceId].url}" target="_blank" rel="noopener noreferrer">${escape(c.label)}</a>: ${escape(value(c))}${c.value !== null && c.year ? ` · ${escape(c.year)}년 자료` : ''}<br>${c.points === null ? '점수 미반영' : `${c.points.toFixed(2)} / ${c.weight}점`}${c.note ? `<br>${escape(c.note)}` : ''}</li>`).join('')}</ul><p>사이트 편집 가중치 · 대학 전체 지표 ·   경쟁률 ${fallbackScoringMethod.weights.competition}% · 온라인 전용 별도 감점 없음 · 학과 평가 아님. 미확인은 0점 평가가 아니며 나머지 배점을 늘리지 않습니다.</p></details>`;
}

function difficultyRow(row, { brief = false } = {}) {
  const u = row.university;
  const current = currentUniversityId() === u.id;
  const total = row.competitionTotal;
  const competition = total?.ratio !== null && total?.ratio !== undefined
    ? `<strong>${total.ratio.toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}:1</strong><small>${total.year}년 · 정원내 합계</small><small>지원 ${total.applicants.toLocaleString('ko-KR')} / 모집 ${total.recruited.toLocaleString('ko-KR')}</small>`
    : `<span class="difficulty-missing" title="${total ? '비교 불가 · 미공시/모집 0' : '공시 미수집'}">${brief ? total ? '비교 불가' : '미수집' : total ? '비교 불가 · 미공시/모집 0' : '공시 미수집'}</span>`;
  const brand = row.online;
  const overall = row.overall;
  const overallText = overall ? `<strong>${overall.tied ? '공동 ' : ''}${overall.overallRank}위</strong><small>${overall.score}/${nationalRankingMethod.maximum}점 · 2026</small>${overall.campus ? `<small>평가: ${escape(overall.scope)}</small>` : ''}`
    : `<span class="difficulty-missing" title="${escape(row.overallMissingReason)}">${brief ? row.overallMissingReason.includes('특성화') ? '별도 평가' : '미수집' : escape(row.overallMissingReason)}</span>`;
  const preference = row.preference;
  const preferenceText = preference ? `<strong>${preference.brandRank}위</strong><small>2026 · 대학 전체</small>${preference.campus ? `<small>원표: ${escape(preference.campus)} 캠퍼스</small>` : ''}`
    : `<span class="difficulty-missing" title="공표 선호순위 미수집">${brief ? '미수집' : '공표 선호순위 미수집'}</span>`;
  return `<tr class="difficulty-row national-row ${current ? 'current-school' : ''}" data-university-id="${u.id}"${overall ? ` data-overall-rank="${overall.overallRank}"` : ''}${brand ? ` data-brand-rank="${brand.brandRank}"` : ''}>
    <td class="difficulty-school">${schoolLink(u, crest, escape, 'verified-school', current)}<small>${escape(u.kind)} · ${escape(u.region)}</small>${row.offeringDegrees ? `<small class="offering-evidence">${escape(row.offeringDegrees.map(d => d.replace(' 공식 과정', '')).join(' · '))}${row.offeringRegions.length ? ` · ${escape(row.offeringRegions.join('·'))}` : ' · 전공 지역 미확인'}</small>` : ''}</td>
    ${Object.hasOwn(row, 'subjectAssessment') ? `<td class="difficulty-subject" data-label="전공 평가">${subjectAssessmentCell(row)}</td>` : ''}
    <td class="difficulty-preference" data-label="고교생 대학 선호">${preferenceText}</td>
    <td class="difficulty-brand" data-label="대학 종합평가">${overallText}</td>
    <td class="difficulty-competition" data-label="대학 지원 경쟁률">${competition}</td>
    <td class="difficulty-fallback" data-label="자체 보완점수">${fallbackScoreCell(row)}</td>
    ${brief ? '' : `<td class="row-actions"><button class="compare-check ${state.compare.includes(u.id) ? 'checked' : ''}" data-compare="${u.id}" aria-label="${escape(u.name)} 비교 선택" aria-pressed="${state.compare.includes(u.id)}">${state.compare.includes(u.id) ? icon('check') : ''}</button>${bookmarkButton(u, pageUI())}</td>`}
  </tr>`;
}

function subjectAssessmentCell(row) {
  const assessment = row.subjectAssessment;
  if (!assessment) return '<span class="difficulty-missing" title="기준 평가 미수집">기준 평가 미수집</span>';
  const value = subjectAssessmentValue(assessment);
  return `<button class="fallback-score-link" data-action="subject-source" aria-controls="subject-ranking-source" aria-label="${escape(row.university.name)} 전공 평가 ${escape(value)} · 하단 근거 보기"><strong>${escape(value)}</strong><small>${assessment.year} · ${assessment.publisher === 'EduRank' ? '연구성과' : assessment.metric === 'grade' ? '학문등급' : '학문분야'}</small></button>`;
}

function subjectAssessmentValue(assessment) {
  return assessment.metric === 'grade' ? assessment.grade
    : `${assessment.metric === 'worldRank' ? '세계' : '국내'} ${assessment[assessment.metric]}위`;
}

function renderBrandResults() {
  const filters = { ...state, savedOnly: state.tab === 'saved' };
  const groups = getBrandRankingGroups(filters);
  const entries = groups.flatMap(g => g.entries);
  const ranked = new Set(getBrandRankingEvidence().map(e => e.universityId));
  const otherSchools = state.brandComparison === 'all'
    ? getDirectoryInstitutions(universities, { ...filters, discipline: undefined })
      .filter(u => !/대학원/.test(u.kind) && !ranked.has(u.id)) : [];
  document.querySelector('#ranking-results').innerHTML = `
    <div class="results-meta"><div><strong>브랜드 파워·사회 평판</strong><span>${new Set(entries.map(e => e.universityId)).size}개 기관 · ${entries.length}개 기록 · ${groups.length}개 별도 표</span></div></div>
    <details class="prestige-history result-guidance"><summary>역사적 명문 이미지 · 2005~2025 · 합성 서열 없음</summary><p>브랜드 활동량, 고교생·학부모 선호, 교사 추천, 기업 평판, 졸업생 영향력은 다른 기준입니다. 2025와 2026 설문은 대상 대학·표본수가 달라 단순 전년 대비 비교하지 않습니다. 밈·SKY 같은 별칭에 숫자 순위를 부여하지 않습니다.</p>${prestigeContext.map(c => `<article><strong>${escape(c.period)} · ${escape(c.title)}</strong><p>${escape(c.note)}</p><a href="${escape(brandRankingSources[c.sourceId].url)}" target="_blank" rel="noopener noreferrer">${escape(brandRankingSources[c.sourceId].title)}</a></article>`).join('')}</details>
    ${groups.map(g => `<section class="published-group brand-group" data-brand-group="${g.id}">
      <div class="published-group-heading"><h2>${g.kind === 'online' ? '브랜드 파워 순위 · ' : ''}${escape(g.subject)} · ${escape(g.period)}</h2><span>${g.entries.length}/${g.cohortSize}개 기록 · 원래 위치 유지</span></div>
      <p class="domestic-guidance">${escape(g.publisher)}${g.from ? ` · ${g.from}~${g.to}` : ''} · ${escape(g.note)}</p>${g.entries.map(rankingRow).join('')}
    </section>`).join('')}
    ${entries.length ? '' : '<div class="empty-state"><h3>현재 조건의 공표 평판 자료 없음</h3><p>미수집 대학에 낮은 순위나 추정 점수를 부여하지 않습니다.</p><button data-action="reset">필터 초기화</button></div>'}
    <p class="domestic-guidance">자료별 원래 위치·빈 순위·공표연도를 유지합니다. 대학 브랜드를 캠퍼스·전공으로 상속하지 않으며 기관의 현행 운영·인증은 별도 확인하세요. <a href="#/universities">전체 대학 보기</a></p>
    ${otherSchools.length ? `<section class="institution-discovery brand-unranked"><div class="published-group-heading"><h2>추가 개설대학 · 수집 순위 없음</h2><span>${otherSchools.length}개 기관 · 가나다순 · 순위 아님</span></div><p class="domestic-guidance">${directoryStats.sourceYear}년 공시 기반 · 위 표에 없는 대학도 탐색할 수 있습니다. 낮은 평판·학과 미개설을 뜻하지 않습니다.</p><div class="institution-grid">${otherSchools.map(u => `<article class="institution-card">${schoolLink(u, crest, escape)}<small>${escape(u.kind)} · ${escape(u.region)}</small></article>`).join('')}</div></section>` : ''}`;
}

function renderDomesticResults() {
  const filters = { ...state, savedOnly: state.tab === 'saved' };
  const groups = getDomesticRankingGroups(state.discipline, filters);
  const ranked = new Set(groups.flatMap(g => g.entries.map(e => e.university.id)));
  const otherPrograms = getVerifiedPrograms(filters).filter(p => !ranked.has(p.universityId));
  document.querySelector('#ranking-results').innerHTML = `
    <div class="results-meta"><div><strong>${currentDiscipline().name}</strong><span>국내 ${ranked.size}개 대학 · ${groups.length}개 비교</span></div><details class="result-guidance"><summary>기준 구분</summary><p>국내 학문분야 등급, 졸업생·기업 선호도, 입시 경쟁률은 서로 다른 기준입니다. 합산한 종합 서열이 아닙니다. 분야 참고 표는 선택 학과의 독립 순위가 아닙니다.</p></details></div>
    ${groups.map(g => `<section class="published-group domestic-group" data-domestic-group="${g.id}"><div class="published-group-heading"><h2>${escape(g.publisher)} ${g.year} · ${escape(g.subject)}</h2><span>${g.isReference || g.scope === 'broad-field' ? '분야 참고' : g.kind === 'academic' ? '국내 등급 평가' : g.kind === 'admissions' ? '입시 지표' : '국내 공표 순위'}</span></div><p class="domestic-guidance">${escape(g.note)}</p>${g.entries.map(rankingRow).join('')}</section>`).join('')}
    ${!groups.length ? `<div class="empty-state"><h3>현재 조건의 국내 수치 자료 미확인</h3><p>세계 평가로 대신 채우지 않습니다. 공식 전공 개설 자료는 순위와 별도로 확인하세요.</p><button data-action="reset">필터 초기화</button><button data-view="verified">학과·학위 확인</button></div>` : ''}
    ${otherPrograms.length ? '<section class="domestic-programs"><h2>순위와 별개 · 공식 개설 확인</h2><div id="domestic-programs"></div></section>' : ''}`;
  if (otherPrograms.length) renderVerifiedResults(otherPrograms, '#domestic-programs');
}

function renderPublishedResults() {
  const groups = getPublishedRankingGroups(state.discipline, { ...state, savedOnly: state.tab === 'saved' });
  document.querySelector('#ranking-results').innerHTML = `
    <div class="results-meta"><div><strong>${currentDiscipline().name}</strong><span>${new Set(groups.flatMap(g => g.entries.map(e => e.universityId))).size}개 대학 · ${groups.length}개 평가</span></div><details class="result-guidance"><summary>부분 자료·한계</summary><p>    공개 보도·대학 발표와 EduRank 원문 기준입니다. QS 원표 전체는 독립 검증하지 못했습니다. EduRank는 논문·인용 연구성과이며 학부·대학원·현행 전공을 구별하지 않습니다. 결합·광역분야는 선택 전공의 단독 평가가 아니며, 학부/대학원 과정별·입결 순위가 아닙니다. 지역·유형은 학교 프로필 참고 정보입니다.</p><p>구간·동순위 안의 순서는 가나다순이며 개별 우열이 아닙니다. 미확인은 낮은 경쟁력이나 학과 미개설을 뜻하지 않습니다.</p></details></div>
    ${groups.map(g => `<section class="published-group"><div class="published-group-heading"><h2>${escape(g.publisher)} ${g.year} · ${escape(g.subject)}</h2>${g.scope === 'broad-field' || g.entries[0].majorIds.length > 1 ? `<span>${g.scope === 'broad-field' ? '광역분야' : '결합분야'}</span>` : ''}</div>${g.entries.map(rankingRow).join('')}</section>`).join('')}
    ${!groups.length ? `<div class="empty-state"><h3>공표 순위 미확인</h3><p>현재 전공·필터의 근거가 없습니다. 학과 미개설이나 낮은 경쟁력을 뜻하지 않습니다.</p><button data-action="reset">필터 초기화</button><button data-view="verified">학과·학위 확인</button></div>` : ''}
    `;
}

function renderTray() {
  document.querySelector('#compare-tray').innerHTML = state.compare.length ? `<div class="compare-tray"><span>${icon('compare')} <strong>${state.compare.length}개 대학 선택</strong><span class="tray-names">${state.compare.map(id => universities.find(u => u.id === id).name).join(' · ')}</span></span><div><button class="tray-clear" data-action="clear-compare">초기화</button><button class="primary-button" data-action="compare">비교하기 ${icon('arrow')}</button></div></div>` : '';
}

function programList(programs) {
  return `<ul class="verified-program-list">${programs.map(p => `<li><div class="program-title"><strong>${escape(p.name)}</strong><span class="degree-badge">${p.level === 'undergraduate' ? '학부' : p.level === 'graduate' ? '대학원' : '학위 미확인'}</span></div><p>${escape(p.pathway)}${p.campus ? ` · ${escape(p.campus)}` : ''}</p>${p.notes ? `<p class="program-note">${escape(p.notes)}</p>` : ''}<a class="program-source" href="${escape(p.source.url)}" target="_blank" rel="noopener noreferrer">${icon('globe')} ${escape(p.source.title)} ${icon('arrow')}</a><small>${p.source.method === 'page' ? '공식 웹본문 확인' : '공식 페이지 검색 색인 확인 · 원문 열람 제한 가능'} · 확인 ${reviewedOn}</small></li>`).join('')}</ul>`;
}

function renderVerifiedResults(programs = getVerifiedPrograms({ ...state, savedOnly: state.tab === 'saved' }), target = '#ranking-results') {
  const groups = new Map();
  for (const p of programs) {
    if (!groups.has(p.universityId)) groups.set(p.universityId, { university: p.university, programs: [] });
    groups.get(p.universityId).programs.push(p);
  }
  const all = [...groups.values()];
  const visible = all;
  document.querySelector(target).innerHTML = `
    <div class="results-meta"><div><strong>${currentDiscipline().name}</strong><span>${all.length}개 대학 · ${programs.length}개 프로그램</span></div><details class="result-guidance"><summary>순위 아님</summary><p>공식 학과·교육과정 확인 목록이며 가나다순입니다. 지역·유형은 학교 프로필 기준입니다. 학위·캠퍼스·현재 모집 여부는 각 프로그램 출처에서 확인하세요.</p></details></div>
    <div class="verified-results">${visible.map(({ university: u, programs: entries }) => `<article class="verified-card"><div class="verified-card-heading">${schoolLink(u, crest, escape)}<div class="row-actions"><button class="compare-check ${state.compare.includes(u.id) ? 'checked' : ''}" data-compare="${u.id}" aria-label="${u.name} 비교 선택" aria-pressed="${state.compare.includes(u.id)}">${state.compare.includes(u.id) ? icon('check') : ''}</button>${bookmarkButton(u, pageUI())}</div></div><details class="program-fold"><summary><span class="program-preview">${escape(entries[0].name)}</span><span>${entries.length}개 · 상세 ${icon('down')}</span></summary>${programList(entries)}</details></article>`).join('')}
    ${!all.length ? `<div class="empty-state"><h3>학과 자료 미확인</h3><p>현재 조건의 근거가 없습니다. 학과 미개설을 뜻하지 않습니다.</p><button data-action="reset">필터 초기화</button></div>` : ''}</div>
    `;
}

function publicSourceList() {
  const labels = { news: '언론 보도', university: '대학 발표', publisher: '평가기관 안내', research: '학술 연구 · 당시 맥락', encyclopedia: '위키백과 · 맥락 참고', 'community-wiki': '커뮤니티 위키 · 맥락 참고' };
  const list = sources => `<div class="source-directory">${sources.map(s => `<article><a href="${escape(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.title)} ${icon('arrow')}</a><small>${labels[s.kind]} · ${escape(s.access)}</small><p>${escape(s.note)}</p></article>`).join('')}</div>`;
  return `${list([...Object.values(nationalRankingSources), competitionSource, ...Object.values(cutoffSources), ...Object.values(brandRankingSources), ...Object.values(domesticSources)].map(s => ({ ...s, note: s.limitation })))}<details class="coverage-fold"><summary>보조자료 · 기존 세계평가·위키 출처</summary>${list([...Object.values(rankingSources).map(s => ({ ...s, note: s.limitation })), ...publicReferences])}</details>`;
}

function accuracy() {
  modal('확인한 사실과, 아직 모르는 것을 구분합니다.', 'ACCURACY & SOURCES', `
    <p class="modal-intro">확인일 ${reviewedOn}. 대교협 ${directoryStats.sourceYear}년 공시 기본정보 ${directoryStats.institutionSourceRows}행과 학과정보 ${directoryStats.departmentSourceRows}행을 수집했습니다. ${directoryStats.undergraduateInstitutions}개 대학·전문대·원격대 공시 기관과 대학원대학·소속 대학원을 구분합니다. 폐과 ${directoryStats.closedDepartmentsExcluded}행은 개설 탐색에서 제외했습니다. 공시 등재는 현재 기관평가인증이나 공식 순위를 뜻하지 않습니다. 별도 대학 원문 근거 ${verificationStats.programs}개도 유지합니다.</p>
    <h3>첫 화면 · 전공별 고교생 대학 선호 순위</h3>${nationalMethodologyNotes()}<p>대학명·고교생 대학 선호·대학 종합평가·대학 지원 경쟁률은 양방향 정렬됩니다. 경쟁률은 필터 전 대학 전체 공시 합계이며 합격률은 미공시입니다. 온라인 브랜드 활동은 보조 원자료로만 유지합니다.</p>
    <h3>전체 공시 지원 경쟁률 · 합격률 미확인</h3><p>${competitionStats.disclosureYear}년 공시 ${competitionStats.currentRows.toLocaleString('ko-KR')}행 전체를 ${competitionStats.institutions}개 기관·${competitionStats.scopes}개 학교코드/본분교/기준연도 조합으로 집계합니다. 별도 캠퍼스 공시표는 정원내 지원자 합계 ÷ 정원내 모집인원 합계를 내림차순 정렬하고 대면·원격 대학을 구분합니다. 학과 경쟁률의 평균이나 정원외 합계와의 혼합은 하지 않습니다. 결측값·모집인원 0·폐교/통합 이전 기관은 순위 없이 표시합니다. 합격자 수가 없어 실제 합격률 순위는 확인할 수 없습니다. 입학자 수나 경쟁률 역수를 합격률로 만들지 않습니다.</p>
    <h3>보조자료 · 브랜드·사회 평판</h3><p>2026년 11월 대학 100행·전문대 97행·사이버대 19행의 공개 브랜드 원표 전체를 수록합니다. 중앙일보 2026·2025의 고교생·학부모·교사·기업 설문과 2026 졸업생 영향력은 각각 별도 표입니다. 본문에만 있는 일부 위치는 빈 순위를 유지합니다. 2005 보도·2008 학술 연구·대중문화의 SKY 명칭은 역사적 맥락이지 내부 서열이나 현재 전국민 여론이 아닙니다. 서로 다른 집단·연도·기관 종류의 지수를 합산하거나 캠퍼스·전공으로 상속하지 않습니다. 공표 원표에 남은 통합 이전 학교와 명칭은 현행 운영 여부와 구분합니다.</p>
    <h3>전공 탐색 · 국내 비교</h3><p>중앙일보 국내 학문분야·반도체 평가와 기업 선호도, 예술계 졸업생 영향력, 전국 10개 수의대 정시 경쟁률 및 서울예대 전공별 공식 지원 현황을 제공합니다. 등급 내 순위를 만들지 않고 경쟁률 순서는 원래 수록 대학 전체 기준으로 유지합니다. 예술계 전체 지표와 수의예과 입시는 세부 전공의 독립 순위가 아닙니다.</p>
    <p>전공 화면의 펼침에서 국내 평가와 외부 학문분야 자료를 출처별로 확인할 수 있습니다. <button class="text-button" data-view="published">세계 평가 참고 자료</button>에서도 원래 수치를 유지합니다. EduRank는 논문·인용 기반 연구성과이며 학부·대학원·현행 전공 개설을 구별하지 않습니다. 국내 자료가 없다고 외부 순위를 국내 선호도나 입결로 바꾸지 않습니다.</p>
    <details class="coverage-fold"><summary>국내 자료 연결 상태 · ${domesticCoverage.filter(c => c.status !== 'unverified').length}/${catalogStats.majors}개 주제</summary><ul class="coverage-list">${domesticCoverage.map(c => `<li><strong>${c.name}</strong><span>${c.status === 'subject' ? '국내 전공 관련 평가·지표 있음 · 원래 범위 확인' : c.status === 'context' ? '국내 분야 참고 자료 · 학과별 순위 아님' : '국내 수치 자료 미확인'}</span></li>`).join('')}</ul></details>
    <h3>추정 순위 제거와 공표 근거</h3><ul class="accuracy-list">
      <li>기존 합성 점수·순위·평판 수치와 데모 선택을 제거했습니다. 전공·단과대학 평균이나 밈에서 순위를 만들지 않습니다.</li>
      <li>${rankingCoverage.filter(c => c.status === 'sourced').length}/${catalogStats.majors}개 주제에 수집한 공표 순위가 연결되어 있습니다. 출처에 없는 세계·국내 순위는 미확인으로 남깁니다. 부분 목록의 위치를 국내 순위로 계산하지 않습니다.</li>
      <li>QS 2026과 THE 2025, 세부 평가분야와 광역분야를 별도 표로 표시합니다. 공동 순위와 순위 구간을 그대로 보존하며 세부전공으로 상속하지 않습니다.</li>
      <li>경희대 Hospitality경영학과는 호텔·컨벤션·외식 분야를 합친 학과입니다. 세 개의 현행 독립학과로 간주하지 않습니다.</li>
      <li>한국외대 통번역대학원의 확인 자료는 석사과정입니다. 서울대 법학·치의학은 확인한 전문대학원 자료의 경로를 표시하며, 학석사통합 등 전체 입학 경로를 인증하지 않습니다.</li>
      <li>서울대의 공식 명칭은 융합학습과학전공입니다. 학부 전입·복수전공 등 경로는 별도 확인해야 합니다. AI 연합전공과 일반 모집학과도 구분합니다. 근거만으로 학위를 확정하지 못한 학과는 학위 미확인으로 표시합니다.</li>
      <li>국민대 자동차모빌리티대학의 자동차IT융합·미래모빌리티, 부경대 수산생명의학, 한국공학대 반도체, 한국전통문화대 문화유산 분야를 추가했습니다. 수산생명의학을 수의사 자격 과정으로 간주하지 않습니다.</li>
    </ul>
    <h3>외부 순위의 범위</h3><p>공개 언론 보도·첨부 표·대학 발표 및 EduRank 원문에서 명시된 수치만 사용했습니다. EduRank 2026 갱신본의 26개 학문분야에서 세계 순위 361건을 수집했고, 목록 위치에서 국내 순위를 만들지 않았습니다. 컴퓨터과학은 상위 40교, 나머지는 분야별 5~20교(유아교육 전체 6교)로 전국 전수 목록이 아닙니다. 연구성과는 고교생 선호·입결·학부 교육력과 다릅니다. QS 원표는 접근 제한·동적 페이지로 전체 결과를 독립 검증하지 못했습니다. 기사 내부의 불일치하는 합계·전년 변동·모호한 학교명은 채택하지 않았습니다. 합쳐진 평가분야는 개별 한국 학과의 단독 순위가 아니며, 연구 결과 자체가 현행 학위·학과 개설을 증명하지 않습니다.</p>
    <h3>위키백과·나무위키의 역할</h3><p>위키는 평가제도·서열 담론과 원출처를 찾는 참고자료입니다. 나무위키 QS 페이지는 HTTP 403으로 전체 원문을 확인하지 못했습니다. 검색 색인만으로 숫자 순위를 채택하거나 커뮤니티 의견을 측정치로 바꾸지 않았습니다.</p>
    <h3>공개 참고자료와 접근 상태</h3>${publicSourceList()}
    <details class="coverage-fold"><summary>전체 ${catalogStats.majors}개 전공 주제의 공표 순위 확인 상태</summary><ul class="coverage-list">${rankingCoverage.map(c => `<li><strong>${c.name}</strong><span>${c.status === 'sourced' ? '공표 순위 근거 있음 · 원래 평가범위 확인 필요' : '특정 순위 미확인'}</span></li>`).join('')}</ul></details>
    <h3>확인 수준과 남은 한계</h3><p>각 프로그램에 공식 웹본문 또는 공식 검색 색인 확인 여부를 표시합니다. 학과명 일부는 공식 영문명의 한글 표기입니다. 검색 색인·옛 모집요강은 현재 입학을 보장하지 않습니다. KENTECH 학부 명칭은 2025 모집요강 근거입니다. 학교 소재지·설립유형은 참고 프로필이며 전체 캠퍼스를 검증하지 않았습니다. 지역명은 검색용 분류로 행정구역 개편을 인증하지 않습니다. 밈은 수집한 인터넷 여론이 아닌 자체 제작 표현입니다.</p>
    <div class="source-box">${icon('info')} 원문 링크의 교육과정·학위·캠퍼스·모집연도를 확인하고, 실제 지원 전에는 <a href="https://www.adiga.kr/" target="_blank" rel="noopener noreferrer">어디가</a>와 각 대학의 최신 모집요강을 확인하세요.</div>`, true);
}

function notify(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 3500);
}

function modal(title, eyebrow, content, wide = false) {
  const dialog = document.querySelector('#modal');
  dialog.className = wide ? 'wide-modal' : '';
  dialog.setAttribute('aria-labelledby', 'modal-title');
  dialog.innerHTML = `<div class="modal-header"><div><span class="eyebrow">${eyebrow}</span><h2 id="modal-title">${title}</h2></div><button class="icon-button" data-action="close" aria-label="닫기">${icon('close')}</button></div><div class="modal-content">${content}</div>`;
  dialog.showModal();
}

function majorDirectory() {
  const available = availableFields();
  const topics = available.flatMap(f => f.disciplines.filter(d => !d.isCollege));
  modal('무엇을 공부하고 싶나요?', 'EXPLORE YOUR INTERESTS', `<p class="modal-intro">${state.level === 'undergraduate' ? '학부' : state.level === 'graduate' ? '대학원' : '전체 학위'} · ${available.length}개 탐색 계열, ${topics.length}개 전공, ${topics.reduce((n, d) => n + d.specialties.length - 1, 0)}개 세부 주제입니다. 선택 학위에 개설 근거가 있는 학교가 한 곳 이상인 항목만 표시합니다. 학교가 없는 전공·세부 주제는 제외하며, 검색·지역·관심 대학 필터 때문에 전공 자체를 삭제하지 않습니다. 개설 근거와 평가 근거는 별개이며 계열명은 실제 단과대학이나 모집단위를 인증하지 않습니다.</p><div class="directory-search">${icon('search')}<input id="major-search" type="search" placeholder="예: 반도체, 학습과학, 보존과학, 자동차IT" aria-label="단과대학·전공·세부전공 검색" /></div><div id="directory-results"></div>`, true);
  renderDirectoryResults();
  document.querySelector('#major-search').focus();
}

function renderDirectoryResults() {
  const term = document.querySelector('#major-search').value.trim().toLowerCase();
  const groups = searchCatalog(term, availableFields());
  const total = groups.reduce((n, g) => n + g.disciplines.length, 0);
  document.querySelector('#directory-results').innerHTML = `<p class="directory-count" role="status">${groups.length}개 단과대학 · ${total}개 전공 ${term ? '검색 결과' : '전체 보기'}</p>${groups.map(({ field, disciplines }) => `<section class="directory-college"><div class="directory-college-heading"><div>${icon(field.icon)}<h3>${field.name}</h3><span>${disciplines.length}개 전공</span></div><button data-field="${field.id}">단과대학 종합 ${icon('arrow')}</button></div><div class="directory-majors">${disciplines.map(d => {
    const collegeMatch = `${field.name} ${field.english}`.toLowerCase().includes(term);
    const match = term && !collegeMatch && !d.name.toLowerCase().includes(term) ? d.specialties.slice(1).find(s => s.toLowerCase().includes(term)) : undefined;
    const official = getVerifiedPrograms({ discipline: d.id, level: state.level, ...(match ? { specialty: match } : {}) });
    const published = getRankingEvidence(d.id, match ? { specialty: match } : {});
    const domestic = getDomesticRankingGroups(d.id, match ? { specialty: match } : {});
    const schoolCount = match ? getDepartmentPreferenceRows({ discipline: d.id, level: state.level, specialty: match }).length : d.schoolCount;
    return `<button data-field="${field.id}" data-discipline="${d.id}" ${match ? `data-specialty="${match}"` : ''}><strong>${d.name}</strong><span>${d.specialties.slice(1).join(' · ') || '공표 평가분야·학과 자료로 탐색'}</span><small>${match ? `${match} · ` : ''}        개설 근거 ${schoolCount}개 대학${official.length ? ` · 별도 원문 ${official.length}건` : ''}<br>${domestic.length ? `국내 비교 ${domestic.length}개 · ${domestic.every(g => g.isReference) ? '분야 참고, 학과 순위 아님' : '평가·지표 기준 확인'}` : '국내 수치 자료 미확인'}${state.dataView === 'published' ? ` · 세계 평가 ${published.length}건` : ''} ${icon('arrow')}</small></button>`;
  }).join('')}</div></section>`).join('')}${!total ? `<div class="empty-state">${icon('search')}<h3>찾는 전공이 없어요</h3><p>다른 단과대학·전공·세부전공 이름으로 검색해보세요.</p><button data-action="clear-major-search">전체 전공 보기 ${icon('arrow')}</button></div>` : ''}`;
}

function methodology() {
  modal('숫자를 만들지 않는 출처 정책', 'PUBLISHED RESULTS, NOT GUESSES', `
    ${nationalMethodologyNotes()}<p class="modal-intro">전공별 개설대학 표와 전국 대학 표에서 고교생 대학 선호·대학 종합평가·대학 지원 경쟁률을 각각 정렬할 수 있습니다. 경쟁률은 같은 기준연도의 정원내 지원 합계 ÷ 모집 합계이며 캠퍼스 비율을 평균하지 않습니다. 지역 필터는 기관을 좁힐 뿐 수치를 바꾸지 않습니다. 합격자 수가 없어 합격률은 미공시입니다. 온라인 활동·경쟁률을 종합점수에 더하거나 서로 다른 연도·기관 종류·전공으로 평가를 상속하지 않습니다.</p>
    <h3>국내 비교의 기준</h3><p>국내 학문분야 등급, 졸업생·기업 선호도, 입시 경쟁률을 별도 표로 표시합니다. 수의대의 경쟁률 순서는 원표의 전국 10개교 전체를 내림차순 정렬한 것으로 필터를 바꿔도 유지합니다. 높은 경쟁률이 높은 교육력·연구력이나 입결을 뜻하지 않습니다. 예술계 졸업생 지표는 개별 음악·미술·연기 학과의 순위가 아닙니다. 서울예대 성별 경쟁률은 합산하지 않으며 한 대학만으로 순위를 만들지 않습니다.</p>
    <h3>비교 가능한 것만 나란히</h3><p>동일 기관·연도·평가분야의 수집 결과를 별도 표로 표시합니다. 구간·동순위 안에서는 가나다순이며 개별 우열을 부여하지 않습니다. 지역·학교 필터를 바꿔도 원래 공표 수치를 유지합니다. 누락된 세계·국내 순위를 목록 위치나 다른 해 결과로 추정하지 않습니다.</p>
    <h3>모든 전공에 순위가 있지는 않습니다</h3><p>QS 2026 안내는 55개 세부 평가분야와 5개 광역분야를 설명합니다. 이 사이트의 ${catalogStats.majors}개 전공 및 ${catalogStats.specialties}개 세부 주제 전체에 별도 순위가 있다는 뜻이 아닙니다. 결합 평가분야·광역분야를 더 좁은 전공의 단독 순위로 해석하지 마세요. 미확인은 낮은 경쟁력이나 학과 미개설을 뜻하지 않습니다.</p>
    <h3>자료의 한계도 함께</h3><p>순위는 언론의 공표 결과 보도와 대학 발표에서 확인했습니다. QS 원표 전체를 독립 검증하지 못했습니다. 위키백과는 제도 맥락, 나무위키는 미검증 커뮤니티 맥락으로만 연결합니다. 밈은 자체 제작 에디토리얼이며 조사한 여론이나 측정치가 아닙니다.</p>
    <div class="source-box">${icon('info')} 원문 접근 상태와 전체 주제의 확인 범위는 <button class="text-button" data-action="accuracy">자료·정확성 안내</button>에서 확인하세요.</div>`);
}

function community() {
  const cards = universities.filter(u => u.meme);
  modal('공개자료와 숫자 밖의 대학 이야기', 'PUBLIC SOURCES & EDITORIAL CULTURE', `<p class="modal-intro">위키백과·나무위키는 평가와 서열 담론을 탐색하는 참고자료이며 숫자 순위를 인증하지 않습니다. 나무위키 전체 원문은 검증하지 못했습니다.</p>${publicSourceList()}<h3>자체 제작 브랜드 카드 · 순위 근거 아님</h3><p class="modal-intro">${cards.length}개 카드의 표현은 수집한 게시물·여론조사 결과가 아닌 에디토리얼입니다. 평판 점수를 부여하지 않습니다.</p><div class="meme-grid">${cards.map(u => `<button class="meme-card" data-meme="${u.id}" style="--crest:${u.color}">${crest(u)}<span>${u.name}</span><strong>“${u.meme}”</strong><small>${icon('sparkles')} 자체 제작 · 순위 근거 아님 ${icon('arrow')}</small></button>`).join('')}</div>`, true);
}

function compare() {
  if (state.compare.length < 2) { notify('대학 옆 체크박스에서 비교할 대학을 2~3개 선택해주세요.'); return; }
  const brand = state.dataView === 'brand';
  const selected = state.compare.map(id => getUniversityById(id));
  const cutoff = ['cutoff', 'department'].includes(state.dataView);
  const competition = state.dataView === 'competition';
  const globalView = brand || cutoff || competition;
  const programs = globalView ? [] : getVerifiedPrograms({ discipline: state.discipline, specialty: state.specialty, level: state.level });
  const rankings = currentRankingEntries();
  const nationalRows = cutoff ? getNationalUniversityRows() : [];
  modal(competition ? '공시 지원 경쟁률을 비교하세요.' : state.dataView === 'department' ? '전공 평가와 대학 전체 지표를 구분해 비교하세요.' : cutoff ? '종합평가·선호·지원 공시를 비교하세요.' : brand ? '브랜드·평판을 나란히 비교하세요.' : '공표 평가와 학과를 나란히 비교하세요.', 'SOURCE-BACKED COMPARISON', `<p class="modal-intro">${competition ? '정원내 지원자 합계 ÷ 모집인원 합계입니다. 합격자 수 미공시로 합격률은 제공하지 않습니다. 학교코드·본분교·기준연도별 결과이며 높은 경쟁률은 높은 입결이나 낮은 합격률을 보장하지 않습니다.' : state.dataView === 'department' ? '선택 전공의 출처별 평가와 대학 전체 지표를 구분합니다. 연구성과·입시·설문은 합산하거나 같은 학과 순위로 해석하지 않습니다.' : cutoff ? '2026 공표 종합평가와 설문·캠퍼스 지원 경쟁률·확인 입결을 함께 표시합니다. 서로 다른 지표를 자체 점수로 합산하지 않습니다. 합격률은 미공시입니다.' : brand ? '선택한 평판 기준·연도별 결과입니다. 온라인 활동·설문·졸업생 영향력은 별개이며 전공·입결·보편적 명문 서열이 아닙니다.' : `${currentDiscipline().name} · ${state.specialty}.`} 공표 평가와 학과·학위 확인은 별개입니다. 서로 다른 기관·연도·분야는 합산하지 않습니다. 학교 소재지는 학과 캠퍼스가 아닙니다.</p><div class="compare-grid" style="--columns:${selected.length}">${selected.map(u => {
    const entries = programs.filter(p => p.universityId === u.id);
    const published = rankings.filter(e => e.universityId === u.id);
    const total = nationalRows.find(r => r.universityId === u.id)?.competitionTotal;
    const summary = cutoff ? `<p class="national-compare-total">대학 전체 지원 경쟁률: ${total?.ratio !== null && total?.ratio !== undefined ? `${total.ratio.toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}:1 · ${total.year}년` : '미수집/비교 불가'}<br>합격률: 미공시</p>` : '';
    return `<div class="compare-card">${crest(u, true)}<h3>${u.name} ${institutionWarning(u, escape)}</h3><p>학교 소재지 참고: ${u.region}</p>${summary}${published.map(e => `<h4>${e.publisher} ${e.period || e.year} · ${escape(e.subject)}</h4>${rankFacts(e)}`).join('') || `<p class="program-note">${competition ? '선택한 유형·연도의 경쟁률 공시 미수집. 합격률도 미확인입니다.' : cutoff ? '선택한 입결·지원 경쟁률 자료 미수집. 낮은 입학 난도를 뜻하지 않습니다.' : brand ? '선택한 평판 기준·연도에 수집 기록이 없습니다. 낮은 평판을 뜻하지 않습니다.' : '현재 전공·주제·평가기관·연도의 공표 순위 미확인.'}</p>`}${globalView ? '<p class="program-note">학교 페이지와 전공 탐색에서 실제 학과·학위·모집 정보를 별도로 확인하세요.</p>' : `<h4>공식 학과·학위 · 선택 학위조건</h4>${entries.length ? programList(entries) : '<p class="program-note">공식 자료 미확인. 학과 미개설을 의미하지 않습니다.</p>'}`}<button class="primary-button" data-university="${u.id}">대학 자세히 보기 ${icon('arrow')}</button></div>`;
  }).join('')}</div>`, true);
}

document.addEventListener('click', event => {
  const filters = document.querySelector('#ranking-filter-menu');
  if (filters?.open && !filters.contains(event.target)) filters.open = false;
  const anchor = event.target.closest('a');
  if (anchor?.hasAttribute('data-skip-content')) {
    event.preventDefault();
    const content = document.querySelector('#school-detail-pane') || document.querySelector('#main-content');
    content?.focus();
    return;
  }
  if (anchor && !event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && !anchor.target && !anchor.hasAttribute('download')) {
    const url = new URL(anchor.href);
    const route = readRoute(url);
    if (url.origin === location.origin && (url.hash.startsWith('#/') || (!url.hash && route.type !== 'not-found'))) {
      event.preventDefault(); navigate(route.path); return;
    }
  }
  if (handleSchoolClick(event)) return;
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.scoreSource) {
    const section = document.getElementById(`score-source-${button.dataset.scoreSource}`);
    document.querySelector('#ranking-sources').open = true;
    document.querySelector('#score-sources').open = true;
    section.querySelector('.fallback-score-detail').open = true;
    section.querySelector('summary').focus();
    section.scrollIntoView({ block: 'start' });
    return;
  }
  if (button.dataset.nationalGroup) {
    state.nationalGroup = button.dataset.nationalGroup;
    renderResults();
    document.querySelector(`#national-group-${state.nationalGroup}`).focus();
    return;
  }
  if (button.dataset.nationalSort) {
    const key = button.dataset.nationalSort;
    state.sortDirection = state.nationalSort === key ? state.sortDirection === 'asc' ? 'desc' : 'asc' : ['competition', 'fallback'].includes(key) ? 'desc' : 'asc';
    state.nationalSort = key;
    renderResults({ updateProfile: false });
    document.querySelector('#nationalOrder').value = `${state.nationalSort}-${state.sortDirection}`;
    document.querySelector(`[data-national-sort="${key}"]`).focus();
    return;
  }
  if (button.dataset.view) {
    leaveUniversityPage(); state.dataView = button.dataset.view;
    if (['brand', 'cutoff', 'competition'].includes(state.dataView)) state.tab = 'rankings';
    if (['cutoff', 'department'].includes(state.dataView)) { state.nationalSort = state.dataView === 'department' ? 'subject' : 'preference'; state.sortDirection = 'asc'; }
    render(); return;
  }
  if (button.dataset.field) {
    leaveUniversityPage();
    state.dataView = 'department'; state.nationalSort = 'subject'; state.sortDirection = 'asc';
    state.field = button.dataset.field; state.discipline = button.dataset.discipline || currentField().disciplines[0].id; state.specialty = button.dataset.specialty || '전체 세부전공'; state.tab = 'rankings';
    if (button.closest('#directory-results')) { state.query = ''; state.region = 'all'; state.type = 'all'; state.criterion = 'all'; }
    document.querySelector('#modal').close(); render(); return;
  }
  if (button.dataset.discipline) { state.dataView = 'department'; state.nationalSort = 'subject'; state.sortDirection = 'asc'; state.discipline = button.dataset.discipline; state.specialty = '전체 세부전공'; render(); return; }
  if (button.dataset.tab) { leaveUniversityPage(); state.tab = button.dataset.tab; if (state.tab === 'rankings') { state.dataView = 'department'; state.nationalSort = 'subject'; state.sortDirection = 'asc'; } render(); return; }
  if (button.dataset.save) {
    const id = button.dataset.save;
    state.saved = state.saved.includes(id) ? state.saved.filter(s => s !== id) : [...state.saved, id];
    let persisted = true;
    try { localStorage.setItem('university-saved', JSON.stringify(state.saved)); }
    catch { persisted = false; }
    renderResults();
    document.querySelector('.side-link[data-tab="saved"] .count').textContent = state.saved.length;
    notify(persisted ? (state.saved.includes(id) ? '관심 대학에 저장했어요.' : '관심 대학에서 해제했어요.') : '저장소를 사용할 수 없어 이번 방문 동안만 유지됩니다.');
    return;
  }
  if (button.dataset.compare) {
    const id = button.dataset.compare;
    if (state.compare.includes(id)) state.compare = state.compare.filter(s => s !== id);
    else if (state.compare.length < 3) state.compare.push(id);
    else { notify('한 번에 최대 3개 대학까지 비교할 수 있어요.'); return; }
    renderResults(); renderTray(); document.querySelector('.side-link[data-action="compare"] .count').textContent = state.compare.length; return;
  }
  if (button.dataset.meme) {
    const u = getUniversityById(button.dataset.meme);
    document.querySelector('#modal').close();
    modal(u.name, 'BRAND, THROUGH CULTURE', `<div class="meme-detail">${crest(u, true)}<h3>“${u.meme}”</h3><p>${u.memeNote}</p><span class="sample-badge">자체 제작 · 숫자 평판·순위 없음</span></div><div class="source-box">${icon('info')} 재미를 위한 문화적 표현입니다. 실제 여론조사·공식 평가가 아니며, 진학 판단의 근거로 사용하지 마세요.</div>`); return;
  }
  if (button.dataset.university) {
    document.querySelector('#modal').close();
    navigate(universityPath(button.dataset.university)); return;
  }
  switch (button.dataset.action) {
    case 'subject-source': {
      document.querySelector('#ranking-sources').open = true;
      const source = document.querySelector('#subject-ranking-source');
      source.open = true;
      source.querySelector('summary').focus();
      source.scrollIntoView({ block: 'start' });
      break;
    }
    case 'methodology': methodology(); break;
    case 'accuracy': accuracy(); break;
    case 'community': community(); break;
    case 'compare': compare(); break;
    case 'close': document.querySelector('#modal').close(); break;
    case 'clear-compare': state.compare = []; renderResults(); renderTray(); document.querySelector('.side-link[data-action="compare"] .count').textContent = '0'; break;
    case 'reset': state.nationalGroup = 'general'; state.region = 'all'; state.type = 'all'; state.query = ''; state.specialty = '전체 세부전공'; state.tab = 'rankings'; state.edition = 'all'; state.criterion = 'all'; state.brandComparison = 'all'; state.cutoffComparison = 'all'; state.competitionComparison = 'all'; state.nationalSort = state.dataView === 'department' ? 'subject' : 'preference'; state.sortDirection = 'asc'; state.level = 'undergraduate'; render(); break;
    case 'menu': {
      const open = document.querySelector('.sidebar').classList.toggle('mobile-open');
      document.querySelector('.mobile-menu').setAttribute('aria-expanded', String(open));
      if (open) centerCurrentRankingSchool();
      document.querySelector(open ? '.sidebar-close' : '.mobile-menu').focus();
      break;
    }
    case 'fields': majorDirectory(); break;
    case 'clear-major-search': document.querySelector('#major-search').value = ''; renderDirectoryResults(); document.querySelector('#major-search').focus(); break;
    case 'guide': modal('나에게 맞는 대학을 찾는 3단계', 'YOUR NEXT CHAPTER', `<div class="guide-step"><b>01</b><div><h3>학교 이름보다, 배우고 싶은 것부터</h3><p>관심 분야를 고른 뒤 전공과 세부전공으로 좁혀보세요. 근거 없는 주제는 순위 미확인으로 표시합니다.</p></div></div><div class="guide-step"><b>02</b><div><h3>같은 평가기관·연도·분야에서 비교하기</h3><p>공표 순위의 출처·구간·평가범위를 확인하세요. 지역과 학교 유형은 참고용 필터입니다. 관심 대학을 저장하고 최대 3개를 비교할 수 있어요.</p></div></div><div class="guide-step"><b>03</b><div><h3>학과·학위·모집요강 마지막 확인</h3><p>연구 중심 분야 평가는 입결이나 특정 학위과정의 우수성 보장이 아닙니다. 교육과정, 등록금, 장학금, 진로, 모집 요강은 <a href="https://www.adiga.kr/" target="_blank" rel="noopener noreferrer">어디가</a>와 대학 공식 홈페이지에서 확인하세요.</p></div></div>`); break;
  }
});
document.addEventListener('change', event => {
  handleSchoolInput(event);
  if (event.target.id === 'nationalOrder') {
    [state.nationalSort, state.sortDirection] = event.target.value.split('-');
    renderResults({ updateProfile: false });
    return;
  }
  if (event.target.id === 'level') {
    state.level = event.target.value; render();
    return;
  }
  if (['specialty', 'region', 'type', 'edition', 'criterion', 'brandComparison', 'cutoffComparison', 'competitionComparison', 'level'].includes(event.target.id)) {
    state[event.target.id] = event.target.value; renderResults({ updateProfile: false });
  }
});
document.addEventListener('input', event => {
  handleSchoolInput(event);
  if (event.target.id === 'search') { state.query = event.target.value; renderResults({ updateProfile: false }); }
  if (event.target.id === 'major-search') renderDirectoryResults();
});
document.addEventListener('keydown', event => {
  if (handleSchoolKeydown(event)) return;
  const majorTab = event.target.closest('[data-discipline][role="tab"]');
  if (majorTab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
    event.preventDefault();
    const tabs = [...majorTab.parentElement.querySelectorAll('[data-discipline]')];
    const index = tabs.indexOf(majorTab);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
      : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    const id = tabs[next].dataset.discipline;
    tabs[next].click();
    document.querySelector(`[data-discipline="${id}"]`).focus();
    return;
  }
  const groupTab = event.target.closest('[data-national-group]');
  if (groupTab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
    event.preventDefault();
    const tabs = [...groupTab.parentElement.querySelectorAll('[data-national-group]')];
    const index = tabs.indexOf(groupTab);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
      : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    tabs[next].click();
    return;
  }
  if (event.key === 'Escape' && document.querySelector('#modal')?.open) document.querySelector('#modal').close();
  else if (event.key === 'Escape' && document.querySelector('#ranking-filter-menu')?.open) {
    const filters = document.querySelector('#ranking-filter-menu');
    filters.open = false;
    filters.querySelector('summary').focus();
  }
  else if (event.key === 'Escape' && document.querySelector('.sidebar')?.classList.contains('mobile-open')) {
    document.querySelector('.sidebar').classList.remove('mobile-open');
    document.querySelector('.mobile-menu').setAttribute('aria-expanded', 'false');
    document.querySelector('.mobile-menu').focus();
  }
});
document.addEventListener('click', event => {
  if (event.target.id === 'modal') {
    const rect = event.target.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) event.target.close();
  }
});
function handleNavigation() {
  if (location.hash.startsWith('#/')) history.replaceState(null, '', readRoute().path);
  applyRoute(); render(); window.scrollTo(0, 0);
}
const scrollToTopButton = document.getElementById('explorer-scroll-top');
function updateScrollToTopVisibility() {
  if (scrollToTopButton) scrollToTopButton.hidden = window.scrollY <= 300;
}
scrollToTopButton?.addEventListener('click', () => {
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });
});
window.addEventListener('scroll', updateScrollToTopVisibility, { passive: true });
updateScrollToTopVisibility();
window.addEventListener('hashchange', () => { if (location.hash.startsWith('#/')) handleNavigation(); });
window.addEventListener('popstate', handleNavigation);
window.addEventListener('app:navigate', handleNavigation);
const failedLogos = new Set();
document.addEventListener('error', event => {
  if (!event.target.matches?.('img[data-official-logo]')) return;
  const image = event.target;
  const source = image.getAttribute('src');
  const container = image.closest('.crest');
  container.title = '공식 심볼 로드 실패';
  container.classList.add('identity-unavailable');
  container.classList.remove('official-identity');
  container.innerHTML = icon('graduation');
  if (!failedLogos.has(source)) { failedLogos.add(source); console.error('Official identity asset failed:', source); notify('일부 공식 로고를 불러오지 못했습니다. 출처에서 학교 상징을 확인하세요.'); }
}, true);
handleNavigation();
Promise.resolve(document.fonts?.ready).then(() => {
  document.getElementById('app-loader')?.classList.add('is-hidden');
});
