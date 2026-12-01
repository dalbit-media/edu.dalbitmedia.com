import { fields, majors, catalogStats, searchCatalog } from './catalog.js';
import { originalUniversities, extraUniversities } from './university-profiles.js';
import { specialistUniversities, verifiedPrograms, programSources } from './verified-programs.js';
import { publishedRankings, rankingSources } from './published-rankings.js';
import { domesticRankingGroups, domesticSources } from './domestic-rankings.js';
import { officialInstitutions, getDirectoryInstitutions, matchesProgramRegion, matchesProgramDegree } from './institution-directory.js';
import { officialLogos } from './official-logos.js';
import { getInstitutionStatus } from './institution-status.js';
import { institutionFinances, financeOnlyInstitutions } from './official-finances.js';
import { getStudentAid } from './institution-risk.js';
import { institutionAdmissions } from './official-admissions.js';
import { brandRankingGroups, brandNameAliases, brandRankingSources } from './brand-rankings.js';
import { admissionCutoffGroups, cutoffSources } from './admission-cutoffs.js';
import { competitionRecords, competitionStats } from './official-competition.js';
import { buildCompetitionGroups, competitionSource, aggregateInstitutionCompetition, compareCompetitionRatios } from './admission-competition.js';
import { nationalRankingRecords, separateAssessmentIds, getNationalUniversityGroup, nationalUniversityGroups } from './national-rankings.js';
import { scoreUniversityFallback, compareFallbackScores } from './university-fallback.js';
export { fallbackScoringMethod } from './university-fallback.js';
export { nationalRankingSources, nationalRankingMethod, nationalUniversityGroups } from './national-rankings.js';
export { competitionStats } from './official-competition.js';
export { competitionSource } from './admission-competition.js';
export { cutoffSources } from './admission-cutoffs.js';
export { brandRankingEdition, brandRankingSources, prestigeContext } from './brand-rankings.js';
export { admissionsStats, institutionAdmissions } from './official-admissions.js';
export { fields, majors, catalogStats, searchCatalog };
export { verifiedPrograms, programSources, reviewedOn } from './verified-programs.js';
export { publishedRankings, rankingSources, publicReferences } from './published-rankings.js';
export { domesticRankingGroups, domesticSources } from './domestic-rankings.js';
export { directoryStats, directorySources, getDirectoryInstitutions } from './institution-directory.js';
export { originalUniversities } from './university-profiles.js';

export const regions = ['서울', '경기', '인천', '부산', '대구', '광주', '대전', '울산', '세종', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'];

const legacyProfiles = [...originalUniversities, ...extraUniversities, ...specialistUniversities];
const disclosureInstitutions = [...officialInstitutions, ...financeOnlyInstitutions];
export function resolveInstitutionLogo(institution, institutions, logos) {
  if (logos[institution.id]?.symbolPath) return logos[institution.id];
  const parent = institutions.find(u => u.id === institution.parentId);
  if (parent && logos[parent.id]?.symbolPath) return { ...logos[parent.id], identityOwnerId: parent.id, identityOwnerName: parent.name };
  const normalized = name => name.replace(/\s|\([^)]*\)/g, '').replace(/^국립/, '');
  const name = normalized(institution.name);
  const owners = institutions.filter(u => u.id !== institution.id && !u.parentId && !/대학원/.test(u.kind)
    && logos[u.id]?.symbolPath && getInstitutionStatus(u.name, u.kind).state === 'not-certified'
    && (/대학원/.test(institution.kind)
      ? name.startsWith(normalized(u.name)) && /대학원/.test(name.slice(normalized(u.name).length))
      : name === normalized(u.name) && institution.profileSource && institution.profileSource === u.profileSource));
  if (!owners.length) return logos[institution.id];
  const length = Math.max(...owners.map(u => normalized(u.name).length));
  const matches = owners.filter(u => normalized(u.name).length === length);
  if (new Set(matches.map(u => logos[u.id].sourceUrl)).size !== 1) return logos[institution.id];
  const owner = matches[0];
  return { ...logos[owner.id], identityOwnerId: owner.id, identityOwnerName: owner.name };
}
export const universities = [...officialInstitutions, ...financeOnlyInstitutions].map(institution => {
  const old = legacyProfiles.find(u => u.id === institution.id);
  const lifecycle = getInstitutionStatus(institution.name, institution.kind);
  return {
    ...institution, establishment: institution.type, lifecycle,
    finances: institutionFinances[institution.id],
    admissions: institutionAdmissions[institution.id],
    studentAid: getStudentAid(institution, institution.parentId ? officialInstitutions.find(u => u.id === institution.parentId) : undefined),
    type: old && ['특수', '특별법 대학'].includes(old.type) ? old.type : institution.type.includes('국립') ? '국립' : institution.type,
    profileSource: officialLogos[institution.id]?.homepageUrl || institution.profileSource,
    short: old?.short || '', color: old?.color || '#64736a',
    meme: old?.meme, memeNote: old?.memeNote,
    logo: lifecycle.state === 'not-certified' ? resolveInstitutionLogo(institution, disclosureInstitutions, officialLogos) : undefined,
  };
});

