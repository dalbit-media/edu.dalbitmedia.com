import { aidSupportedSchools } from './official-finances.js';
import { getInstitutionStatus } from './institution-status.js';

export const studentAidSource = {
  title: '교육부 2027학년도 학자금 지원 제한 대학 발표',
  url: 'https://www.moe.go.kr/boardCnts/viewRenew.do?boardID=294&boardSeq=106987&lev=0&m=020402',
  publishedOn: '2026-08-24',
  noticeUrl: 'https://www.kosaf.go.kr/ko/notice.do?mode=view&seqNo=21387&naviParam=DN,08,01,00',
  reviewedOn: '2026-11-25',
  year: 2027,
};
const fullRestriction = [
  '금강대학교', '대구예술대학교', '신경주대학교', '예원예술대학교',
  '제주국제대학교', '한국침례신학대학교', '한일장신대학교', '화성의과학대학교',
  '광양보건대학교', '나주대학교', '부산예술대학교', '서영대학교',
  '송호대학교', '여주대학교', '영남외국어대학', '웅지세무대학교',
];
const financialDistress = ['상지대학교', '추계예술대학교', '국제대학교', '대덕대학교'];

export function normalizeInstitutionName(name) {
  const normalized = name.replace(/\s/g, '').replace(/^국립/, '');
  return normalized === '영남외국어대학교' ? '영남외국어대학' : normalized;
}

export function getStudentAid(institution, parent) {
  if (getInstitutionStatus(institution.name, institution.kind).state !== 'not-certified') return undefined;
  const school = parent || institution;
  const name = normalizeInstitutionName(school.name);
  const partial = financialDistress.includes(name);
  const full = fullRestriction.includes(name);
  const sourceNames = aidSupportedSchools.filter(n => normalizeInstitutionName(
    n.replace(/^\((.+)\)$/, '$1').replace(/\((글로컬|WISE|ERICA|세종|미래)\)$/, ''),
  ) === name);
  if (!partial && !full && !sourceNames.length) return undefined;
  return {
    status: partial ? 'partial' : full ? 'full' : 'available',
    financialDistress: partial,
    sourceNames: full || partial ? [school.name] : sourceNames,
    schoolName: school.name, inherited: Boolean(parent),
    previouslyRestricted: full && !['서영대학교', '여주대학교'].includes(name),
    year: studentAidSource.year, source: studentAidSource,
  };
}

export function getInstitutionWarning(u) {
  const aid = u.studentAid;
  if (!aid || aid.status === 'available' || ['closed', 'merged'].includes(u.lifecycle.state)) return undefined;
  const label = aid.financialDistress ? '경영위기·재정 위험' : '학자금 전부 제한';
  const scope = aid.inherited ? `소속 학교 ${aid.schoolName}의 공시입니다. 대학원생에게 같은 학자금 제한이 적용된다는 뜻은 아닙니다. ` : '';
  const restriction = aid.status === 'partial'
    ? '공식 재정진단에서 경영위기대학으로 분류되어 국가장학금·취업 후 상환 대출이 제한됩니다. 일반 상환 대출만 가능합니다.'
    : '기관평가 미인증에 따라 국가장학금·취업 후 상환 및 일반 상환 대출이 모두 제한됩니다. 이 사실만으로 재정 위기라고 단정하지 않습니다.';
  return {
    label, kind: aid.financialDistress ? 'financial' : 'restriction',
    text: `${scope}${aid.year}학년도 신·편입생 대상. ${restriction} ${aid.previouslyRestricted ? '2026학년도에도 전부 제한이었으며 해당 지정연도 입학생의 제한이 이어질 수 있습니다. ' : ''}폐교 확정·폐교 확률 또는 학과 순위를 뜻하지 않습니다. 출처: 교육부 ${aid.source.publishedOn}, 한국장학재단 안내 ${aid.source.reviewedOn} 확인.`,
  };
}
