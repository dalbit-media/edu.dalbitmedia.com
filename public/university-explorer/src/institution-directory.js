import { officialInstitutions, directoryStats } from './official-directory.js';
import { fields } from './catalog.js';

export { officialInstitutions, directoryStats };
export const directorySources = {
  'official-institutions': { title: '한국대학교육협의회 전국 대학·전문대학 공시 기본정보', url: 'https://www.data.go.kr/data/15107736/standard.do' },
  'official-departments': { title: '한국대학교육협의회 전국 대학별 학과 공시정보', url: 'https://www.data.go.kr/data/15107737/standard.do' },
  'official-tuition': { title: '한국장학재단 전국대학별평균등록금정보', url: 'https://www.data.go.kr/data/15107738/standard.do' },
  'official-scholarships': { title: '한국장학재단 전국대학별장학금정보', url: 'https://www.data.go.kr/data/15107739/standard.do' },
  'official-admissions': { title: '교육부 대학알리미 신입생 충원 현황 · 대학·학과별 20260908', url: 'https://www.data.go.kr/data/15163924/fileData.do' },
};

export function matchesProgramRegion(region, requested = 'all') {
  return requested === 'all' || (requested === '수도권' ? ['서울', '경기', '인천'].includes(region)
    : requested === '비수도권' ? Boolean(region) && !['서울', '경기', '인천'].includes(region) : region === requested);
}

export function matchesProgramDegree(degree, level = 'all') {
  return level === 'all' || (level === 'undergraduate' ? ['학사', '전문학사', '예술사'].includes(degree)
    : level === 'graduate' ? /석사|박사|전문사/.test(degree) : false);
}

export function getDirectoryInstitutions(universities, { discipline, region = 'all', type = 'all', query = '', level = 'all', scope = 'roots', risk = 'all', savedOnly = false, saved = [], related = false } = {}) {
  const field = fields.find(f => f.disciplines.some(d => d.id === discipline));
  const college = discipline === `${field?.id}-overall`;
  const term = query.trim().toLowerCase();
  return universities.filter(u => {
    const historical = ['closed', 'merged'].includes(u.lifecycle.state);
    if (scope !== 'all' && scope !== 'historical' && historical) return false;
    if (scope === 'historical' && !historical) return false;
    if (scope === 'roots' && u.parentId) return false;
    if (scope === 'undergraduate' && u.kind.includes('대학원')) return false;
    if (scope === 'graduate' && !u.kind.includes('대학원')) return false;
    if (scope === 'junior' && !/전문대학|기능대학|전문\)/.test(u.kind)) return false;
    if (risk === 'financial' && !u.studentAid?.financialDistress) return false;
    if (risk === 'restricted' && !['full', 'partial'].includes(u.studentAid?.status)) return false;
    const programMatch = !discipline || (u.programScopes || []).some(p => matchesProgramRegion(p.region, region)
      && matchesProgramDegree(p.degree, level) && (college || related ? p.fieldCounts[field?.id] : p.majorCounts[discipline]));
    const matchesDegree = discipline || level === 'all' || u.degreeNames.some(d => matchesProgramDegree(d, level));
    const matchesRegion = discipline || region === 'all' || (region === '수도권' ? u.regions.some(r => ['서울', '경기', '인천'].includes(r))
      : region === '비수도권' ? u.regions.some(r => !['서울', '경기', '인천'].includes(r)) : u.regions.includes(region));
    return programMatch && matchesDegree && matchesRegion && (type === 'all' || u.type === type || u.establishment === type)
      && (!term || `${u.name} ${u.en} ${u.short || ''} ${u.kind}`.toLowerCase().includes(term))
      && (!savedOnly || saved.includes(u.id));
  }).sort((a, b) => a.name.localeCompare(b.name, 'ko'));
}
