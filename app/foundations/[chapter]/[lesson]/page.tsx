import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LabLink } from "@/components/LabLink";
import { AsyncPlayground } from "@/components/foundations/AsyncPlayground";
import { LessonNotebook } from "@/components/foundations/StudyProgress";
import type { Lesson } from "@/lib/foundations/types";
import { getLesson, LESSONS } from "@/lib/foundations/registry";

const exerciseLabels: Record<Lesson["exercise"]["kind"], string> = {
  browser: "이 페이지에서 실습",
  console: "브라우저 콘솔 실습",
  devtools: "개발자 도구 관찰",
  reasoning: "주어진 상황 판단",
  project: "파일을 만들어 실행",
};

type Props = { params: Promise<{ chapter: string; lesson: string }> };
export function generateStaticParams() { return LESSONS.map(lesson => ({ chapter: lesson.chapterSlug, lesson: lesson.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = await params;
  const lesson = getLesson(path.chapter, path.lesson);
  return { title: lesson ? `${lesson.number} ${lesson.title}` : "차시를 찾을 수 없습니다", description: lesson?.goal };
}

export default async function LessonPage({ params }: Props) {
  const path = await params;
  const lesson = getLesson(path.chapter, path.lesson);
  if (!lesson) notFound();
  const index = LESSONS.findIndex(item => item.id === lesson.id);
  const previous = LESSONS[index - 1];
  const next = LESSONS[index + 1];
  const prerequisites = lesson.prerequisites.flatMap(prerequisite => {
    const target = LESSONS.find(item => item.id === prerequisite.id);
    return target ? [{ ...prerequisite, target }] : [];
  });
  const practiceLabel = lesson.exercise.kind === "reasoning" ? "상황 판단하기" : "실습하기";
  return <article className="learn-article" key={lesson.id}>
    <nav aria-label="현재 위치" className="learn-breadcrumb"><LabLink href="/foundations">전체 목차</LabLink><span>/</span><LabLink href={`/foundations/${lesson.chapterSlug}`}>{lesson.chapterTitle}</LabLink><span>/</span><span>{lesson.number}</span></nav>
    <header className="learn-lesson-hero">
      <div className="learn-actions"><span className="learn-eyebrow">{lesson.number} 차시</span><span className="learn-muted">약 {lesson.duration}분</span><span className="learn-pill">{exerciseLabels[lesson.exercise.kind]}</span></div>
      <h1>{lesson.title}</h1>
      <p className="learn-goal"><strong>학습 목표</strong>{lesson.goal}</p>
      <p className="learn-lead">{lesson.scenario}</p>
    </header>
    <section className="learn-takeaway" aria-label="이번 차시의 핵심">
      <p className="learn-eyebrow">핵심 개념</p>
      <p>{lesson.summary}</p>
    </section>
    {prerequisites.length > 0 && <aside className="learn-prerequisites" aria-label="먼저 알면 좋은 개념">
      <p>먼저 알면 좋은 개념</p>
      <ul>{prerequisites.map(({ id, reason, target }) => <li key={id}><LabLink href={target.href}>{target.number} {target.title}</LabLink><span>{reason}</span></li>)}</ul>
    </aside>}
    <details className="learn-objectives">
      <summary>이번 차시에서 확인할 것 {lesson.objectives.length}가지</summary>
      <ul>{lesson.objectives.map(item => <li key={item}>{item}</li>)}</ul>
    </details>
    <nav aria-label="차시 안에서 이동" className="learn-anchor-nav"><a href="#concepts">개념 읽기</a><a href="#practice">{practiceLabel}</a><a href="#self-check">질문으로 확인하기</a><a href="#notebook-title">메모 남기기</a></nav>
    <div id="concepts" className="learn-concepts">
      {lesson.sections.map((section, sectionIndex) => <section id={`concept-${sectionIndex + 1}`} className="learn-content-section" key={section.title}>
        <span className="learn-section-index mono">{String(sectionIndex + 1).padStart(2, "0")}</span>
        <h2>{section.title}</h2>
        {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        {section.bullets && <ul>{section.bullets.map(item => <li key={item}>{item}</li>)}</ul>}
        {section.table && <div className="learn-table-scroll" role="region" aria-label={section.table.caption} tabIndex={0}>
          <table className="learn-table">
            <caption>{section.table.caption}</caption>
            <thead><tr>{section.table.headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead>
            <tbody>{section.table.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => cellIndex === 0 ? <th scope="row" key={cellIndex}>{cell}</th> : <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>}
        {section.table && <p className="learn-table-hint">표를 좌우로 움직여 비교해 보세요.</p>}
        {section.code && <figure className="learn-code-block">
          <figcaption>{section.codeLabel ?? "코드로 확인하기"}</figcaption>
          <pre className="learn-code" tabIndex={0}><code>{section.code}</code></pre>
          {section.codeResult && <p className="learn-code-result"><strong>확인할 결과</strong>{section.codeResult}</p>}
        </figure>}
      </section>)}
    </div>
    <section id="practice" className="learn-practice">
      <p className="learn-eyebrow">{exerciseLabels[lesson.exercise.kind]}</p>
      <h2>{lesson.exercise.title}</h2>
      <p>{lesson.exercise.prompt}</p>
      <h3>준비하기</h3>
      <ul>{lesson.exercise.preparation.map(item => <li key={item}>{item}</li>)}</ul>
      <h3>순서대로 해보기</h3>
      <ol>{lesson.exercise.steps.map(step => <li key={step}>{step}</li>)}</ol>
      {lesson.playground && <div className="learn-playground"><AsyncPlayground key={lesson.id} kind={lesson.playground} /></div>}
      <div className="learn-notice learn-expected"><strong>확인할 결과</strong><p>{lesson.exercise.expected}</p></div>
      <details className="learn-disclosure"><summary>연습 해설 보기</summary><div>{lesson.exercise.answer.map(answer => <p key={answer}>{answer}</p>)}</div></details>
    </section>
    <section id="self-check" className="learn-checks"><h2>질문으로 확인해 보세요</h2><p className="learn-muted">내 말로 답해 보고 해설과 비교해 보세요. 헷갈린 부분은 다시 읽어도 좋아요.</p>{lesson.checks.map((check, checkIndex) => <details key={check.question} className="learn-disclosure"><summary><span className="mono learn-muted">{checkIndex + 1}.</span> {check.question}</summary><div><p>{check.answer}</p></div></details>)}</section>
    <LessonNotebook key={lesson.id} id={lesson.id} />
    <section className="learn-sources"><h2>공식 문서로 더 확인하기</h2><ul>{lesson.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title} <span aria-label="새 탭에서 열림">↗</span></a></li>)}</ul></section>
    <nav aria-label="이전·다음 차시" className="learn-pagination">{previous ? <LabLink href={previous.href}><span>← 이전 차시</span><strong>{previous.number} {previous.title}</strong></LabLink> : <LabLink href="/foundations"><span>← 전체 과정</span><strong>목차와 진도 보기</strong></LabLink>}{next ? <LabLink href={next.href}><span>다음 차시 →</span><strong>{next.number} {next.title}</strong></LabLink> : <LabLink href="/foundations/review"><span>선택 복습 →</span><strong>질문 8개로 복습하기</strong></LabLink>}</nav>
  </article>;
}
