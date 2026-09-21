"use client";

import { usePathname } from "next/navigation";
import { LabLink } from "./LabLink";

type ChapterLink = { slug: string; title: string; number: number };

export function AppShell({ children, labNavigation, chapters }: {
  children: React.ReactNode;
  labNavigation: React.ReactNode;
  chapters: ChapterLink[];
}) {
  const pathname = usePathname();
  const isLearning = pathname === "/foundations" || pathname.startsWith("/foundations/");

  const learningNavigation = (
    <nav aria-label="역량 보완 학습 목차" className="learn-navigation">
      <a href="/" className="learn-back-link">← 기존 실험실</a>
      <LabLink href="/foundations" className="learn-brand">frontend-lab<span>역량 보완 학습</span></LabLink>
      <div className="learn-nav-rule" />
      <LabLink href="/foundations" className={pathname === "/foundations" ? "learn-nav-link is-current" : "learn-nav-link"}>전체 목차와 진도</LabLink>
      <p className="learn-eyebrow mt-7 mb-2">학습 영역</p>
      {chapters.map(chapter => (
        <LabLink key={chapter.slug} href={`/foundations/${chapter.slug}`} className={pathname.startsWith(`/foundations/${chapter.slug}`) ? "learn-nav-link is-current" : "learn-nav-link"}>
          <span className="mono learn-nav-number">{String(chapter.number).padStart(2, "0")}</span><span>{chapter.title}</span>
        </LabLink>
      ))}
      <div className="learn-nav-rule" />
      <LabLink href="/foundations/review" className={pathname === "/foundations/review" ? "learn-nav-link is-current" : "learn-nav-link"}><span className="mono learn-nav-number">07</span><span>질문 8개로 복습하기</span></LabLink>
    </nav>
  );

  return (
    <div className={isLearning ? "learn-shell" : "mx-auto max-w-[1400px] px-6 py-6"}>
      <a href="#main-content" className="skip-to-content">본문으로 건너뛰기</a>
      <div className={isLearning ? "learn-shell-inner" : "flex gap-8"}>
        <aside className={isLearning ? "learn-sidebar" : "sticky top-6 hidden h-[calc(100vh-3rem)] w-72 shrink-0 overflow-y-auto lg:block"}>
          {isLearning ? learningNavigation : <><a href="/foundations" className="mb-5 block rounded border border-[var(--line)] px-3 py-3 text-sm text-[var(--accent)] hover:bg-[var(--panel)]">별도 과정 · 역량 보완 학습 ↗</a>{labNavigation}</>}
        </aside>
        <div className={isLearning ? "learn-main-wrap" : "min-w-0 flex-1"}>
          {isLearning ? (
            <details className="learn-mobile-navigation" key={pathname}>
              <summary>역량 보완 학습 <span className="learn-menu-open">목차 열기</span><span className="learn-menu-close">목차 닫기</span></summary>
              {learningNavigation}
            </details>
          ) : <div className="mb-6 flex gap-4 text-sm lg:hidden"><LabLink href="/">실험실 홈</LabLink><a href="/foundations" className="text-[var(--accent)]">역량 보완 학습 ↗</a></div>}
          <main id="main-content" className={isLearning ? "learn-main" : "min-w-0 pb-24"}>{children}</main>
        </div>
      </div>
    </div>
  );
}
