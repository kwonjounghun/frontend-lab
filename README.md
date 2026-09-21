# frontend-lab

브라우저·React·Network·배포 환경을 검증하는 실험실이다.
포트폴리오가 1순위가 아니다. 목표는 하나다.

> 내가 세운 가설을 브라우저에서 관찰 가능한 증거로 바꾸는 능력

## 원칙

```
한 예제 = 하나의 질문 = 하나의 관찰 포인트
```

"캐시 공부" 같은 덩어리는 예제가 되지 못한다. DevTools에서 참/거짓을 가릴 수
있는 크기까지 쪼갠 것만 예제로 둔다.

## 실행

```bash
pnpm install
pnpm dev
```

회귀 검증은 Node.js 22.6 이상에서 실행한다.

```bash
pnpm test
pnpm typecheck
pnpm build
```

테스트는 렌더 계측의 초기 HTML, ETag 버전 재검증, CLS 시간 구간 집계,
Web Vitals 중복 수집과 버전 태그 보존을 확인한다. DevTools 관찰도 함께 수행한다.

일부 실험은 dev 모드에서 가설을 검증할 수 없다. 각 실험 상단의 배지를 본다.

| 배지 | 뜻 |
| --- | --- |
| `local OK` | `next dev`에서도 검증 가능 |
| `production build 필요` | `pnpm build && pnpm start`가 필요 |
| `Vercel 전용` | 관찰 대상이 Vercel 엣지에만 존재 |

```bash
# production build 실험용
pnpm build && pnpm start

# 번들 구성을 청크 단위로 볼 때 (.next/diagnostics/analyze/index.html)
pnpm analyze
```

`/scenario/prod-only-error`는 환경 변수를 쓴다.

```bash
cp .env.example .env.local
```

## 페이지 골격

모든 실험 페이지가 같은 순서를 따른다.

```
질문      이 예제에서 확인하려는 것은 무엇인가
가설      내 예상은 무엇인가
실행      버튼 또는 입력값
관찰      DevTools 어디를 볼 것인가
판단      검증 조건 / 반증 조건   ← 기본으로 접혀 있다
결과 기록  관찰한 것을 그대로 적는다 (localStorage)
```

판단 섹션이 접혀 있는 것은 의도다. DevTools를 먼저 보고 스스로 결론을 낸 뒤에
펼친다.

## 구조

### 별도 과정: 프론트엔드 역량 보완 학습

홈의 **프론트엔드 역량 보완 학습** 카드 또는 `/foundations`에서 진입한다.
기존 Phase와 합치지 않고 전용 내비게이션·목차·진도로 구성했다.

- 비동기 6차시, 보안 6차시, 네트워크 3차시, 렌더링 4차시,
  캐시·저장소 4차시, 서버 동시성 2차시: 총 25차시
- 각 차시: 학습 목표·상황 → 핵심 개념·선행 차시 → 설명·예제 → 준비·절차·관찰 결과 → 접힌 해설·자기 점검 → 메모
- 이벤트 루프·경쟁 상태·Promise 공유는 브라우저에서 직접 실행한다.
  경쟁 상태와 Promise 공유의 네트워크는 타이머로 재현한 모의 작업이다.
  나머지 차시는 명시한 환경에서 코드 또는 사고 실습을 수행한다.
- `/foundations/review`: 우선순위가 낮은 8개 영역의 선택 복습
- 메모는 저장 버튼으로 보관하며 완료 버튼도 현재 메모를 함께 저장한다.
  `frontend-lab:foundations:v1:<chapter>/<lesson>` 키를 사용하여 기존
  `frontend-lab:result:*` 기록과 분리한다. 저장소가 막히면 현재 탭에서만 유지한다.
- 완료는 학습자가 직접 표시한 진도이며 자동 숙련도 평가가 아니다.

콘텐츠는 `lib/foundations/`, 화면은 `app/foundations/`,
실행 실습과 기록 UI는 `components/foundations/`에 둔다.
기존 실험 레지스트리와 API는 재사용하거나 수정하지 않는다.

본문과 화면 안내의 편집 기준은 [글쓰기 점검 기록](docs/foundations-writing-review.md)에 정리했다.
토스 기술 글쓰기 가이드를 기준으로 학습 목표·선행 개념·실행 환경·관찰 기준을 제공한다.
새 차시는 `goal`에 학습 후 할 수 있는 행동, `scenario`에 실제 문제,
`summary`에 핵심 답을 쓴다. 연습 방식과 준비 사항·절차·확인할 결과도 명시한다.

