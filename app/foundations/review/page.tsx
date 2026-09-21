import type { Metadata } from "next";
import { LabLink } from "@/components/LabLink";

export const metadata: Metadata = { title: "질문 8개로 복습하기" };

const topics = [
  {
    title: "객체 참조와 중첩 객체의 불변 갱신",
    description: "객체를 다른 변수에 대입하면 두 변수가 같은 객체를 가리켜요. 전개 구문인 { ...prev }로 복사해도 안쪽 객체는 그대로 공유해요.",
    question: "const next = { ...prev }; next.user.name = 'Kim'을 실행하면 prev.user.name도 바뀔까요?",
    answer: "네. next.user와 prev.user가 같은 객체이기 때문이에요. const next = { ...prev, user: { ...prev.user, name: 'Kim' } }처럼 user도 복사하면 이전 값을 유지할 수 있어요. 변경하지 않는 객체까지 모두 복사할 필요는 없어요.",
  },
  {
    title: "의미 있는 HTML과 키보드 포커스",
    description: "다른 주소로 이동할 때는 a, 현재 화면에서 동작을 실행할 때는 button을 써요. 역할에 맞는 요소를 쓰면 키보드 조작과 보조 기술에 필요한 기본 동작도 함께 얻어요.",
    question: "클릭 가능한 div에 tabIndex=0만 주면 button과 같아질까요?",
    answer: "tabIndex=0은 키보드로 포커스를 옮길 수 있게 해요. 버튼이라는 의미나 Enter·Space 키로 실행하는 동작까지 만들어주지는 않아요. 기본 button을 쓰고, 포커스 표시와 버튼 이름을 확인해 보세요. 양수 tabIndex로 순서를 바꾸기보다 DOM 순서를 자연스럽게 구성하는 편이 좋아요.",
  },
  {
    title: "모달의 초기 포커스·순환·복귀",
    description: "모달이 열리면 포커스를 안으로 옮기고 배경 조작을 막아요. Tab 키로 이동할 때도 포커스가 모달 안에 머물러야 해요. 내용이 길다면 첫 버튼보다 제목이나 본문 시작에 포커스를 두는 편이 읽기 쉬울 수 있어요.",
    question: "모달을 연 버튼이 삭제됐다면 닫을 때 어디로 포커스를 돌려주나요?",
    answer: "보통은 모달을 연 버튼으로 돌아가요. 그 버튼이 없어졌다면 다음 작업을 이어갈 수 있는 요소로 옮겨요. Tab·Shift+Tab과 Escape로 직접 조작해 보면 포커스 이동을 확인할 수 있어요. aria-modal을 선언하는 것만으로는 포커스 이동이나 배경 차단이 구현되지 않아요.",
  },
  {
    title: "정적 파일과 HTML의 배포 순서",
    related: { href: "/foundations/cache-storage/http-cache", label: "5.1 HTTP 캐시에서 파일 주소와 캐시의 관계 확인하기" },
    description: "새 HTML은 새 버전의 JavaScript·CSS 주소를 참조해요. 브라우저가 그 파일을 받을 수 있게 준비한 뒤 HTML을 전환해야 해요. 내용이 달라질 때 파일명도 바뀌도록 해시를 넣으면 버전별 파일을 구분할 수 있어요.",
    question: "새 HTML부터 올리고 JS를 나중에 올리면 어떤 실패가 생길까요?",
    answer: "그 사이에 접속한 브라우저가 아직 없는 JS 파일을 요청할 수 있어요. 파일을 먼저 올리고 확인한 뒤 HTML을 전환하는 방법이 있어요. HTML과 자원을 한 배포 단위로 준비한 뒤 한 번에 전환할 수도 있어요. 여러 서버와 콘텐츠 전송 네트워크(CDN)에 반영되는 시간도 확인해야 해요.",
  },
  {
    title: "이전 파일 유지와 청크 로딩 실패 복구",
    related: { href: "/foundations/cache-storage/resource-loading", label: "5.2 자원 로딩에서 사전 로딩 실패와 재시도 살펴보기" },
    description: "청크는 필요할 때 따로 내려받는 JavaScript 파일이에요. 배포 전에 열린 탭은 이전 버전의 청크 주소를 사용할 수 있어요. 이전 파일을 곧바로 지우면 나중에 다른 화면을 열 때 파일을 찾지 못할 수 있어요.",
    question: "청크 요청 실패마다 무조건 location.reload()하면 충분할까요?",
    answer: "오프라인이라면 새로고침해도 실패가 반복될 수 있어요. 저장하지 않은 입력도 사라질 수 있고요. 이전 파일은 일정 기간 유지하고, 로딩 실패가 연결 문제인지 버전 문제인지 구분해요. 새 버전 안내와 재시도 방법을 제공하고, 자동 새로고침 횟수와 입력 보관 방법도 정해두세요.",
  },
  {
    title: "열린 탭과 롤백의 적용 범위",
    description: "롤백은 배포를 이전 버전으로 되돌리는 일이에요. 서버에서 버전을 되돌려도 이미 열린 탭의 JS는 자동으로 바뀌지 않아요. 새로 접속한 사용자와 기존 탭의 사용자가 서로 다른 코드로 같은 API를 호출할 수 있어요.",
    question: "프론트엔드 배포를 롤백하면 모든 사용자가 즉시 이전 코드를 실행하나요?",
    answer: "아니요. 이미 받은 코드와 상태는 탭에 남아 있어요. API는 동시에 사용 중인 여러 프론트 버전과 호환되어야 해요. 필요하면 현재 버전을 확인하고 사용자에게 새로고침을 안내할 수 있어요.",
  },
  {
    title: "API 호환성과 단계적 배포",
    description: "API를 바꿀 때는 이전 프론트 버전도 한동안 사용할 수 있게 해요. 새 필드를 먼저 추가하고 새 클라이언트를 배포한 뒤, 이전 필드의 사용량을 확인해 제거하는 순서예요. 이전 프론트로 롤백해도 동작하는지 함께 확인해요.",
    question: "필드 이름을 old에서 new로 한 번에 바꿔도 프론트를 같이 배포하면 안전할까요?",
    answer: "열린 탭과 캐시 때문에 모든 사용자가 동시에 전환되지는 않아요. 일정 기간 두 필드를 지원하고 이전 버전의 사용량을 확인하는 편이 안전해요. 저장하는 값의 의미까지 바뀌었다면 이름 두 개를 지원하는 것만으로는 부족해요. API 버전을 나누거나 값 변환이 필요할 수 있어요.",
  },
  {
    title: "이미지 영역과 레이아웃 이동",
    related: { href: "/foundations/rendering/rendering-pipeline", label: "4.1 렌더링 파이프라인에서 레이아웃 계산 복습하기" },
    description: "이미지에 width·height 속성이나 aspect-ratio를 지정하면 파일이 도착하기 전에도 자리를 잡아둘 수 있어요. 이렇게 하면 아래 콘텐츠가 갑자기 밀리는 일을 줄여요. 반응형 화면에서도 예약한 비율과 실제 이미지 비율이 맞는지 확인해요.",
    question: "loading=lazy를 붙이면 이미지 때문에 생기는 레이아웃 이동도 해결되나요?",
    answer: "lazy는 이미지를 언제 요청할지 정하는 설정이에요. 레이아웃 이동을 줄이려면 이미지 공간도 미리 확보해야 해요. 첫 화면의 핵심 이미지까지 늦게 요청하면 가장 큰 콘텐츠가 보이는 시점인 LCP(Largest Contentful Paint)도 늦어질 수 있어요.",
  },
];

