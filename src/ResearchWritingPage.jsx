import { useState } from 'react';
import { Download, ExternalLink, FileText } from 'lucide-react';
import { SAMPLE_REFERENCES, SAMPLE_SECTIONS, SAMPLE_SOURCE_GROUPS, SAMPLE_TITLE } from './researchWritingSample';

export default function ResearchWritingPage() {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  async function download(sample) {
    setBusy(true);
    setStatus('');
    try {
      const { createResearchDocument } = await import('./researchDocument');
      const blob = await createResearchDocument({ sample, title, author });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = sample ? 'learning-identity-equity-sample.docx' : 'research-article-template.docx';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      setStatus('DOCX 다운로드를 시작했습니다. 다운로드 폴더에서 파일을 열고 저장해 주세요.');
    } catch (error) {
      console.error('DOCX generation failed:', error);
      setStatus('DOCX 파일을 만들지 못했습니다. 다시 시도하거나 브라우저 설정을 확인해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="writing-workspace">
      <a className="writing-back" href="/research">← 학습과학 자료로 돌아가기</a>
      <div className="writing-hero">
        <div>
          <span className="eyebrow">RESEARCH WRITING WORKSPACE</span>
          <h1>연구 글쓰기 작업실</h1>
          <p>학습과학 문헌을 바탕으로 글을 시작하고, DOCX 파일을 내 컴퓨터에서 자유롭게 편집하세요.</p>
        </div>
        <FileText size={44} aria-hidden="true" />
      </div>
      <div className="writing-layout">
        <section className="writing-card" aria-labelledby="writing-create">
          <span className="writing-step">01 / 시작하기</span>
          <h2 id="writing-create">문서 만들기</h2>
          <p>제목과 저자는 선택 사항입니다. 샘플을 받거나 빈 연구 글 템플릿으로 시작하세요.</p>
          <label htmlFor="writing-title">문서 제목 <span>(선택)</span></label>
          <input id="writing-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="기본 제목 사용" />
          <label htmlFor="writing-author">저자 <span>(선택)</span></label>
          <input id="writing-author" value={author} onChange={(event) => setAuthor(event.target.value)} placeholder="문서에서 나중에 입력할 수 있습니다" />
          <div className="writing-actions">
            <button type="button" className="primary-button" disabled={busy} onClick={() => download(true)}><Download size={18} /> 샘플 논문 DOCX</button>
            <button type="button" className="writing-secondary" disabled={busy} onClick={() => download(false)}><FileText size={18} /> 빈 템플릿 DOCX</button>
          </div>
          <p className="writing-status" role="status">{status}</p>
        </section>
        <aside className="writing-card writing-guide">
          <span className="writing-step">02 / 편집하고 저장하기</span>
          <h2>LibreOffice Writer로 작업</h2>
          <ol>
            <li>DOCX 파일을 다운로드합니다.</li>
            <li>무료 오픈소스 <strong>LibreOffice Writer</strong>에서 파일을 엽니다.</li>
            <li>서식, 표, 이미지, 주석, 각주와 참고문헌 등을 편집하고 DOCX로 저장합니다.</li>
          </ol>
          <a href="https://www.libreoffice.org/download/download-libreoffice/" target="_blank" rel="noopener noreferrer">LibreOffice 다운로드 <ExternalLink size={15} aria-hidden="true" /></a>
          <p className="writing-privacy">이 페이지는 워드프로세서가 아닙니다. 편집과 저장은 설치된 Writer에서 이루어지며, 작성 내용은 이 사이트에 업로드되거나 자동 저장되지 않습니다. 파일을 직접 보관하고 백업하세요. 다른 워드프로세서와의 복잡한 서식 호환성은 확인이 필요합니다.</p>
        </aside>
      </div>
      <section className="writing-preview" aria-labelledby="sample-heading">
        <div className="writing-preview-header">
          <div><span className="writing-step">03 / 샘플 미리보기</span><h2 id="sample-heading">{SAMPLE_TITLE}</h2></div>
          <span className="writing-badge">7 UW 과정 자료 + 3 관련 문헌</span>
        </div>
        <p className="writing-note">영문 개념 논문 초안입니다. 개인 경험, 출판 정보와 주장에 대한 원문 근거를 제출 전에 직접 검토하세요. UW 분류는 사이트의 제공 자료 분류이며 공식 필독 목록을 뜻하지 않습니다.</p>
        <div className="writing-sources">
          {SAMPLE_SOURCE_GROUPS.map((group) => <div key={group.label}>
            <h3>{group.label}</h3>
            <ul>{group.sources.map((source) => <li key={source.label}><a href={source.url} target={source.url.startsWith('https:') ? '_blank' : undefined} rel={source.url.startsWith('https:') ? 'noopener noreferrer' : undefined}>{source.label}</a></li>)}</ul>
          </div>)}
        </div>
        <article className="writing-paper" lang="en">
          {SAMPLE_SECTIONS.map((section) => <section key={section.heading}>
            <h3>{section.heading}</h3>
            {section.paragraphs.map((text) => <p key={text}>{text}</p>)}
          </section>)}
          <section><h3>References</h3><div className="writing-references">{SAMPLE_REFERENCES.map((reference) => <p key={reference}>{reference}</p>)}</div></section>
        </article>
      </section>
    </main>
  );
}
