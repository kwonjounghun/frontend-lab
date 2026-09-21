import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LabLink } from "@/components/LabLink";
import { CompletionMark, ProgressOverview } from "@/components/foundations/StudyProgress";
import { CHAPTERS, getChapter, LESSONS } from "@/lib/foundations/registry";

type Props = { params: Promise<{ chapter: string }> };
export function generateStaticParams() { return CHAPTERS.map(chapter => ({ chapter: chapter.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const chapter = getChapter((await params).chapter);
  return { title: chapter?.title ?? "차시를 찾을 수 없습니다" };
}

export default async function ChapterPage({ params }: Props) {
  const chapter = getChapter((await params).chapter);
  if (!chapter) notFound();
  const lessons = LESSONS.filter(lesson => lesson.chapterSlug === chapter.slug);
  return <div>
    <LabLink href="/foundations" className="learn-back-link">← 전체 목차</LabLink>
    <header className="learn-chapter-hero"><div className="learn-actions"><span className="learn-eyebrow">{chapter.number}장</span><span className="learn-pill">{chapter.priority}</span></div><h1>{chapter.title}</h1><p className="learn-lead">{chapter.description}</p><p className="learn-muted">{lessons.length}개 차시 · 예상 학습 시간 {lessons.reduce((sum, lesson) => sum + lesson.duration, 0)}분 · 실습 속도에 따라 달라요.</p></header>
    <ProgressOverview lessons={lessons.map(({ id, href, title, number }) => ({ id, href, title, number }))} />
    <div className="learn-chapter-lessons">{lessons.map(lesson => <LabLink key={lesson.id} href={lesson.href} className="learn-chapter-lesson"><div className="learn-actions"><span className="learn-eyebrow">{lesson.number} 차시</span><CompletionMark id={lesson.id} /></div><h2>{lesson.title}<span aria-hidden="true"> →</span></h2><p>{lesson.goal}</p><div className="learn-actions learn-fine-print"><span>약 {lesson.duration}분</span>{lesson.playground && <span className="learn-inline-tag">이 페이지에서 실습</span>}</div></LabLink>)}</div>
  </div>;
}