### 기존 실험실

```
lib/labs/registry.ts    모든 실험의 단일 소스 (질문·가설·관찰 위치·검증·반증)
lib/labs/phases.ts      Phase 목록
components/LabLayout    공통 골격
components/HttpProbe    같은 URL을 반복 호출하고 응답 헤더를 표로 쌓는다
app/api/*               실험 조건을 만들기 위한 API (지연·크기·캐시 헤더)
```

실험을 추가하려면 `registry.ts`에 한 항목을 더하고, 그 `path`에 `page.tsx`
하나를 만들면 된다. 홈 인덱스, 사이드바, "다음 실험" 링크는 전부 레지스트리에서
파생된다.

실험 대상 DOM에는 유틸리티 클래스를 쓰지 않는다. 관찰하려는 스타일 변경이 다른
규칙에 묻히면 안 되기 때문에, 실험용 스타일은 `app/globals.css`에 순수 CSS로만
둔다.

## 측정 조건

- render 숫자는 현재 마운트의 컴포넌트 함수 호출 횟수다. React 커밋 수와 다르다.
  숫자는 표시용 DOM만 갱신하고, 측정 대상 state를 바꿔 추가 렌더를 만들지 않는다.
- 성능·관측 실험 링크는 새 문서를 연다. 그 외 링크도 prefetch를 꺼 두어 다른
  실험의 JS가 Network와 Coverage 결과에 섞이지 않게 한다.
- LCP는 `?image=on`(기본)과 `?image=off`로 조건을 정한 뒤 새 문서를 연다.
  이미지가 도착할 때까지 클릭·스크롤하지 않는다. PNG 표본은
  `node scripts/generate-lcp-fixture.mjs`로 재생성할 수 있다.
- CLS는 이동 간격 1초 미만·전체 길이 5초 미만인 구간별 합계 중 최대값이다.
  양쪽 이미지 비교군은 하나의 문서 CLS에 함께 포함된다.
- Web Vitals 수집기는 문서당 한 번 등록하며, React 화면은 구독만 한다.
  route 태그는 문서가 시작된 경로다. 버전 비교는 `?version=A/B`로 조건을
  고정하고 새 문서마다 표본을 만든다. 이전 문서의 값에는 이전 버전이 유지된다.

## API

| 경로 | 용도 |
| --- | --- |
| `/api/delay?ms=&label=` | 지연 응답. label로 Network 필터 |
| `/api/slow-ttfb?ms=` | 오래 기다린 뒤 작은 응답 (TTFB만 김) |
| `/api/large-json?rows=` | 즉시 응답하지만 본문이 큼 (Download만 김) |
| `/api/waterfall/{a,b,c}` | 순차/병렬 비교용 |
| `/api/cache/no-store` | `cache-control: no-store` |
| `/api/cache/max-age?maxAge=` | `public, max-age=N` |
| `/api/cache/etag` | 같은 URL의 ETag + 304 재검증 |
| `POST /api/cache/etag/version` | 실험 쿠키의 리소스 버전 변경 (GET 캐시 키 유지) |
| `/api/cache/cdn?sMaxAge=` | 브라우저 즉시 만료 + CDN 유효 기간 |
| `/api/search?q=&delay=` | race condition / abort |
| `/api/image?ms=&w=&h=` | 지연 도착 SVG (CLS), `pattern=noise`는 고정 900×420 PNG (LCP) |
| `/api/offers?slowMs=&payloadRows=` | 종합 시나리오 |
| `/api/log` | 관측 수집 엔드포인트 (서버 콘솔에만 출력) |

## 배포

Vercel에 연결하면 `/cache/vercel-cdn`의 `x-vercel-cache`를 관찰할 수 있다.
로컬에는 그 헤더가 없으므로 항상 `—`로 표시된다.

`next.config.ts`의 두 옵션은 실험 조건이다.

- `reactStrictMode: true` — Phase 5-1의 전제
- `productionBrowserSourceMaps: true` — Phase 8-2의 전제

둘 다 값을 바꿔 가며 차이를 비교하는 용도로 쓴다. `productionBrowserSourceMaps`는
Next 16 / Turbopack에서도 그대로 동작한다. true면 `.next/static/chunks`에 `.js.map`이
남고 각 청크 끝에 `sourceMappingURL`이 붙는다. false면 둘 다 0이다.

Next 16부터는 `next build`도 Turbopack을 쓴다. 압축된 이름과 청크 파일명이
webpack 때와 다르므로, webpack 기준과 비교하고 싶으면 한 번 더 빌드한다.

