import { universities, getUniversityById, getDirectoryInstitutions, getAvailableDepartmentFields, getDepartmentRankingRows, getDepartmentPrimaryAssessment, getNationalUniversityRows, directorySources, directoryStats, nationalRankingSources, brandRankingSources } from './data.js';
import { readRoute, rankingPath, universityPath } from './navigation.js';
import { getUniversityIntroduction, renderUniversityIntroduction, renderIntroductionSources } from './university-introductions.js';

export const siteName = '대학의 정석';
export const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const undergraduate = new Set(getAvailableDepartmentFields({ level: 'undergraduate' }).flatMap(f => f.disciplines.map(d => d.id)));
export const rankingTopics = getAvailableDepartmentFields({ level: 'all' }).flatMap(f =>
  f.disciplines.map(d => ({ ...d, field: f.id, label: d.isCollege ? `${f.name} 종합` : d.name, level: undergraduate.has(d.id) ? 'undergraduate' : 'graduate' })));
const topics = new Map(rankingTopics.map(d => [d.id, d]));
export const getRankingTopic = id => topics.get(id);
export const sitePaths = ['/', rankingPath(), '/universities/', ...rankingTopics.map(d => rankingPath(d.id)), ...universities.map(u => universityPath(u.id))];
const urlFor = (path, siteUrl) => siteUrl ? new URL(path, siteUrl).href : path;

export function pageMetadata(route, siteUrl = '') {
  const topic = route.type === 'department' ? topics.get(route.id) : route.type === 'home' ? topics.get('cs') : null;
  const university = route.type === 'university' ? getUniversityById(route.id) : null;
  const found = route.type !== 'not-found' && (route.type !== 'university' || !!university) && (route.type !== 'department' || !!topic);
  let heading = '페이지를 찾을 수 없습니다';
  let description = '주소를 확인하거나 대학 및 전공 탐색으로 돌아가세요.';
  if (topic) {
    heading = `${topic.label} ${topic.isCollege ? '대학 비교' : '전공별 대학 순위'}`;
    description = `${topic.label} 개설 대학과 전공별 공표 평가를 비교하세요. ${topic.level === 'graduate' ? '대학원' : '학부'} 학과·학위·지역과 공식 출처를 확인할 수 있습니다. 연구성과, 대학 선호도와 지원 경쟁률은 구분합니다.`;
    if (topic.isCollege) description += ' 계열 탐색 분류는 실제 단과대학·모집단위 인증이 아닙니다.';
    if (route.type === 'home') {
      heading = '전공별 대학 순위·학과 찾기';
      description = '한국 대학의 전공별 공표 평가와 공식 학과·학위 자료를 검색하고 비교하세요. 컴퓨터공학부터 교육·의료·예술까지 개설 근거와 출처를 확인할 수 있습니다.';
    }
  } else if (university) {
    heading = university.name;
    description = `${university.name}의 학과·학위, 캠퍼스, 공시 등록금·장학금, 입학정보와 출처별 평가를 확인하세요. ${university.lifecycle.state === 'closed' || university.lifecycle.state === 'merged' ? '폐교·통합 이력이 있는 과거 공시 기관입니다.' : '공시 등재와 현행 모집·인증은 별개입니다.'}`;
  } else if (route.type === 'directory') {
    heading = '전체 대학';
    description = '한국 대학·전문대학·대학원 공시 기관을 학교명, 지역, 설립 유형으로 찾고 공식 학과·학위와 캠퍼스 정보를 확인하세요.';
  } else if (route.type === 'national') {
    heading = '한국 대학 순위';
    description = '일반·종합대학, 특성화 대학, 전문·원격 등 비교군별로 고교생 선호도, 종합평가와 지원 경쟁률을 구분해 확인하세요. 미수집 순위는 추정하지 않습니다.';
  }
  const title = university || route.type === 'directory' ? `${heading} — ${siteName}` : `${siteName} — ${heading}`;
  const canonical = urlFor(route.path, siteUrl);
  const breadcrumbs = [{ '@type': 'ListItem', position: 1, name: siteName, item: urlFor('/', siteUrl) }];
  if (route.path !== '/') breadcrumbs.push({ '@type': 'ListItem', position: 2, name: heading, item: canonical });
  const entity = university ? {
    '@type': 'CollegeOrUniversity', name: university.name, alternateName: university.en || undefined,
    description: getUniversityIntroduction(university).sentences.join(' '),
    url: canonical, sameAs: university.profileSource || undefined,
    logo: university.logo?.symbolPath ? urlFor(university.logo.symbolPath, siteUrl) : undefined,
  } : undefined;
  const structuredData = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebSite', '@id': urlFor('/#website', siteUrl), name: siteName, url: urlFor('/', siteUrl), inLanguage: 'ko-KR' },
      { '@type': university ? 'WebPage' : 'CollectionPage', name: title, description, url: canonical, inLanguage: 'ko-KR', mainEntity: entity },
      { '@type': 'BreadcrumbList', itemListElement: breadcrumbs },
    ],
  };
  return { ...route, found, title, heading, description, canonical, structuredData, university, topic };
}