export default function ReviewPage() {
  return <article className="learn-article">
    <LabLink href="/foundations" className="learn-back-link">← 전체 목차</LabLink>
    <header className="learn-chapter-hero"><p className="learn-eyebrow">07 / 선택 복습</p><h1>질문 8개로 복습하기</h1><p className="learn-lead">문답에서 비교적 잘 설명했던 주제들이에요. 구현까지 모두 검증한 것은 아니니, 필요한 항목을 골라 다시 확인해 보세요.</p></header>
    <div className="learn-notice"><p>이 복습은 25개 차시의 진도에 포함되지 않아요. 1~6장 학습 후 돌아와도 좋아요.</p></div>
    {topics.map((topic, index) => <section className="learn-review-item" key={topic.title}><p className="learn-eyebrow">복습 {String(index + 1).padStart(2, "0")}</p><h2 className="mt-2">{topic.title}</h2><p>{topic.question}</p><details className="learn-disclosure"><summary>설명과 예시 보기</summary><div><p>{topic.description}</p><p>{topic.answer}</p>{topic.related && <p><LabLink className="learn-related-link" href={topic.related.href}>{topic.related.label} →</LabLink></p>}</div></details></section>)}
    <section className="learn-sources"><h2>더 확인할 문서</h2><ul><li><a href="https://react.dev/learn/updating-objects-in-state" target="_blank" rel="noreferrer">React · Updating objects in state ↗</a></li><li><a href="https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/" target="_blank" rel="noreferrer">WAI-ARIA · Modal dialog pattern ↗</a></li><li><a href="https://web.dev/articles/optimize-cls" target="_blank" rel="noreferrer">web.dev · Optimize Cumulative Layout Shift ↗</a></li></ul></section>
    <footer className="learn-footer"><LabLink href="/foundations" className="learn-button-secondary">전체 목차로 돌아가기 →</LabLink></footer>
  </article>;
}
