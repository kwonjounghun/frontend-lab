# frontend-lab 설계

작성일: 2026-08-30

## 목표

세운 가설을 브라우저에서 관찰 가능한 증거로 바꾸는 훈련 환경을 만든다.
포트폴리오가 아니라 실험실이다.

성공 기준은 예제 수가 아니라, 각 예제마다 다음과 같이 말할 수 있게 되는 것이다.

- "서버 응답이 느린 게 아니라 다운로드가 큽니다. TTFB는 짧고 Content Download가 깁니다."
- "React가 느린 게 아니라 API waterfall입니다. B 요청이 A 이후에 시작됩니다."
- "memo가 실패한 게 아니라 prop identity가 매번 바뀝니다."
- "브라우저 캐시가 아니라 CDN 캐시입니다. x-vercel-cache가 HIT입니다."

## 원칙

```
한 예제 = 하나의 질문 = 하나의 관찰 포인트
```

DevTools에서 참/거짓을 가릴 수 없는 크기의 주제는 예제로 만들지 않는다.

## 스택

- Next.js 15 App Router, TypeScript, pnpm
- Tailwind v4는 껍데기(레이아웃·타이포)에만 사용
- 실험 대상 DOM은 순수 CSS / 인라인 스타일.
  관찰하려는 스타일 변경이 유틸리티 클래스에 묻히면 안 되기 때문이다.
- DB 없음. 결과 기록은 localStorage

## 아키텍처

### 실험 레지스트리 (단일 소스)

`lib/labs/registry.ts`가 모든 실험의 메타데이터를 갖는다.

```ts
type Experiment = {
  id: string;
  phase: number;
  path: string;
  title: string;
  question: string;
  hypothesis: string;
  devtools: string[];
  expected: string[];
  falsifiableBy: string[];
  env: "local-ok" | "vercel-only" | "prod-build-only";
  next?: string;
};
```

홈 인덱스, 사이드바, 페이지 헤더, "다음 실험" 링크가 전부 여기서 파생된다.
실험 추가 = 레지스트리 한 항목 + 그 경로의 `page.tsx` 하나.

### 공통 골격

`components/LabLayout`이 질문 / 가설 / 실행 / 관찰 / 판단 / 결과 기록 / 다음 실험을
같은 순서로 렌더한다. 각 페이지는 "실행" 슬롯의 내용만 책임진다.

**판단(검증·반증) 섹션은 기본으로 접힌다.** 먼저 DevTools를 보고 스스로 결론을
낸 뒤 펼치게 하는 장치다. "실험 결과 해석을 미리 주지 않는다"는 원칙을 UI로
강제한다.

### 환경 배지

모든 실험이 로컬에서 검증되지는 않는다. `env` 필드로 세 가지를 구분하고,
`local-ok`가 아닌 실험에는 페이지 상단에 경고를 띄운다.

- `local-ok` — `next dev`에서도 검증 가능
- `prod-build-only` — 정적 생성, 번들 크기, source map
- `vercel-only` — `x-vercel-cache`

### API 레이어

실험 조건(지연·크기·캐시 헤더)을 만들기 위한 라우트만 둔다.
Network 탭에서 이름으로 바로 구분되도록 경로 세그먼트를 실험명과 1:1로 맞춘다
(`/api/waterfall/a`처럼).

## 범위

Phase 1~10, 실험 35개. 로드맵의 전 범위를 구현한다.
보조 페이지로 `/performance/bundle-size/static-import` 하나를 둔다
(같은 라이브러리의 정적 import 버전. First Load JS를 비교하기 위한 것이다).

## 검증 방식

`pnpm build` 통과만으로는 부족하다. 각 실험의 가설이 실제로 관찰되는지
직접 확인한다. 확인 결과가 가설과 다르면 **가설 쪽을 실측에 맞춘다.**

실제로 그런 일이 한 번 있었다. Phase 5-1에서 dev 첫 로드 측정값이 fetch 1회로
읽혀 "Strict Mode는 렌더만 두 번 한다"로 문서를 고쳤다가, 재현 측정에서 fetch
2회가 안정적으로 나와 원래 가설이 맞다는 것을 확인하고 되돌렸다. 그래서 그
실험의 반증 조건에 "dev 서버를 막 띄운 직후 첫 로드는 값이 흔들릴 수 있다"를
넣었다. 이 프로젝트에서 이런 종류의 발견은 버그가 아니라 산출물이다.

## 비범위

- 인증, DB, 결과 공유
- 예쁜 UI. 실험 화면은 오히려 단순해야 한다
- 실험 결과에 대한 해석 문구를 실행 영역에 넣는 것