const universitiesById = new Map(universities.map(u => [u.id, u]));
export const getUniversityById = id => universitiesById.get(id);
const disciplinesById = new Map(fields.flatMap(field => field.disciplines.map(major => [major.id, { field, major }])));

function groupByUniversity(entries) {
  const groups = new Map();
  for (const entry of entries) {
    if (!groups.has(entry.universityId)) groups.set(entry.universityId, []);
    groups.get(entry.universityId).push(entry);
  }
  return groups;
}

export const verificationStats = {
  programs: verifiedPrograms.length,
  universities: new Set(verifiedPrograms.map(p => p.universityId)).size,
  majors: new Set(verifiedPrograms.flatMap(p => p.majorIds)).size,
  sources: Object.keys(programSources).length,
};

const brandGroups = brandRankingGroups.map(({ entries, ...group }) => ({
  ...group, cohortSize: entries.length,
  entries: entries.map(e => {
    const name = brandNameAliases[e.publishedName] || e.publishedName;
    const matches = e.universityId ? universities.filter(u => u.id === e.universityId)
      : universities.filter(u => !u.parentId && !/대학원/.test(u.kind)
        && u.name.replace(/^국립/, '') === name);
    if (matches.length !== 1) throw new Error(`Unresolved brand institution: ${group.id} / ${e.publishedName || e.universityId}`);
    const university = matches[0];
    return {
      ...group, ...e, university, universityId: university.id,
      publishedName: e.publishedName || university.name,
      cohortSize: entries.length, comparisonId: group.id,
      sources: group.sourceIds.map(id => brandRankingSources[id]),
    };
  }),
}));

const brandEvidenceByUniversity = groupByUniversity(brandGroups.flatMap(g => g.entries));

export function getBrandRankingGroups(filters = {}) {
  const { brandComparison = 'all', savedOnly = false, saved = [] } = filters;
  return brandGroups.filter(g => brandComparison === 'all' || g.id === brandComparison)
    .map(g => ({ ...g, entries: g.entries.filter(e => matchesInstitution(e.university, filters)
      && (!savedOnly || saved.includes(e.universityId))) }))
    .filter(g => g.entries.length);
}

export function getBrandRankingEvidence(filters = {}) {
  return getBrandRankingGroups(filters).flatMap(g => g.entries);
}

export function getAdmissionCutoffGroups(filters = {}) {
  const { cutoffComparison = 'all', savedOnly = false, saved = [] } = filters;
  return admissionCutoffGroups.filter(g => cutoffComparison === 'all' || g.id === cutoffComparison)
    .map(({ entries, ...g }) => ({
      ...g, cohortSize: entries.length,
      entries: entries.map(e => {
        const university = getUniversityById(e.universityId);
        if (!university) throw new Error(`Unresolved cutoff institution: ${g.id} / ${e.universityId}`);
        return { ...g, ...e, origin: 'cutoff', university, sources: g.sourceIds.map(id => cutoffSources[id]) };
      }).filter(e => matchesInstitution(e.university, filters)
        && (!savedOnly || saved.includes(e.universityId))),
    })).filter(g => g.entries.length);
}

