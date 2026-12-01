import { studentAidSource } from './institution-risk.js';
import { admissionsStats } from './official-admissions.js';
import { directorySources } from './institution-directory.js';

export const financeSources = {
  tuition: directorySources['official-tuition'],
  scholarships: directorySources['official-scholarships'],
};
const number = new Intl.NumberFormat('ko-KR');
export const money = value => value === null ? '미공시' : `${number.format(value)}원`;
export const programCount = value => /^\d+$/.test(value) ? `${number.format(Number(value))}명` : '미공시';

export function renderAdmissionsDetails(u, escape) {
  if (!u.admissions) return /대학원/.test(u.kind) ? '' : '<p class="domestic-guidance">2026 신입생 충원 공시 미연결 · 미모집·미개설을 뜻하지 않습니다.</p>';
  const a = u.admissions;
  return `<h3>${a.year} 신입생 충원 공시 · ${a.count}개 학과 기록</h3>
    <p class="domestic-guidance">기준연도 ${a.years.map(escape).join(' · ')} · 공시 지역 ${a.regions.map(escape).join(' · ')} · 학교종류 ${a.kinds.map(escape).join(' · ')}. 2025 교과목 공시와 별도의 자료이며 현재 인증이나 2027 모집 가능성을 보장하지 않습니다.</p>
    <details class="school-cost-table"><summary>학과별 모집·지원·입학·충원율·경쟁률 전체</summary><div id="school-current-admissions" aria-live="polite">신입생 충원 공시를 불러오는 중입니다.</div></details>
    <a href="${directorySources['official-admissions'].url}" target="_blank" rel="noopener noreferrer">교육부 원문 · 갱신 2026-09-09 · 확인 ${admissionsStats.reviewedOn}</a>`;
}

export function renderAdmissionsRows(rows, escape) {
  const value = (v, suffix) => v === null ? '미공시' : `${number.format(Number(v))}${suffix}`;
  const rate = (v, suffix) => v === null ? '미공시' : `${escape(v)}${suffix}`;
  return `<div class="school-table-scroll"><table class="admissions-table"><caption>원문 학과·본분교·주야별 기록 · 모집 0인 공시도 포함 · 경쟁률은 합격률·교육의 질·대학 순위가 아닙니다</caption>
    <thead><tr><th>학과·단과대학</th><th>기준연도·캠퍼스</th><th>입학정원</th><th>모집인원</th><th>지원자</th><th>입학자</th><th>정원내 충원율</th><th>경쟁률</th></tr></thead><tbody>${rows.map(r => `<tr><td>${escape(r.name)}<small class="source-school">${escape(r.college)} · ${escape(r.code)}</small></td><td>${escape(r.year)} · ${escape(r.branch)}<small class="source-school">${escape(r.school)} · ${escape(r.region)} · ${escape(r.schedule)} · ${escape(r.characteristic)}</small></td><td>${value(r.quota, '명')}</td><td>${value(r.recruited, '명')}</td><td>${value(r.applicants, '명')}</td><td>${value(r.enrolled, '명')}</td><td>${rate(r.fillRate, '%')}</td><td>${rate(r.competition, ':1')}</td></tr>`).join('')}</tbody></table></div>`;
}

export function getAcademicSummary(programs) {
  const degrees = new Map();
  const colleges = new Map();
  for (const p of programs) {
    degrees.set(p.degree, (degrees.get(p.degree) || 0) + 1);
    if (p.college && p.college !== '단과대구분없음') colleges.set(p.college, (colleges.get(p.college) || 0) + 1);
  }
  return {
    degrees: [...degrees], colleges: [...colleges].sort((a, b) => a[0].localeCompare(b[0], 'ko')),
    curricula: programs.filter(p => p.courses).length, careers: programs.filter(p => p.careers).length,
  };
}

export function aidLabel(aid) {
  return !aid ? '명단 범위 미확인' : aid.status === 'available' ? '학자금 지원 가능' : aid.status === 'partial' ? '학자금 일부 제한' : '학자금 전부 제한';
}

export function renderApplicantFacts(u, competition, escape) {
  const graduate = /대학원/.test(u.kind);
  const tuition = (u.finances?.tuition || []).filter(r => graduate
    ? /대학원/.test(r.kind) : ['대학', '전문대학', '원격대학'].includes(r.kind));
  const latestYear = tuition.length ? Math.max(...tuition.map(r => Number(r.year))) : null;
  const latest = tuition.filter(r => Number(r.year) === latestYear);
  const amounts = latest.map(r => r.tuition);
  const complete = amounts.length && amounts.every(v => Number.isFinite(v) && v >= 0);
  const minimum = complete ? Math.min(...amounts) : null;
  const maximum = complete ? Math.max(...amounts) : null;
  const cost = !complete ? '미공시' : minimum === maximum ? money(minimum) : `${money(minimum)} ~ ${money(maximum)}`;
  const ratio = competition?.ratio;
  const available = Number.isFinite(ratio) && ratio >= 0;
  return `<div class="school-applicant-facts" aria-label="지원 전 확인할 정보">
    <button data-school-tab="costs"><span>공시 평균등록금</span><strong>${cost}</strong><small>${latestYear ? `${latestYear}년 · ${graduate ? '대학원' : '학부'}${latest.length > 1 ? ' · 공시별 범위' : ''}` : '학교별 등록금 확인'} · 장학금 차감 전</small></button>
    <button data-school-tab="admissions"><span>정원내 지원 경쟁률</span><strong>${available ? `${number.format(Number(ratio.toFixed(2)))}:1` : '미공시'}</strong><small>${competition ? `${escape(competition.year)}년 · 기관 전체` : '모집요강에서 전형별 확인'} · 합격률 아님</small></button>
    <button data-school-tab="costs"><span>국가장학금·학자금대출</span><strong>${u.studentAid?.inherited ? '소속 학교 학부 대상' : aidLabel(u.studentAid)}</strong><small>${studentAidSource.year}학년도 · 개인별 자격 별도 확인</small></button>
    </div>`;
}