export function renderPageHead(page) {
  const e = escapeHtml;
  return `<title>${e(page.title)}</title>
    <meta name="description" content="${e(page.description)}" />
    <meta name="robots" content="${page.found ? 'index,follow,max-image-preview:large' : 'noindex,follow'}" />
    <link rel="canonical" href="${e(page.canonical)}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="ko_KR" />
    <meta property="og:site_name" content="${siteName}" />
    <meta property="og:title" content="${e(page.title)}" />
    <meta property="og:description" content="${e(page.description)}" />
    <meta property="og:url" content="${e(page.canonical)}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${e(page.title)}" />
    <meta name="twitter:description" content="${e(page.description)}" />
    <script type="application/ld+json" id="structured-data">${JSON.stringify(page.structuredData).replace(/</g, '\\u003c')}</script>`;
}

export function updatePageMetadata(page, document = globalThis.document) {
  document.title = page.title;
  const setMeta = (attribute, name, content) => {
    let node = document.head.querySelector(`meta[${attribute}="${name}"]`);
    if (!node) { node = document.createElement('meta'); node.setAttribute(attribute, name); document.head.append(node); }
    node.content = content;
  };
  setMeta('name', 'description', page.description);
  setMeta('name', 'robots', page.found ? 'index,follow,max-image-preview:large' : 'noindex,follow');
  for (const [name, content] of Object.entries({ title: page.title, description: page.description, url: page.canonical, type: 'website', locale: 'ko_KR', site_name: siteName })) setMeta('property', `og:${name}`, content);
  for (const [name, content] of Object.entries({ card: 'summary', title: page.title, description: page.description })) setMeta('name', `twitter:${name}`, content);
  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
  canonical.href = page.canonical;
  let data = document.querySelector('#structured-data');
  if (!data) { data = document.createElement('script'); data.type = 'application/ld+json'; data.id = 'structured-data'; document.head.append(data); }
  data.textContent = JSON.stringify(page.structuredData);
}

function staticRanking(rows) {
  return `<ul class="seo-ranking-list">${rows.map(row => {
    const assessment = row.subjectAssessment;
    const value = assessment ? `전공 평가: ${assessment.metric === 'grade' ? assessment.grade : `${assessment.metric === 'worldRank' ? '세계' : '국내'} ${assessment[assessment.metric]}위`}`
      : row.preference ? `대학 전체 고교생 선호: ${row.preference.brandRank}위` : '전공·선호 평가 미수집';
    return `<li><a href="${universityPath(row.universityId)}">${escapeHtml(row.university.name)}</a><span>${escapeHtml(value)}</span></li>`;
  }).join('')}</ul>`;
}

