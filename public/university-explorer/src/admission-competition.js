export const competitionSource = {
  publisher: '교육부·대학알리미', kind: 'publisher',
  title: '교육부 대학알리미 · 신입생 충원 현황 · 대학 학과별',
  url: 'https://www.data.go.kr/data/15163924/fileData.do',
  access: '공공데이터포털 공개 CSV · 전체 최신 공시 행 확인',
  publishedOn: '2026-09-08',
  limitation: '정원내 지원자 합계 ÷ 정원내 모집인원 합계. 합격자(입학 제안) 수는 없는 자료로 합격률을 계산할 수 없습니다. 지원 중복·지원 횟수 제한·전형 구성이 달라 높은 경쟁률이 낮은 합격률·높은 입결을 뜻하지 않습니다. 전문대학 등 원자료에 없는 기관에는 순위를 만들지 않습니다.',
};

export function compareCompetitionRatios(a, b) {
  const difference = BigInt(b.applicants) * BigInt(a.recruited) - BigInt(a.applicants) * BigInt(b.recruited);
  return difference > 0n ? 1 : difference < 0n ? -1 : 0;
}

export function aggregateInstitutionCompetition(records) {
  const groups = new Map(), seen = new Set();
  for (const r of records) {
    if (seen.has(r.id)) throw new Error(`Duplicate competition scope: ${r.id}`);
    seen.add(r.id);
    for (const name of ['applicants', 'recruited']) {
      if (r[name] !== null && (!Number.isSafeInteger(r[name]) || r[name] < 0)) throw new Error(`Invalid competition count: ${r.id} / ${name}`);
    }
    const key = JSON.stringify([r.universityId, r.year]);
    if (!groups.has(key)) groups.set(key, {
      universityId: r.universityId, year: r.year, applicants: 0, recruited: 0, scopes: [], incomplete: false,
    });
    const g = groups.get(key);
    g.scopes.push(r.id);
    if (r.applicants === null || r.recruited === null) g.incomplete = true;
    else { g.applicants += r.applicants; g.recruited += r.recruited; }
    if (!Number.isSafeInteger(g.applicants) || !Number.isSafeInteger(g.recruited)) throw new Error(`Unsafe competition aggregate: ${key}`);
  }
  return [...groups.values()].map(g => ({
    ...g, applicants: g.incomplete ? null : g.applicants, recruited: g.incomplete ? null : g.recruited,
    ratio: g.incomplete || !g.recruited ? null : g.applicants / g.recruited,
  }));
}

export function buildCompetitionGroups(records) {
  const groups = new Map();
  for (const r of records) {
    for (const name of ['applicants', 'recruited']) {
      if (r[name] !== null && (!Number.isSafeInteger(r[name]) || r[name] < 0)) throw new Error(`Invalid competition count: ${r.id} / ${name}`);
    }
    const remote = /사이버|방송통신|원격/.test(r.kind);
    const id = `${remote ? 'remote' : 'campus'}-${r.year}`;
    if (!groups.has(id)) groups.set(id, {
      id, year: r.year, subject: `${remote ? '사이버·방송통신 대학' : '대면 대학'} · 정원내 지원 경쟁률`, entries: [],
    });
    const unavailableReason = r.unavailableReason
      || (r.recruited === null || r.applicants === null ? '정원내 모집·지원 수 일부 미공시 · 부분 합계로 순위 부여 안 함'
        : r.recruited === 0 ? '정원내 모집인원 0 · 경쟁률 계산 불가' : '');
    groups.get(id).entries.push({
      ...r, unavailableReason, competitionRank: null,
      ratio: unavailableReason ? null : r.applicants / r.recruited,
    });
  }
  return [...groups.values()].sort((a, b) => a.id.localeCompare(b.id)).map(g => {
    const alphabetical = (a, b) => a.school.localeCompare(b.school, 'ko') || a.branch.localeCompare(b.branch, 'ko') || a.id.localeCompare(b.id);
    const ranked = g.entries.filter(e => e.ratio !== null).sort((a, b) => compareCompetitionRatios(a, b) || alphabetical(a, b));
    for (let i = 0; i < ranked.length; i++) {
      ranked[i].competitionRank = i && compareCompetitionRatios(ranked[i - 1], ranked[i]) === 0 ? ranked[i - 1].competitionRank : i + 1;
    }
    return {
      ...g, cohortSize: ranked.length,
      entries: [...ranked, ...g.entries.filter(e => e.ratio === null).sort(alphabetical)],
    };
  });
}
