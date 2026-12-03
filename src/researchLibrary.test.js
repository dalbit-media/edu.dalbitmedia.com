import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import {
  getResearchReadings,
  RESEARCH_COURSES,
  RESEARCH_READINGS,
  RESEARCH_READING_OVERLAPS,
  RESEARCH_TOPICS,
  RESEARCH_ERAS,
  RESEARCH_PERSPECTIVES,
  KEY_SCHOLAR_ROUTES,
} from './researchLibrary.js';
import { ARTICLE_DETAILS, getArticleReadingStats } from './researchArticleDetails.js';
import { getResearchEra } from './researchTaxonomy.js';

const courseReadings = RESEARCH_READINGS.filter((item) => item.courseCode === 'EDPSY501');
const courseMaterials = RESEARCH_READINGS.filter((item) => item.courseCode);
const detailedReadings = courseMaterials.filter((item) => item.pdfFile);

test('course filtering preserves course, topic and featured filters', () => {
  assert.deepEqual(getResearchReadings(), RESEARCH_READINGS);
  assert.deepEqual(getResearchReadings({ courseCode: 'EDPSY501' }), courseReadings);
  assert.equal(getResearchReadings({ courseCode: 'EDPSY501', topic: 'cognition' }).length, 6);
  assert.equal(getResearchReadings({ courseCode: 'EDPSY501', featured: true }).length, 0);
  assert.deepEqual(getResearchReadings({ featured: true }), RESEARCH_READINGS.filter((item) => item.featured));
  for (const topic of RESEARCH_TOPICS) {
    assert.deepEqual(getResearchReadings({ topic: topic.id }), RESEARCH_READINGS.filter((item) => item.topic === topic.id));
  }
});

test('all 28 EDPSY501 readings belong to their relevant sidebar topics', () => {
  assert.equal(courseReadings.length, 28);
  const existingReadingIds = [
    'edpsy501-thorndike',
    'edpsy501-learning-science',
    'edpsy501-experts-novices',
    'edpsy501-power-privilege',
    'edpsy501-skinner',
    'edpsy501-learning-styles',
  ];
  assert.deepEqual(Object.fromEntries(courseReadings.filter((item) => existingReadingIds.includes(item.id)).map((item) => [item.id, item.topic])), {
    'edpsy501-thorndike': 'environments',
    'edpsy501-learning-science': 'cognition',
    'edpsy501-experts-novices': 'mastery',
    'edpsy501-power-privilege': 'identity',
    'edpsy501-skinner': 'environments',
    'edpsy501-learning-styles': 'cognition',
  });
  assert.equal(new Set(RESEARCH_READINGS.map((item) => item.id)).size, RESEARCH_READINGS.length);
  for (const item of RESEARCH_READINGS) {
    assert.ok(RESEARCH_TOPICS.some((topic) => topic.id === item.topic));
  }
});

test('EDPSY542 filters its readings and uses the relevant existing topics', () => {
  const readings = getResearchReadings({ courseCode: 'EDPSY542' });
  assert.equal(RESEARCH_READINGS.length, 78);
  assert.equal(courseMaterials.length, 48);
  assert.equal(readings.length, 13);
  assert.ok(readings.every((item) => item.courseCode === 'EDPSY542'));
  const existingReadingIds = [
    'edpsy542-bruner-structure',
    'edpsy542-bruner-readiness',
    'edpsy542-bruner-preface',
    'edpsy542-vygotsky-learning-development',
  ];
  assert.deepEqual(Object.fromEntries(readings.filter((item) => existingReadingIds.includes(item.id)).map((item) => [item.id, item.topic])), {
    'edpsy542-bruner-structure': 'cognition',
    'edpsy542-bruner-readiness': 'development',
    'edpsy542-bruner-preface': 'environments',
    'edpsy542-vygotsky-learning-development': 'development',
  });
  assert.equal(getResearchReadings({ courseCode: 'EDPSY542', topic: 'development' }).length, 4);
  assert.equal(getResearchReadings({ courseCode: 'EDPSY542', topic: 'cognition' }).length, 3);
  assert.equal(getResearchReadings({ courseCode: 'EDPSY542', topic: 'community' }).length, 1);
  assert.equal(getResearchReadings({ courseCode: 'EDPSY542', topic: 'identity' }).length, 4);
  assert.deepEqual(getResearchReadings({ courseCode: 'EDPSY542', featured: true }), []);
  assert.deepEqual(RESEARCH_COURSES.map((course) => course.code), ['EDPSY501', 'EDPSY542', 'EDPSY583']);
  for (const course of RESEARCH_COURSES) {
    assert.ok(getResearchReadings({ courseCode: course.code }).some((item) => item.id === course.startWith));
  }
  assert.ok(courseMaterials.every((item) => RESEARCH_COURSES.some((course) => course.code === item.courseCode)));
});