export function renderStaticPage(page) {
  const e = escapeHtml;
  let content = '<p><a href="/">전공별 대학 탐색으로 돌아가기</a></p>';
  if (page.topic) {
    const filters = { discipline: page.topic.id, level: page.topic.level };
    const assessment = getDepartmentPrimaryAssessment(filters);
    const rows = getDepartmentRankingRows(filters);
    content = `<p>${rows.length}개 개설 대학 · ${page.topic.level === 'graduate' ? '대학원' : '학부'} 기준. 학과 개설과 평가 수집은 별개입니다.</p>
      ${staticRanking(rows)}
      <footer><h2>출처·산정 기준</h2><p>${assessment ? `${e(assessment.publisher)} ${assessment.year} · ${e(assessment.subject)}. 원문의 순위·등급을 유지하며 연구성과를 고교생 선호·학부 교육력으로 해석하지 않습니다.` : '전공 평가 미수집 학교는 공표 대학 선호·종합평가·편집 보완점수 순으로 정렬합니다.'}</p>
      <p>미수집은 낮은 순위가 아닙니다. 대학 전체 경쟁률은 전공별 경쟁률·합격률이 아닙니다.</p>
      <a href="${e(directorySources['official-departments'].url)}">공식 학과·학위 공시</a>
      ${assessment ? `<ul>${[...new Map(assessment.entries.flatMap(entry => entry.sources).map(source => [source.url, source])).values()].map(source => `<li><a href="${e(source.url)}">${e(source.title)}</a></li>`).join('')}</ul>` : ''}</footer>
      <h2>다른 전공 찾기</h2><ul class="seo-topic-list">${rankingTopics.map(d => `<li><a href="${rankingPath(d.id)}">${e(d.label)}</a></li>`).join('')}</ul>`;
  } else if (page.university) {
    const u = page.university;
    content = `<p>${e(u.kind)} · ${e(u.establishment)} · ${e(u.region)}</p>
      ${renderUniversityIntroduction(u, e)}
      ${u.lifecycle.state === 'closed' || u.lifecycle.state === 'merged' ? '<p>폐교·통합 이력이 있는 과거 공시 기관입니다. 현행 모집 기관으로 해석하지 마세요.</p>' : ''}
      <h2>공식 학과·학위</h2><p>${e(u.degreeNames.join(' · ') || '학위 공시 미연결')} · ${u.financialOnly ? '학과 공시 미연결' : `${u.programCount}개 학과 공시 건수`}</p>
      <h2>캠퍼스</h2><ul>${u.campuses.map(c => `<li>${e(c.branch)} · ${e(c.region)} · ${e(c.address || '주소 미공시')}</li>`).join('')}</ul>
      <h2>공식 확인·출처</h2>${u.profileSource ? `<p><a href="${e(u.profileSource)}">학교 공식 홈페이지</a></p>` : ''}
      <p><a href="${e(directorySources[u.sourceId].url)}">${e(directorySources[u.sourceId].title)}</a> · ${e(directoryStats.reviewedOn)} 확인</p>
      ${renderIntroductionSources(u, e)}
      <p>동일 학과의 학위·주야·캠퍼스 공시는 구분합니다. 공시 등재는 현행 모집·인증을 보장하지 않습니다.</p>
      <p><a href="https://www.academyinfo.go.kr/">대학알리미 등록금·장학금 공시 확인</a></p>
      ${u.parentId ? `<p><a href="${universityPath(u.parentId)}">소속 학교 보기</a></p>` : ''}
      <ul>${universities.filter(s => s.parentId === u.id).map(s => `<li><a href="${universityPath(s.id)}">${e(s.name)}</a></li>`).join('')}</ul>`;
  } else if (page.type === 'directory') {
    content = `<ul class="seo-topic-list">${getDirectoryInstitutions(universities).map(u => `<li><a href="${universityPath(u.id)}">${e(u.name)}</a> · ${e(u.region)}</li>`).join('')}</ul>`;
  } else if (page.type === 'national') {
    const rows = getNationalUniversityRows({ nationalGroup: 'all', level: 'all' });
    content = `<p>공표 순위·동순위를 유지합니다. 서로 다른 지표를 합성한 공식 순위는 아닙니다.</p>${['general', 'specialized', 'other'].map(group => {
      const cohort = rows.filter(r => r.nationalGroup.id === group);
      return `<section><h2>${e(cohort[0].nationalGroup.label)}</h2>${staticRanking(cohort)}</section>`;
    }).join('')}<footer><h2>출처·산정 기준</h2><p>공표 선호도 → 공표 종합평가 → 편집 보완점수 순으로 정렬하며 서로 다른 지표를 합성한 공식 순위가 아닙니다.</p><ul>${[brandRankingSources['joongang-perception-2026'], nationalRankingSources.results, directorySources['official-departments']].map(source => `<li><a href="${e(source.url)}">${e(source.title)}</a></li>`).join('')}</ul></footer>`;
  }
  return `<header class="seo-header"><a href="/">${siteName}</a><nav aria-label="주요 탐색"><a href="/rankings/">한국 대학 순위</a><a href="/universities/">전체 대학</a></nav></header>
    <main id="main-content" class="seo-content" tabindex="-1"><h1>${e(page.heading)}</h1><p>${e(page.description)}</p>${content}</main>`;
}

export function renderDocument(template, path, siteUrl = '') {
  const page = pageMetadata(readRoute({ pathname: path }), siteUrl);
  return { page, html: template.replace(/<!--site-meta:start-->[\s\S]*?<!--site-meta:end-->/, `<!--site-meta:start-->\n${renderPageHead(page)}\n<!--site-meta:end-->`)
    .replace('<div id="app"></div>', `<div id="app">${renderStaticPage(page)}</div>`) };
}

export function renderSitemap(siteUrl) {
  if (!siteUrl) throw new Error('SITE_URL is required to generate an absolute sitemap.');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitePaths.map(path => `<url><loc>${escapeHtml(urlFor(path, siteUrl))}</loc></url>`).join('')}</urlset>\n`;
}

export function renderRobots(siteUrl) {
  return `User-agent: *\nAllow: /\n${siteUrl ? `Sitemap: ${urlFor('/sitemap.xml', siteUrl)}\n` : ''}`;
}
