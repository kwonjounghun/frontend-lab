import { LabLink } from "@/components/LabLink";
import { CompletionMark, ProgressOverview } from "@/components/foundations/StudyProgress";
import { CHAPTERS, LESSONS } from "@/lib/foundations/registry";

export default function FoundationsHome() {
  return <div>
    <header className="learn-hero">
      <div className="learn-hero-top"><span className="learn-eyebrow">개념부터 구현까지</span><span className="learn-pill">기존 실험실과 별도 과정</span></div>
      <h1>프론트엔드<br /><span>역량 보완 학습</span></h1>
      <p className="learn-lead">느린 응답이 최신 화면을 덮어쓰는 이유부터 저장을 재시도하는 조건까지, 구현할 때 헷갈리는 개념을 코드와 연습 문제로 확인해요.</p>
      <div className="learn-stats"><span><strong>6</strong> 학습 영역</span><span><strong>{LESSONS.length}</strong> 차시</span><span><strong>3</strong> 브라우저 실습</span><span><strong>8</strong> 복습 주제</span></div>
    </header>

    <div className="learn-intro-grid">
      <ProgressOverview lessons={LESSONS.map(({ id, href, title, number }) => ({ id, href, title, number }))} />
      <section className="learn-guide">
        <h2>이렇게 학습해 보세요</h2>
        <ol><li><span>01</span><div><strong>목표와 개념 읽기</strong><p>해결할 문제와 먼저 알아둘 개념을 살펴봐요.</p></div></li><li><span>02</span><div><strong>예상하고 확인하기</strong><p>준비 사항을 확인하고, 코드나 주어진 자료로 예측을 검토해요.</p></div></li><li><span>03</span><div><strong>내 말로 설명하기</strong><p>관찰한 결과를 해설과 비교하고 헷갈린 부분을 기록해요.</p></div></li></ol>
      </section>
    </div>

    <div className="learn-notice"><strong>함수·조건문·배열을 사용해 본 분을 위한 과정이에요</strong><p>JavaScript 문법을 처음부터 설명하지는 않아요. 차시마다 필요한 선행 개념과 실습 환경을 안내해요. React 차시에서는 컴포넌트와 상태의 기본 사용법을 알고 있다고 가정해요.</p></div>
    <details className="learn-disclosure"><summary>실습 환경과 과정 선정 기준</summary><div><p>페이지 안에서 실행하는 실습은 별도 설치가 필요 없어요. 다른 실습은 브라우저 콘솔·개발자 도구·직접 만든 HTML 파일을 사용해요. 주어진 상황을 판단하는 연습은 서버나 데이터베이스를 준비하지 않아도 풀 수 있어요.</p><p>기술 문답에서 더 확인할 개념을 모았어요. 이미 아는 내용도 포함돼 있어요. 이벤트 루프는 아직 코드 평가를 하지 않아, 실습으로 이해도를 확인할 수 있게 구성했어요.</p></div></details>

    <section aria-labelledby="curriculum-heading" className="learn-curriculum">
      <div className="learn-section-heading"><div><h2 id="curriculum-heading">필요한 차시를 골라보세요</h2><p className="learn-muted mt-2">처음이라면 1장부터 시작해 보세요. 익숙한 내용은 건너뛰어도 괜찮아요.</p></div></div>
      <div className="learn-chapters">
        {CHAPTERS.map(chapter => <section key={chapter.slug} id={chapter.slug} className="learn-chapter-card">
          <div className="learn-chapter-heading"><span className="learn-chapter-number mono">{String(chapter.number).padStart(2, "0")}</span><div><div className="learn-actions"><h3><LabLink href={`/foundations/${chapter.slug}`}>{chapter.title}</LabLink></h3><span className={chapter.number === 1 ? "learn-pill" : "learn-pill is-subtle"}>{chapter.priority}</span></div><p>{chapter.description}</p></div></div>
          <ul className="learn-lesson-list">{chapter.lessons.map(lesson => <li key={lesson.slug}><LabLink href={`/foundations/${chapter.slug}/${lesson.slug}`} className="learn-lesson-link"><span className="mono learn-muted">{lesson.number}</span><span className="learn-lesson-title">{lesson.title}{lesson.playground && <span className="learn-inline-tag">여기서 실행</span>}</span><CompletionMark id={`${chapter.slug}/${lesson.slug}`} /><span aria-hidden="true" className="learn-row-arrow">→</span></LabLink></li>)}</ul>
        </section>)}
      </div>
    </section>

    <LabLink href="/foundations/review" className="learn-review-card"><span className="mono learn-muted">07 / 선택 복습</span><h2>질문 8개로 복습하기 <span aria-hidden="true">→</span></h2><p>객체 참조·접근성·배포·이미지 배치를 다시 확인하고 싶을 때 살펴보세요.</p></LabLink>
  </div>;
}
