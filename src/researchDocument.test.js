import assert from 'node:assert/strict';
import test from 'node:test';
import { inflateRawSync } from 'node:zlib';
import { createResearchDocument } from './researchDocument.js';
import { RESEARCH_READINGS } from './researchLibrary.js';
import { SAMPLE_REFERENCES, SAMPLE_SECTIONS, SAMPLE_SOURCE_GROUPS } from './researchWritingSample.js';

async function documentXml(blob) {
  const zip = Buffer.from(await blob.arrayBuffer());
  let offset = 0;
  while (zip.readUInt32LE(offset) === 0x04034b50) {
    const method = zip.readUInt16LE(offset + 8);
    const size = zip.readUInt32LE(offset + 18);
    const nameLength = zip.readUInt16LE(offset + 26);
    const extraLength = zip.readUInt16LE(offset + 28);
    const name = zip.subarray(offset + 30, offset + 30 + nameLength).toString();
    const start = offset + 30 + nameLength + extraLength;
    if (name === 'word/document.xml') {
      const data = zip.subarray(start, start + size);
      return (method === 8 ? inflateRawSync(data) : data).toString();
    }
    offset = start + size;
  }
  throw new Error('DOCX is missing word/document.xml');
}

test('sample uses seven distinct course readings and three related works', () => {
  const [course, additional] = SAMPLE_SOURCE_GROUPS;
  assert.equal(course.sources.length, 7);
  assert.equal(new Set(course.sources.map((source) => source.readingId)).size, 7);
  for (const source of course.sources) {
    assert.ok(RESEARCH_READINGS.some((reading) => reading.id === source.readingId && reading.courseCode));
  }
  assert.equal(additional.sources.length, 3);
  assert.equal(SAMPLE_REFERENCES.length, 10);
});

test('generated sample and template are DOCX documents with the requested contents', async () => {
  const sample = await createResearchDocument({ sample: true, title: 'My research', author: 'A. Scholar' });
  const xml = await documentXml(sample);
  assert.match(xml, /My research/);
  assert.match(xml, /A\. Scholar/);
  for (const section of SAMPLE_SECTIONS) assert.ok(xml.includes(section.heading));
  assert.match(xml, /References/);
  assert.match(xml, /Carlone/);
  assert.match(xml, /Vygotsky/);
  const template = await documentXml(await createResearchDocument({ sample: false, title: '', author: '' }));
  assert.match(template, /Research Article/);
  assert.match(template, /Add the sources/);
  assert.doesNotMatch(template, /Nasir/);
});
