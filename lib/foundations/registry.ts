import { asyncChapter } from "./async";
import { securityChapter, networkChapter } from "./security-network";
import { renderingChapter, cacheChapter, serverChapter } from "./render-cache-server";

// 보완 학습 전용 레지스트리. 기존 lib/labs의 Phase·실험과 합치지 않는다.
export const CHAPTERS = [asyncChapter, securityChapter, networkChapter, renderingChapter, cacheChapter, serverChapter];
export const LESSONS = CHAPTERS.flatMap(chapter => chapter.lessons.map(lesson => ({
  ...lesson,
  chapterSlug: chapter.slug,
  chapterTitle: chapter.title,
  href: `/foundations/${chapter.slug}/${lesson.slug}`,
  id: `${chapter.slug}/${lesson.slug}`,
})));

export function getChapter(slug: string) {
  return CHAPTERS.find(chapter => chapter.slug === slug);
}

export function getLesson(chapter: string, lesson: string) {
  return LESSONS.find(item => item.chapterSlug === chapter && item.slug === lesson);
}