export function getAdmissionCutoffEvidence(filters = {}) {
  return getAdmissionCutoffGroups(filters).flatMap(g => g.entries);
}

const competitionGroups = buildCompetitionGroups(competitionRecords.map(r => {
  const university = getUniversityById(r.universityId);
  if (!university) throw new Error(`Unresolved competition institution: ${r.id}`);
  return {
    ...r, university: { ...university, region: r.region }, origin: 'competition',
    publisher: competitionSource.publisher, subject: '정원내 지원 경쟁률',
    sources: [competitionSource], reviewedOn: competitionStats.reviewedOn,
    unavailableReason: ['closed', 'merged'].includes(university.lifecycle.state) ? '폐교·통합 이전 기관 · 현재 모집 순위 제외' : '',
  };
}));

const competitionEvidenceByUniversity = groupByUniversity(competitionGroups.flatMap(g => g.entries));

export function getAdmissionCompetitionGroups(filters = {}) {
  const { competitionComparison = 'all', savedOnly = false, saved = [] } = filters;
  return competitionGroups.filter(g => competitionComparison === 'all' || g.id === competitionComparison)
    .map(g => ({
      ...g, entries: g.entries.filter(e => matchesInstitution({
        ...e.university, short: `${e.university.short} ${e.school} ${e.branch}`,
      }, filters) && (!savedOnly || saved.includes(e.universityId))),
    })).filter(g => g.entries.length);
}

export function getAdmissionCompetitionEvidence(filters = {}) {
  return getAdmissionCompetitionGroups(filters).flatMap(g => g.entries);
}

export function getAdmissionDifficultyRows(filters = {}) {
  const competition = getAdmissionCompetitionEvidence({ ...filters, competitionComparison: 'all' });
  const cutoffs = getAdmissionCutoffEvidence({ cutoffComparison: filters.cutoffComparison || 'all' });
  return getNationalInstitutions(filters)
    .map(university => ({
      university, universityId: university.id,
      competition: competition.filter(e => e.universityId === university.id),
      cutoffs: cutoffs.filter(e => e.universityId === university.id),
    }));
}

const institutionalCompetition = aggregateInstitutionCompetition(competitionRecords);
const competitionTotalsByUniversity = groupByUniversity(institutionalCompetition);
for (const totals of competitionTotalsByUniversity.values()) totals.sort((a, b) => b.year - a.year);

function getNationalInstitutions(filters = {}) {
  return getDirectoryInstitutions(universities, { ...filters, scope: 'roots', discipline: undefined })
    .filter(u => !/대학원/.test(u.kind));
}