export function renderFinancialDetails(u, escape) {
  const tuition = u.finances?.tuition || [];
  const scholarships = u.finances?.scholarships || [];
  const aid = u.studentAid;
  return `<section class="school-section" id="school-costs" tabindex="-1"><h2>등록금·장학금·학자금</h2>
    <div class="school-aid ${aid && aid.status !== 'available' ? 'aid-restricted' : ''}"><h3>${studentAidSource.year}학년도 ${aidLabel(aid)}</h3>
    <p>${aid ? `${aid.inherited ? `소속 학교 ${escape(aid.schoolName)}의 학부 신·편입생 공시이며, 이 대학원 학생의 지원 여부를 확인한 것은 아닙니다. ` : '해당 학년도 학부 신·편입생 대상입니다. '}${aid.status === 'available' ? '국가장학금 및 학자금대출 지원 가능 대학 명단에 등재되어 있습니다. 개인별 수급·대출 자격을 보장하지 않습니다.' : aid.status === 'partial' ? '경영위기대학 재정진단 결과에 따른 일부 제한: 국가장학금·취업 후 상환 대출 불가, 일반 상환 대출만 가능.' : '기관평가 미인증에 따른 전부 제한: 국가장학금·취업 후 상환 및 일반 상환 대출 불가. 미인증만으로 재정 위기나 폐교를 단정하지 않습니다.'}${aid.previouslyRestricted ? ' 2026학년도에도 전부 제한이었으며 지정연도 입학생의 제한이 이어질 수 있습니다.' : ''}<small>공시 명칭: ${aid.sourceNames.map(escape).join(' · ')}</small>` : '이 명단은 일반·산업·전문대학의 특정 지원 제도에 대한 자료입니다. 미등재를 지원 불가·재정 건전·미인증으로 해석하지 않습니다.'}</p>
    <a href="${studentAidSource.url}" target="_blank" rel="noopener noreferrer">교육부 기준·원문 (${studentAidSource.publishedOn})</a> · <a href="${studentAidSource.noticeUrl}" target="_blank" rel="noopener noreferrer">한국장학재단 · 재학생·지원 자격 확인</a></div>
    <details class="school-cost-table" open><summary>평균등록금 공시 ${tuition.length}건</summary>${tuition.length ? `<div class="school-table-scroll"><table><caption>학위 구분·본분교별 원문 평균값 · 개별 전공 등록금이나 생활비 포함 총비용이 아닙니다</caption><thead><tr><th>기준년·구분</th><th>본분교·지역</th><th>평균등록금</th><th>평균입학금</th></tr></thead><tbody>${tuition.map(r => `<tr><td>${escape(r.year)} · ${escape(r.kind)}<small class="source-school">${escape(r.school)}</small></td><td>${escape(r.branch)} · ${escape(r.region)}</td><td>${money(r.tuition)}</td><td>${money(r.entrance)}</td></tr>`).join('')}</tbody></table></div>` : '<p>이 기관 이름으로 일치하는 등록금 공시가 없습니다. 0원이나 소속 대학의 등록금으로 대신 채우지 않습니다.</p>'}<a href="${financeSources.tuition.url}" target="_blank" rel="noopener noreferrer">${financeSources.tuition.title}</a></details>
    <details class="school-cost-table"><summary>장학금 지급액 공시 ${scholarships.length}건</summary>${scholarships.length ? `<div class="school-table-scroll"><table><caption>학교·지역·유형별 지급액 · 학생 1인당 수령액이나 본인 예상 장학금이 아닙니다</caption><thead><tr><th>기준년·구분</th><th>지역·장학 유형</th><th>지급액</th></tr></thead><tbody>${scholarships.map(r => `<tr><td>${escape(r.year)} · ${escape(r.kind)}</td><td>${escape(r.region)} · ${escape(r.category)}</td><td>${money(r.amount)}</td></tr>`).join('')}</tbody></table></div>` : '<p>이 기관 이름으로 일치하는 장학금 지급액 공시가 없습니다. 장학제도가 없다는 뜻은 아닙니다.</p>'}<a href="${financeSources.scholarships.url}" target="_blank" rel="noopener noreferrer">${financeSources.scholarships.title}</a></details>
    <p class="domestic-guidance">금액 단위 원 · 학부와 대학원, 캠퍼스별 평균을 합산하지 않습니다. 개별 등록금·납부 일정·생활비·기숙사비는 학교 공식 안내에서 확인하세요. 학자금 제한·경영위기는 폐교 확정이나 확률이 아닙니다.</p></section>`;
}