test('the nine requested EDPSY542 references are listed without pretending PDFs were supplied', () => {
  const requestedIds = [
    'edpsy542-immordino-yang-emergent-potentials',
    'edpsy542-velez-agosto-bioecological-culture',
    'edpsy542-sfard-two-metaphors',
    'edpsy542-nasir-rethinking-learning',
    'edpsy542-lave-wenger-situated-learning',
    'edpsy542-esmonde-booker-chapter-1',
    'edpsy542-esmonde-booker-chapter-2',
    'edpsy542-shah-leonardo-race-mathematics',
    'edpsy542-curenton-racism-early-years',
  ];
  const requestedReadings = requestedIds.map((id) => RESEARCH_READINGS.find((item) => item.id === id));
  assert.ok(requestedReadings.every(Boolean));
  assert.ok(requestedReadings.every((item) => item.courseCode === 'EDPSY542' && !item.pdfFile));
  assert.ok(requestedReadings.every((item) => item.title && item.citation && new URL(item.url).protocol === 'https:'));
});

test('EDPSY583 includes its two PDFs and five additional references', () => {
  const readings = getResearchReadings({ courseCode: 'EDPSY583' });
  assert.equal(readings.length, 7);
  assert.deepEqual(Object.fromEntries(readings.filter((item) => item.pdfFile).map((item) => [item.id, item.topic])), {
    'edpsy583-rose-hand-brain': 'identity',
    'edpsy583-life-diversity': 'identity',
  });
  assert.equal(getResearchReadings({ courseCode: 'EDPSY583', topic: 'identity' }).length, 2);
  assert.equal(getResearchReadings({ courseCode: 'EDPSY583', topic: 'cognition' }).length, 1);
  assert.deepEqual(getResearchReadings({ courseCode: 'EDPSY583', featured: true }), []);
  const providedPdfs = readings.filter((item) => item.pdfFile);
  assert.deepEqual(providedPdfs.map((item) => item.pdfPages), [8, 40]);
  assert.equal(new Set(providedPdfs.map((item) => item.pdfFile)).size, 2);
});

test('the five requested EDPSY583 references are listed without pretending PDFs were supplied', () => {
  const requestedIds = [
    'edpsy583-packer-timpane-writing',
    'edpsy583-erickson-qualitative-methods',
    'edpsy583-paley-listening-children',
    'edpsy583-howe-eisenhart-qualitative-standards',
    'edpsy583-pregoner-research-approaches',
  ];
  const requestedReadings = requestedIds.map((id) => RESEARCH_READINGS.find((item) => item.id === id));
  assert.ok(requestedReadings.every(Boolean));
  assert.ok(requestedReadings.every((item) => item.courseCode === 'EDPSY583' && !item.pdfFile));
  assert.ok(requestedReadings.every((item) => item.title && item.citation && new URL(item.url).protocol === 'https:'));
});

test('the catalog marks exact cross-course duplicates and chapters within existing books', () => {
  const sameReadingGroups = RESEARCH_READING_OVERLAPS.filter(({ type }) => type === 'same-reading');
  const sameBookGroups = RESEARCH_READING_OVERLAPS.filter(({ type }) => type === 'same-book');
  assert.deepEqual(sameReadingGroups.map(({ readingIds }) => readingIds), [
    ['edpsy501-power-privilege', 'edpsy542-esmonde-booker-chapter-1'],
    ['edpsy501-esmonde-booker-power-privilege', 'edpsy542-esmonde-booker-chapter-2'],
    ['edpsy501-sfard-two-metaphors', 'edpsy542-sfard-two-metaphors'],
    ['edpsy501-shah-leonardo-race-mathematics', 'edpsy542-shah-leonardo-race-mathematics'],
  ]);
  assert.deepEqual(sameBookGroups.map(({ readingIds }) => readingIds), [
    ['how-people-learn', 'edpsy501-learning-science', 'edpsy501-experts-novices', 'edpsy501-how-people-learn-transfer', 'edpsy501-how-people-learn-environments'],
    ['mind-in-society', 'edpsy542-vygotsky-learning-development'],
    ['situated-learning', 'edpsy542-lave-wenger-situated-learning'],
  ]);
  for (const overlap of RESEARCH_READING_OVERLAPS) {
    assert.ok(overlap.readingIds.every((id) => RESEARCH_READINGS.some((reading) => reading.id === id)));
    assert.equal(new Set(overlap.readingIds).size, overlap.readingIds.length);
  }
});