export function getNationalUniversityRows(filters = {}) {
  const { nationalGroup = 'all', nationalSort = 'preference', sortDirection = ['competition', 'fallback'].includes(nationalSort) ? 'desc' : 'asc' } = filters;
  if (nationalGroup !== 'all' && !nationalUniversityGroups.some(g => g.id === nationalGroup)) {
    throw new Error(`Invalid national university group: ${nationalGroup}`);
  }
  if (!['overall', 'preference', 'brand', 'competition', 'fallback', 'name'].includes(nationalSort) || !['asc', 'desc'].includes(sortDirection)) {
    throw new Error(`Invalid national ranking sort: ${nationalSort} / ${sortDirection}`);
  }
  const overallEvidence = new Map(getNationalRankingEvidence().map(e => [e.universityId, e]));
  const cutoffs = groupByUniversity(getAdmissionCutoffEvidence({ cutoffComparison: filters.cutoffComparison || 'all' }));
  const rows = getNationalInstitutions(filters).map(university => {
    const universityId = university.id;
    const brand = [...(brandEvidenceByUniversity.get(universityId) || [])];
    const online = brand.find(e => e.kind === 'online');
    const overall = overallEvidence.get(universityId) || null;
    const preference = brand.find(e => e.comparisonId === 'student-2026') || null;
    const competitionTotal = competitionTotalsByUniversity.get(universityId)?.[0] || null;
    return { university, universityId, cutoffs: cutoffs.get(universityId) || [],
      competition: [...(competitionEvidenceByUniversity.get(universityId) || [])],
      brand, online, overall, preference, nationalGroup: getNationalUniversityGroup(university),
      overallMissingReason: separateAssessmentIds.includes(universityId)
        ? '이공계 특성화 · 종합대와 직접 비교 불가' : '공표 종합순위 미수집',
      competitionTotal, acceptanceRate: null,
      fallback: preference || overall ? null : scoreUniversityFallback(university, competitionTotal) };
  });
  const cohort = e => e?.comparisonId === 'brand-university-2026-11' ? 0
    : e?.comparisonId === 'brand-junior-2026-11' ? 1 : e?.comparisonId === 'brand-cyber-2026-11' ? 2 : 3;
  return rows.filter(r => nationalGroup === 'all' || r.nationalGroup.id === nationalGroup).sort((a, b) => {
    const alphabetical = a.university.name.localeCompare(b.university.name, 'ko');
    if (nationalSort === 'name') return sortDirection === 'asc' ? alphabetical : -alphabetical;
    if (nationalSort === 'overall' || nationalSort === 'preference') {
      const first = nationalSort === 'overall' ? a.overall?.overallRank : a.preference?.brandRank;
      const second = nationalSort === 'overall' ? b.overall?.overallRank : b.preference?.brandRank;
      if (first === undefined || second === undefined) {
        if (first !== second) return first === undefined ? 1 : -1;
        const alternateA = nationalSort === 'overall' ? a.preference?.brandRank : a.overall?.overallRank;
        const alternateB = nationalSort === 'overall' ? b.preference?.brandRank : b.overall?.overallRank;
        if (alternateA !== undefined || alternateB !== undefined) {
          if (alternateA === undefined || alternateB === undefined) return alternateA === undefined ? 1 : -1;
          return alternateA - alternateB || alphabetical;
        }
        return compareFallbackScores(a.fallback, b.fallback) || alphabetical;
      }
      const order = first - second;
      return (sortDirection === 'asc' ? order : -order) || alphabetical;
    }
    if (nationalSort === 'fallback') return compareFallbackScores(a.fallback, b.fallback, sortDirection) || alphabetical;
    if (nationalSort === 'brand') {
      const group = cohort(a.online) - cohort(b.online);
      if (group) return group;
      if (!a.online || !b.online) return alphabetical;
      const order = a.online.brandRank - b.online.brandRank;
      return (sortDirection === 'asc' ? order : -order) || alphabetical;
    }
    const first = a.competitionTotal, second = b.competitionTotal;
    const availableA = first?.ratio !== null && first?.ratio !== undefined;
    const availableB = second?.ratio !== null && second?.ratio !== undefined;
    if (availableA !== availableB) return availableA ? -1 : 1;
    if (!availableA) return alphabetical;
    const order = compareCompetitionRatios(first, second);
    return (sortDirection === 'desc' ? order : -order) || alphabetical;
  });
}

export function getNationalRankingEvidence() {
  return nationalRankingRecords.map(e => {
    const university = getUniversityById(e.universityId);
    if (!university) throw new Error(`Unresolved comprehensive ranking institution: ${e.universityId}`);
    return { ...e, university };
  });
}

function getDepartmentOfferings(filters = {}) {
  const { discipline = 'cs', specialty = '전체 세부전공', level = 'undergraduate', region = 'all' } = filters;
  const major = disciplinesById.get(discipline)?.major;
  if (!major) throw new Error(`Unknown department ranking discipline: ${discipline}`);
  if (!major.specialties.includes(specialty)) throw new Error(`Unknown department ranking specialty: ${specialty}`);
  const institutions = specialty === '전체 세부전공'
    ? getDirectoryInstitutions(universities, { ...filters, discipline, level, scope: 'roots', related: false }) : [];
  const programs = getVerifiedPrograms({ ...filters, discipline, specialty, level });
  const eligible = new Set([
    ...(specialty === '전체 세부전공' ? institutions.map(u => u.id) : []),
    ...programs.map(p => p.universityId),
  ]);
  return { major, programs, eligible };
}

