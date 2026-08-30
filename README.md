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

일부 실험은 dev 모드에서 가설을 검증할 수 없다. 각 실험 상단의 배지를 본다.

| 배지 | 뜻 |
| --- | --- |
| `local OK` | `next dev`에서도 검증 가능 |
| `production build 필요` | `pnpm build && pnpm start`가 필요 |
| `Vercel 전용` | 관찰 대상이 Vercel 엣지에만 존재 |

```bash
# production build 실험용
pnpm build && pnpm start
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

## API

| 경로 | 용도 |
| --- | --- |
| `/api/delay?ms=&label=` | 지연 응답. label로 Network 필터 |
| `/api/slow-ttfb?ms=` | 오래 기다린 뒤 작은 응답 (TTFB만 김) |
| `/api/large-json?rows=` | 즉시 응답하지만 본문이 큼 (Download만 김) |
| `/api/waterfall/{a,b,c}` | 순차/병렬 비교용 |
| `/api/cache/no-store` | `cache-control: no-store` |
| `/api/cache/max-age?maxAge=` | `public, max-age=N` |
| `/api/cache/etag?v=` | ETag + 304 재검증 |
| `/api/cache/cdn?sMaxAge=` | 브라우저 저장 금지 + CDN만 저장 |
| `/api/search?q=&delay=` | race condition / abort |
| `/api/image?ms=&w=&h=` | 지연 도착 이미지 (LCP·CLS) |
| `/api/offers?slowMs=&payloadRows=` | 종합 시나리오 |
| `/api/log` | 관측 수집 엔드포인트 (서버 콘솔에만 출력) |

## 배포

Vercel에 연결하면 `/cache/vercel-cdn`의 `x-vercel-cache`를 관찰할 수 있다.
로컬에는 그 헤더가 없으므로 항상 `—`로 표시된다.

`next.config.ts`의 두 옵션은 실험 조건이다.

- `reactStrictMode: true` — Phase 5-1의 전제
- `productionBrowserSourceMaps: true` — Phase 8-2의 전제

둘 다 값을 바꿔 가며 차이를 비교하는 용도로 쓴다.

## 실측 기록

이 저장소에서 실제로 확인한 값이다. 버전이 올라가면 달라질 수 있다.
(Next 15.1.6 / React 19.0.0)

| 실험 | dev | production |
| --- | --- | --- |
| `/network/waterfall` 순차 | 1538ms | — |
| `/network/waterfall` 병렬 | 517ms | — |
| `/rendering/layout-thrashing` 섞어 쓰기 (400개) | 345ms | — |
| `/rendering/layout-thrashing` 나눠 쓰기 (400개) | 5ms | — |
| `/react-effect/duplicate-fetch` 케이스 A | render 6 / fetch 2 | render 2 / fetch 1 |
| `/next-rendering/static` document TTFB | — | 2ms (값 고정) |
| `/next-rendering/ssr` document TTFB | — | 715ms (값 매번 변경) |
| `/performance/bundle-size` First Load JS | — | 111 kB |
| `/performance/bundle-size/static-import` First Load JS | — | 136 kB |