test('provided course PDFs have details and downloadable source files', async () => {
  const files = await readdir(new URL('../public/readings/', import.meta.url));
  assert.ok(files.every((file) => !file.endsWith('.txt')));
  assert.equal(new Set(detailedReadings.map((item) => item.pdfFile)).size, 12);
  for (const item of detailedReadings) {
    assert.equal(item.keyPoints.length, 3);
    assert.equal(item.discussionQuestions.length, 2);
    assert.ok(item.application.length > 100);
    assert.match(item.pdfFile, /^edpsy(?:501|542|583)-[a-z-]+\.pdf$/);
    assert.ok(item.pdfPages > 0);
    const pdf = await readFile(new URL(`../public/readings/${item.pdfFile}`, import.meta.url));
    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
    assert.ok(pdf.length > 1000);
    assert.equal(new URL(item.url).protocol, 'https:');
  }
  assert.ok(RESEARCH_READINGS.filter((item) => !item.courseCode).every((item) => !item.pdfFile));
});

test('the 22 requested EDPSY501 references are listed without pretending PDFs were supplied', () => {
  const requestedIds = [
    'edpsy501-piaget-cognitive-development',
    'edpsy501-how-people-learn-transfer',
    'edpsy501-mayer-cognition-instruction',
    'edpsy501-how-people-learn-environments',
    'edpsy501-esmonde-booker-power-privilege',
    'edpsy501-simpson-land-pedagogy',
    'edpsy501-gutierrez-rogoff-cultural-ways',
    'edpsy501-sfard-two-metaphors',
    'edpsy501-nasir-dominoes',
    'edpsy501-gutierrez-hybridity-third-space',
    'edpsy501-lee-goodbye',
    'edpsy501-bruner-piaget-vygotsky',
    'edpsy501-cole-wertsch-individual-social',
    'edpsy501-shah-leonardo-race-mathematics',
    'edpsy501-sfard-prusak-identities',
    'edpsy501-carlone-johnson-science-identity',
    'edpsy501-gutierrez-sociopolitical-turn',
    'edpsy501-grapin-pierson-multilingual-science',
    'edpsy501-vea-learning-emotion',
    'edpsy501-goodwin-emotion-situated-activity',
    'edpsy501-keifert-tracing-bodies',
    'edpsy501-solomon-embodied-physics-dance',
  ];
  const requestedReadings = requestedIds.map((id) => RESEARCH_READINGS.find((item) => item.id === id));
  assert.ok(requestedReadings.every(Boolean));
  assert.ok(requestedReadings.every((item) => item.courseCode === 'EDPSY501' && !item.pdfFile));
  assert.ok(requestedReadings.every((item) => item.title && item.citation && new URL(item.url).protocol === 'https:'));
});

test('existing topic starters and featured home readings remain intact', () => {
  for (const topic of RESEARCH_TOPICS) {
    assert.ok(RESEARCH_READINGS.some((item) => item.id === topic.startWith && item.topic === topic.id));
  }
  assert.ok(courseMaterials.every((item) => !item.featured));
  assert.ok(RESEARCH_READINGS.some((item) => item.id === 'how-people-learn-ii'));
});