const departmentCatalogs = new Map();
export function getAvailableDepartmentFields({ level = 'undergraduate' } = {}) {
  if (!['undergraduate', 'graduate', 'all'].includes(level)) throw new Error(`Unknown department catalog degree: ${level}`);
  if (!departmentCatalogs.has(level)) {
    const roots = new Set(getNationalInstitutions().map(u => u.id));
    const count = (discipline, specialty = '전체 세부전공') => [...getDepartmentOfferings({ discipline, specialty, level }).eligible].filter(id => roots.has(id)).length;
    departmentCatalogs.set(level, fields.map(field => ({
      ...field,
      disciplines: field.disciplines.map(major => ({
        ...major, schoolCount: count(major.id),
        specialties: major.specialties.filter(s => s === '전체 세부전공' || count(major.id, s)),
      })).filter(major => major.schoolCount),
    })).filter(field => field.disciplines.length));
  }
  return departmentCatalogs.get(level);
}

export function getDepartmentPreferenceRows(filters = {}) {
  const { discipline = 'cs', specialty = '전체 세부전공', level = 'undergraduate', region = 'all' } = filters;
  const { major, programs, eligible } = getDepartmentOfferings(filters);
  return getNationalUniversityRows({ ...filters, region: 'all', level: 'all', nationalGroup: 'all' }).filter(r => eligible.has(r.universityId)).map(row => {
    const scopes = specialty === '전체 세부전공' ? (row.university.programScopes || [])
      .filter(p => matchesProgramDegree(p.degree, level) && matchesProgramRegion(p.region, region)
        && (major.isCollege ? p.fieldCounts[disciplinesById.get(discipline).field.id] : p.majorCounts[discipline])) : [];
    const official = programs.filter(p => p.universityId === row.universityId);
    const levels = { undergraduate: '학부 공식 과정', graduate: '대학원 공식 과정', unknown: '학위 미확인 공식 과정' };
    return { ...row, offeringDegrees: [...new Set([...scopes.map(p => p.degree), ...official.map(p => levels[p.level])])],
      offeringRegions: [...new Set([...scopes.map(p => p.region), ...official.map(p => p.region)].filter(Boolean))],
      offeringBasis: scopes.length ? '학과 공시' : '공식 교육과정',
    };
  });
}

export function getDepartmentAssessmentGroups(filters = {}) {
  const { discipline = 'cs', specialty = '전체 세부전공' } = filters;
  const eligible = new Set(getDepartmentPreferenceRows({ ...filters, nationalSort: 'preference', sortDirection: 'asc' }).map(r => r.universityId));
  const domestic = getDomesticRankingGroups(discipline, { specialty });
  const groups = [
    ...domestic.filter(g => !g.isReference && g.scope === 'subject'),
    ...getPublishedRankingGroups(discipline, { specialty }),
    ...domestic.filter(g => g.isReference || g.scope !== 'subject'),
  ];
  return groups.map(g => ({ ...g, collectedSize: g.entries.length, entries: g.entries.filter(e => eligible.has(e.universityId)) }))
    .filter(g => g.entries.length);
}

const primaryDepartmentAssessments = new Map();
const academicGrades = { '최우수': 0, '우수': 1 };
function assessmentPosition(entry, metric) {
  if (metric === 'grade') return [academicGrades[entry.grade]];
  return String(entry[metric]).split(/[–-]/).map(Number);
}

export function getDepartmentPrimaryAssessment({ discipline = 'cs', specialty = '전체 세부전공', level = 'undergraduate' } = {}) {
  const key = `${discipline}:${specialty}:${level}`;
  if (!primaryDepartmentAssessments.has(key)) {
    const major = disciplinesById.get(discipline)?.major;
    const candidates = getDepartmentAssessmentGroups({ discipline, specialty, level })
      .filter(g => !g.isReference && (!g.kind || g.kind === 'academic')
        && (g.scope === 'subject' || major.isCollege && g.scope === 'broad-field'))
      .map(g => {
        const metrics = g.kind === 'academic' ? ['grade'] : ['worldRank', 'domesticRank'];
        const choices = metrics.map(metric => ({
          metric, entries: g.entries.filter(e => metric === 'grade' ? Object.hasOwn(academicGrades, e.grade) : e[metric] !== null && e[metric] !== undefined),
        })).sort((a, b) => b.entries.length - a.entries.length);
        return { ...g, ...choices[0], combined: (g.majorIds || g.entries[0].majorIds || []).length > 1 };
      }).filter(g => g.entries.length);
    const publisherOrder = { QS: 0, THE: 1, EduRank: 2 };
    candidates.sort((a, b) => Number(a.combined) - Number(b.combined)
      || Number(b.kind === 'academic') - Number(a.kind === 'academic')
      || b.year - a.year || b.entries.length - a.entries.length
      || (publisherOrder[a.publisher] ?? 3) - (publisherOrder[b.publisher] ?? 3)
      || a.id.localeCompare(b.id));
    primaryDepartmentAssessments.set(key, candidates[0] || null);
  }
  return primaryDepartmentAssessments.get(key);
}

