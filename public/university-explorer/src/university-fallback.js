export const fallbackScoringMethod = {
  id: 'competition-properties-v5', referenceYear: 2026,
  weights: { competition: 80, age: 4, public: 4, size: 4, breadth: 4, affordability: 4 },
  caps: { competition: 30, age: 150, size: 5000, breadth: 24, tuition: 10000000 },
};

export function scoreUniversityFallback(university, intakeTotal) {
  const { weights, caps, referenceYear } = fallbackScoringMethod;
  const ratio = intakeTotal?.ratio ?? null;
  if (ratio !== null && (!Number.isFinite(ratio) || ratio < 0)) {
    throw new Error(`Invalid fallback competition evidence: ${university.id}`);
  }
  const size = intakeTotal?.recruited ?? null;
  if (size !== null && (!Number.isSafeInteger(size) || size < 0)) {
    throw new Error(`Invalid fallback intake evidence: ${university.id}`);
  }
  const years = (university.campuses || []).map(c => /^(\d{4})-/.exec(c.foundedOn || '')?.[1])
    .filter(Boolean).map(Number).filter(y => y > 0 && y <= referenceYear);
  const foundingYear = years.length ? Math.min(...years) : null;
  const establishment = university.establishment || '';
  const publicStatus = /국립|공립|^특별법국/.test(establishment) ? 1 : establishment === '사립' ? 0 : null;
  const undergraduate = (university.programScopes || []).filter(p => ['학사', '전문학사', '예술사'].includes(p.degree));
  const breadth = undergraduate.length ? new Set(undergraduate.flatMap(p => Object.keys(p.fieldCounts))).size : null;
  const tuitionRows = (university.finances?.tuition || []).filter(r => ['대학', '전문대학', '원격대학'].includes(r.kind)
    && Number.isInteger(Number(r.year)) && Number(r.year) > 0 && Number(r.year) <= referenceYear);
  const latestYear = tuitionRows.length ? Math.max(...tuitionRows.map(r => Number(r.year))) : null;
  const latestTuition = tuitionRows.filter(r => Number(r.year) === latestYear);
  const tuition = latestTuition.length === 1 ? latestTuition[0].tuition : null;
  if (tuition !== null && (!Number.isFinite(tuition) || tuition < 0)) {
    throw new Error(`Invalid fallback tuition evidence: ${university.id}`);
  }
  const logarithmic = (value, cap) => Math.min(Math.log1p(value) / Math.log1p(cap), 1);
  const components = [
    { id: 'competition', label: '지원 경쟁률', value: ratio, weight: weights.competition,
      points: ratio === null ? null : weights.competition * logarithmic(ratio, caps.competition),
      sourceId: 'official-admissions', year: intakeTotal?.year ?? null },
    { id: 'age', label: '공시 설립연도', value: foundingYear, weight: weights.age,
      points: foundingYear === null ? null : weights.age * Math.min((referenceYear - foundingYear) / caps.age, 1),
      sourceId: 'official-institutions', year: university.year },
    { id: 'public', label: '국공립 여부', value: publicStatus === null ? null : establishment, weight: weights.public,
      points: publicStatus === null ? null : weights.public * publicStatus,
      sourceId: 'official-institutions', year: university.year },
    { id: 'size', label: '학부 모집규모', value: size, weight: weights.size,
      points: size === null ? null : weights.size * logarithmic(size, caps.size),
      sourceId: 'official-admissions', year: intakeTotal?.year ?? null },
    { id: 'breadth', label: '학부 분야 폭', value: breadth, weight: weights.breadth,
      points: breadth === null ? null : weights.breadth * Math.min(breadth / caps.breadth, 1),
      sourceId: 'official-departments', year: university.year },
    { id: 'affordability', label: '등록금 부담', value: tuition, weight: weights.affordability,
      points: tuition === null ? null : weights.affordability * Math.max(1 - tuition / caps.tuition, 0),
      sourceId: 'official-tuition', year: latestYear,
      note: latestTuition.length > 1 ? '복수 학부 공시 · 캠퍼스 평균을 임의 합산하지 않음'
        : '단일 학부 공시 평균등록금 · 장학금·생활비 차감 전' },
  ];
  const available = components.filter(c => c.points !== null);
  return {
    methodId: fallbackScoringMethod.id, referenceYear,
    score: available.length ? Number(available.reduce((sum, c) => sum + c.points, 0).toFixed(1)) : null,
    coverage: available.reduce((sum, c) => sum + c.weight, 0),
    components,
  };
}

export function compareFallbackScores(a, b, direction = 'desc') {
  const first = a?.score ?? null, second = b?.score ?? null;
  if (first === null || second === null) return first === second ? 0 : first === null ? 1 : -1;
  return (direction === 'desc' ? second - first : first - second) || b.coverage - a.coverage;
}