test('all twelve detailed readings have a genuine approximately ten-minute body', () => {
  assert.deepEqual(Object.keys(ARTICLE_DETAILS).sort(), detailedReadings.map((item) => item.id).sort());
  for (const item of detailedReadings) {
    const details = ARTICLE_DETAILS[item.id];
    const stats = getArticleReadingStats(item);
    assert.ok(stats.characters >= 4050 && stats.characters <= 4950, `${item.id}: ${stats.characters} characters`);
    assert.ok(stats.minutes >= 9 && stats.minutes <= 11, `${item.id}: ${stats.minutes} minutes`);
    assert.equal(stats.minutes, Math.round(stats.characters / 450));
    assert.equal(details.sections.length, 8);
    assert.equal(new Set(details.sections.map((section) => section.heading)).size, 8);
    const paragraphs = details.sections.flatMap((section) => section.paragraphs);
    assert.equal(paragraphs.length, 16);
    assert.equal(new Set(paragraphs).size, 16);
    assert.match(details.sourceScope, /PDF/);
    for (const section of details.sections) {
      assert.ok(section.sourcePages.length > 0);
      assert.equal(new Set(section.sourcePages).size, section.sourcePages.length);
      assert.ok(section.sourcePages.every((page) => Number.isInteger(page) && page >= 1 && page <= item.pdfPages));
      assert.ok(section.paragraphs.every((paragraph) => paragraph.length >= 150));
    }
  }
});

test('references preserve the supplied excerpt and scan boundaries', () => {
  for (const section of ARTICLE_DETAILS['edpsy501-power-privilege'].sections) {
    assert.ok(section.sourcePages.every((page) => page >= 20 && page <= 24));
  }
  for (const section of ARTICLE_DETAILS['edpsy501-learning-styles'].sections) {
    assert.ok(section.sourcePages.every((page) => page >= 2 && page <= 8));
  }
  for (const section of ARTICLE_DETAILS['edpsy501-skinner'].sections) {
    assert.ok(section.sourcePages.every((page) => page !== 1));
  }
  for (const id of ['edpsy542-bruner-structure', 'edpsy542-bruner-readiness', 'edpsy542-bruner-preface']) {
    assert.ok(ARTICLE_DETAILS[id].sections.every((section) => section.sourcePages.every((page) => page >= 2)));
  }
  assert.ok(ARTICLE_DETAILS['edpsy542-vygotsky-learning-development'].sections.some((section) => section.sourcePages.includes(1)));
  for (const section of ARTICLE_DETAILS['edpsy583-life-diversity'].sections) {
    assert.ok(section.sourcePages.every((page) => page >= 7 && page <= 33));
  }
  assert.deepEqual(ARTICLE_DETAILS['edpsy583-life-diversity'].sections.at(-1).sourcePages, [30, 31, 32, 33]);
  assert.ok(ARTICLE_DETAILS['edpsy583-rose-hand-brain'].sections.some((section) => section.sourcePages.includes(1)));
  assert.ok(ARTICLE_DETAILS['edpsy583-rose-hand-brain'].sections.some((section) => section.sourcePages.includes(8)));
});

test('all catalog entries have usable taxonomy and combined filters intersect correctly', () => {
  assert.equal(RESEARCH_ERAS.length, 7);
  assert.ok(['Behavioral', 'Cognitive', 'Socio-cultural', 'Socio-political'].every((label) => (
    RESEARCH_PERSPECTIVES.some((perspective) => perspective.label === label)
  )));
  assert.ok(KEY_SCHOLAR_ROUTES.includes('Jean Piaget'));

  for (const item of RESEARCH_READINGS) {
    assert.ok(Number.isInteger(item.year), `${item.id} has a publication year`);
    assert.ok(getResearchEra(item.year), `${item.id} belongs to a publication era`);
    assert.ok(item.perspectives.length > 0, `${item.id} has a learning-science perspective`);
    assert.ok(item.keywords.length > 0, `${item.id} has learning-science keywords`);
    assert.ok(item.scholars.length > 0, `${item.id} has scholar tags`);
  }

  const reading = RESEARCH_READINGS.find((item) => item.perspectives.includes('cognitive'));
  const filters = {
    perspective: 'cognitive',
    keyword: reading.keywords[0],
    scholar: reading.scholars[0],
    era: getResearchEra(reading.year).id,
  };
  const results = getResearchReadings(filters);
  assert.ok(results.includes(reading));
  assert.ok(results.every((item) => (
    item.perspectives.includes(filters.perspective)
    && item.keywords.includes(filters.keyword)
    && item.scholars.includes(filters.scholar)
    && getResearchEra(item.year).id === filters.era
  )));
});