export function getDepartmentRankingRows(filters = {}) {
  const { nationalSort = 'subject', sortDirection = 'asc' } = filters;
  if (!['asc', 'desc'].includes(sortDirection)) throw new Error(`Invalid department ranking direction: ${sortDirection}`);
  const primary = getDepartmentPrimaryAssessment(filters);
  const entries = new Map(primary?.entries.map(e => [e.universityId, e]));
  const rows = getDepartmentPreferenceRows({ ...filters,
    nationalSort: nationalSort === 'subject' ? 'preference' : nationalSort,
    sortDirection: nationalSort === 'subject' ? 'asc' : sortDirection,
  }).map(row => ({
    ...row, subjectAssessment: entries.has(row.universityId) ? { ...entries.get(row.universityId), metric: primary.metric } : null,
  }));
  if (nationalSort !== 'subject') return rows;
  return rows.sort((a, b) => {
    if (!a.subjectAssessment || !b.subjectAssessment) {
      if (Boolean(a.subjectAssessment) !== Boolean(b.subjectAssessment)) return a.subjectAssessment ? -1 : 1;
      return 0;
    }
    const first = assessmentPosition(a.subjectAssessment, primary.metric);
    const second = assessmentPosition(b.subjectAssessment, primary.metric);
    const order = first[0] - second[0] || (first[1] ?? first[0]) - (second[1] ?? second[0]);
    return (sortDirection === 'asc' ? order : -order) || a.university.name.localeCompare(b.university.name, 'ko');
  });
}

export function getVerifiedPrograms({ discipline = 'cs', specialty = '전체 세부전공', region = 'all', type = 'all', query = '', level = 'all', savedOnly = false, saved = [] } = {}) {
  const field = disciplinesById.get(discipline)?.field;
  const majorIds = discipline === `${field?.id}-overall`
    ? field.disciplines.filter(d => !d.isCollege).map(d => d.id) : [discipline];
  const term = query.trim().toLowerCase();
  return verifiedPrograms.filter(p =>
    p.majorIds.some(id => majorIds.includes(id))
    && (specialty === '전체 세부전공' || p.specialties.includes(specialty))
    && (level === 'all' || p.level === level))
    .map(p => ({ ...p, university: getUniversityById(p.universityId), source: programSources[p.sourceId] }))
    .filter(p => matchesInstitution(p.university, { type, query: '' })
      && (region === 'all' || p.region && matchesProgramRegion(p.region, region))
      && (!term || `${p.university.name} ${p.university.en} ${p.university.short} ${p.name}`.toLowerCase().includes(term))
      && (!savedOnly || saved.includes(p.universityId)))
    .sort((a, b) => a.university.name.localeCompare(b.university.name, 'ko') || a.name.localeCompare(b.name, 'ko'));
}

export function getRankingEvidence(discipline, { specialty = '전체 세부전공', edition = 'all', region = 'all', type = 'all', query = '', savedOnly = false, saved = [] } = {}) {
  if (specialty !== '전체 세부전공') return [];
  const field = disciplinesById.get(discipline)?.field;
  return publishedRankings.filter(e => (e.majorIds.includes(discipline)
    || (discipline === `${field?.id}-overall` && e.fieldIds.includes(field.id)))
    && (edition === 'all' || `${e.publisher}:${e.year}` === edition))
    .map(e => ({ ...e, university: getUniversityById(e.universityId), sources: e.sourceIds.map(id => rankingSources[id]) }))
    .filter(e => matchesInstitution(e.university, { region, type, query })
      && (!savedOnly || saved.includes(e.universityId)));
}

