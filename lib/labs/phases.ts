import type { Phase } from "./types";

export const PHASES: Phase[] = [
  { no: 1, title: "Network 기본", goal: "Network 탭을 보는 법을 몸에 익힌다." },
  { no: 2, title: "Cache", goal: "브라우저 캐시, CDN 캐시, HTTP 캐시를 구분한다." },
  { no: 3, title: "Browser Rendering", goal: "렌더링 병목을 Performance 탭에서 직접 본다." },
  { no: 4, title: "React Render", goal: "Stack Trace가 아니라 React Profiler로 렌더링을 추적한다." },
  { no: 5, title: "React Effect / Data Fetching", goal: "API 중복 호출, effect loop, 요청 취소를 추적한다." },
  { no: 6, title: "Next.js Rendering", goal: "Vercel에서 Next.js 렌더링 모델을 구분한다." },
  { no: 7, title: "Performance 심화", goal: "Web Vitals를 직접 악화시키고 개선한다." },
  { no: 8, title: "Error Debugging", goal: "에러가 났을 때 어디서 멈춰야 하는지 익힌다." },
  { no: 9, title: "Observability", goal: "로컬 DevTools를 넘어 운영 관측으로 확장한다." },
  { no: 10, title: "종합 시나리오", goal: "여러 문제가 섞인 상황에서 병목을 분류한다." },
];