```bash
pnpm build --webpack   # ▲ Next.js 16.3.3 (webpack)
```

## 실측 기록

이 저장소에서 실제로 확인한 값이다. 버전이 올라가면 달라진다.

**Next 15.1.6 → 16.3.3 / React 19.0.0 → 19.2.8로 올리면서 아래 표의 대부분이
무효가 됐다.** 기본 번들러가 Turbopack으로 바뀌었고, `next build` 출력 라우트
표에서 Size / First Load JS 컬럼이 사라졌기 때문이다 (`--webpack`으로 빌드해도
컬럼은 없다). 다시 잰 것만 갱신하고, 나머지는 재측정 대상으로 남겨 둔다.

| 실험 | dev | production | 기준 |
| --- | --- | --- | --- |
| `/network/waterfall` 순차 | 재측정 필요 (구: 1538ms) | — | 15.1.6 |
| `/network/waterfall` 병렬 | 재측정 필요 (구: 517ms) | — | 15.1.6 |
| `/rendering/layout-thrashing` 섞어 쓰기 (400개) | 재측정 필요 (구: 345ms) | — | 15.1.6 |
| `/rendering/layout-thrashing` 나눠 쓰기 (400개) | 재측정 필요 (구: 5ms) | — | 15.1.6 |
| `/react-effect/duplicate-fetch` 케이스 A | 재측정 필요 (구: render 6 / fetch 2) | 재측정 필요 (구: render 2 / fetch 1) | 15.1.6 |
| `/next-rendering/static` document TTFB | — | 재측정 필요 (구: 2ms, 값 고정) | 15.1.6 |
| `/next-rendering/ssr` document TTFB | — | 재측정 필요 (구: 715ms, 값 매번 변경) | 15.1.6 |
| `/performance/bundle-size` 첫 로드 JS | — | 565.1 kB raw / 174.1 kB gzip (8 청크) | 16.3.3 |
| `/performance/bundle-size/static-import` 첫 로드 JS | — | 631.9 kB raw / 197.9 kB gzip (9 청크) | 16.3.3 |
| 두 페이지 차이 (= lodash) | — | 66.8 kB raw / 23.8 kB gzip | 16.3.3 |

번들 크기는 더 이상 build 출력에서 읽을 수 없으므로 재는 방법을 적어 둔다.
위 값은 **해당 라우트의 프리렌더 HTML이 참조하는 `/_next/static/**.js`를 전부
합산**한 것이다. Next 15의 First Load JS 컬럼과는 집계 기준이 달라 절대값을
그대로 비교하면 안 된다.

비교 가능한 것은 **두 페이지의 차이**다. 15.1.6에서 136 − 111 = 25 kB,
16.3.3에서 23.8 kB(gzip). import 방식 하나만 바꿨을 때 lodash 한 개가
첫 로드에 들어오고 나가는 크기는 버전이 올라가도 그대로다. 이 실험이
확인하려던 것은 절대 크기가 아니라 이 차이였다.

### 2026-09-07 회귀 확인

Next 16.3.3 / React 19.2.8, webpack으로 빌드한 로컬 실행에서 확인했다.
시간은 이 실행의 표본이며 다른 장비의 합격 기준으로 사용하지 않는다.

| 실험 | 관측 |
| --- | --- |
| memo (dev) | hydration 오류 없음. 부모 클릭 후 primitive 호출 2 유지, 객체/콜백 자식 4 |
| duplicate-fetch-render (production) | 입력 없이 fetch 1 / 부모 호출 2에서 멈춤 |
| useMemo (production) | on 상태의 무관한 변경 0.00ms, off 전환 계산 4.70ms; memo 자식 호출 1 유지 |
| LCP (production) | 텍스트 84ms → 지연 이미지 1276ms로 후보 교체 |
| Web Vitals (dev) | LCP/FCP/TTFB/CLS/INP마다 하나의 metric id, 초기 보고 각 1회 |
| 버전 비교 (production) | A 252ms / B 2560ms; A→B 전환 때 A 표본 태그 유지 |
| ETag (production HTTP) | 동일 GET URL에서 200 → 304 → 버전 POST → 200 → 304 |
| hydration 비교 (production) | 최종 텍스트: 일반 client / suppress server / effect client |
| Error Boundary (production) | render throw → fallback → 초기화 → 정상 렌더 복귀 |

CLS 구간 경계, 중복 수집, 버전·표본 보존은 `pnpm test`로 추가 검증한다.