export function getPublishedRankingGroups(discipline, filters = {}) {
  const groups = new Map();
  for (const entry of getRankingEvidence(discipline, filters)) {
    const id = `${entry.publisher}:${entry.year}:${entry.subject}`;
    if (!groups.has(id)) groups.set(id, { id, publisher: entry.publisher, year: entry.year, subject: entry.subject, scope: entry.scope, entries: [] });
    groups.get(id).entries.push(entry);
  }
  for (const group of groups.values()) {
    group.entries.sort((a, b) => {
      const firstPosition = rank => rank === null ? Infinity : Number(rank.split(/[–-]/)[0]);
      return firstPosition(a.worldRank) - firstPosition(b.worldRank) || a.university.name.localeCompare(b.university.name, 'ko');
    });
  }
  return [...groups.values()].sort((a, b) => a.publisher.localeCompare(b.publisher) || b.year - a.year || a.subject.localeCompare(b.subject));
}

export function getRankingCoverage() {
  return majors.map(major => {
    const entries = getRankingEvidence(major.id);
    return { majorId: major.id, name: major.name, status: entries.length ? 'sourced' : 'unverified', entries: entries.length };
  });
}

export function getDomesticRankingGroups(discipline, { specialty = '전체 세부전공', criterion = 'all', region = 'all', type = 'all', query = '', savedOnly = false, saved = [] } = {}) {
  if (specialty !== '전체 세부전공') return [];
  const field = disciplinesById.get(discipline)?.field;
  if (!field) return [];
  return domesticRankingGroups.filter(g =>
    (g.majorIds.includes(discipline) || g.referenceMajorIds.includes(discipline)
      || (discipline === `${field.id}-overall` && g.fieldIds.includes(field.id)))
    && (criterion === 'all' || g.kind === criterion))
    .map(g => {
      const isReference = g.referenceMajorIds.includes(discipline);
      const source = domesticSources[g.sourceId];
      const cohort = g.entries.map(e => ({
        ...e, origin: 'domestic', publisher: g.publisher, year: g.year, subject: g.subject, kind: g.kind,
        isReference, university: getUniversityById(e.universityId), sources: [source],
        comparisonRank: g.kind === 'admissions' && g.entries.length > 1
          ? 1 + g.entries.filter(other => other.value > e.value).length : null,
        cohortSize: g.entries.length,
      }));
      cohort.sort((a, b) => {
        if (g.kind === 'academic') return Number(b.grade === '최우수') - Number(a.grade === '최우수') || a.university.name.localeCompare(b.university.name, 'ko');
        if (g.kind === 'influence') return Number(a.domesticRank) - Number(b.domesticRank);
        return b.value - a.value || a.university.name.localeCompare(b.university.name, 'ko');
      });
      return { ...g, isReference, entries: cohort.filter(e => matchesInstitution(e.university, { region, type, query }) && (!savedOnly || saved.includes(e.universityId))) };
    })
    .filter(g => g.entries.length)
    .sort((a, b) => Number(a.isReference) - Number(b.isReference) || b.year - a.year || a.subject.localeCompare(b.subject, 'ko'));
}

export function getDomesticRankingCoverage() {
  return majors.map(major => {
    const groups = getDomesticRankingGroups(major.id);
    return {
      majorId: major.id, name: major.name,
      status: groups.some(g => !g.isReference) ? 'subject' : groups.length ? 'context' : 'unverified',
      entries: groups.reduce((n, g) => n + g.entries.length, 0),
    };
  });
}

function matchesInstitution(u, { region = 'all', type = 'all', query = '' }) {
  const term = query.trim().toLowerCase();
  return (region === 'all' || (region === '수도권' ? /서울|경기|인천/.test(u.region)
    : region === '비수도권' ? u.region.split('·').some(r => regions.includes(r) && !['서울', '경기', '인천'].includes(r)) : u.region.split('·').includes(region)))
    && (type === 'all' || u.type === type)
    && (!term || `${u.name} ${u.en} ${u.short}`.toLowerCase().includes(term));
}

