import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';
import { SAMPLE_REFERENCES, SAMPLE_SECTIONS, SAMPLE_TITLE } from './researchWritingSample.js';

export async function createResearchDocument({ sample, title, author }) {
  const heading = (text, level) => new Paragraph({ text, heading: level, spacing: { before: 240, after: 120 } });
  const paragraph = (text) => new Paragraph({
    children: [new TextRun(text)],
    spacing: { after: 160, line: 360 },
  });
  const sections = sample ? SAMPLE_SECTIONS : [
    { heading: 'Abstract', paragraphs: ['Summarize your research question, approach, and main argument.'] },
    { heading: 'Introduction', paragraphs: ['Introduce the problem and research question.'] },
    { heading: 'Discussion', paragraphs: ['Develop your argument and cite supporting sources.'] },
    { heading: 'Conclusion', paragraphs: ['Summarize the implications and limitations.'] },
  ];
  const children = [
    heading(title.trim() || (sample ? SAMPLE_TITLE : 'Research Article'), HeadingLevel.TITLE),
    paragraph(author.trim() || 'Author: [add your name]'),
    ...(sample ? [paragraph('Sample conceptual article · Draft for review. Verify references, claims, and personal details before use.')] : []),
    ...sections.flatMap((section) => [
      heading(section.heading, HeadingLevel.HEADING_1),
      ...section.paragraphs.map(paragraph),
    ]),
    heading('References', HeadingLevel.HEADING_1),
    ...(sample ? SAMPLE_REFERENCES : ['Add the sources cited in your article.']).map(paragraph),
  ];
  const document = new Document({
    creator: author.trim(),
    title: title.trim() || (sample ? SAMPLE_TITLE : 'Research Article'),
    sections: [{ children }],
  });
  return Packer.toBlob(document);
}
