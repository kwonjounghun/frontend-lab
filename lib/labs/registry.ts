import type { Experiment } from "./types";

/**
 * 모든 실험의 단일 소스.
 * 홈 인덱스, 사이드바, 각 페이지 헤더, "다음 실험" 링크가 전부 여기서 파생된다.
 * 실험을 추가하려면 여기 한 항목 + 해당 경로의 page.tsx 하나를 만들면 된다.
 */
export const EXPERIMENTS: Experiment[] = [
  // ── Phase 1. Network 기본 ────────────────────────────────────────────────
  {
    id: "network-initiator",
    phase: 1,
    path: "/network/initiator",
    title: "요청을 누가 보냈는가",
    question: "이 API 요청은 어떤 코드에서 시작됐는가?",
    hypothesis:
      "Network 탭 Initiator 열에 요청을 시작한 파일과 줄이 남는다. XHR/fetch breakpoint를 걸면 요청 직전에 실행이 멈추고 Call Stack에서 호출 경로를 되짚을 수 있다.",
    devtools: [
      "Network → Initiator 열 (hover 시 호출 스택 팝오버)",
      "Sources → XHR/fetch Breakpoints → Add breakpoint: /api/delay",
      "Sources → Call Stack, Scope",
    ],
    expected: [
      "Initiator에 익명 함수가 아니라 요청을 만든 코드 위치가 표시된다",
      "fetch breakpoint가 걸리면 요청 전송 전에 실행이 멈춘다",
      "Call Stack을 위로 따라가면 클릭 이벤트 핸들러까지 도달한다",
    ],
    falsifiableBy: [
      "Initiator가 번들된 벤더 청크만 가리켜 원래 코드 위치를 알 수 없다면, source map 적용 여부를 먼저 확인한다",
      "breakpoint가 안 걸리면 URL 패턴이 요청 URL과 실제로 일치하는지 확인한다",
    ],
    env: "local-ok",
    next: "network-timing",
  },
  {
    id: "network-timing",
    phase: 1,
    path: "/network/timing",
    title: "TTFB와 Download 구분",
    question: "느린 요청은 서버가 느린 것인가, 응답 크기가 큰 것인가?",
    hypothesis:
      "slow-ttfb는 Waiting for server response가 길고 Content Download가 짧다. large-json은 그 반대다. 둘 다 '느리다'고 느껴지지만 Timing 탭에서는 다른 구간이 길다.",
    devtools: [
      "Network → 요청 클릭 → Timing 탭",
      "Waiting for server response (TTFB)",
      "Content Download",
      "Network → Size 열",
    ],
    expected: [
      "slow-ttfb: Waiting ≈ 2000ms, Content Download는 수 ms, Size는 작다",
      "large-json: Waiting은 짧고 Content Download와 Size가 크다",
      "두 요청의 총 시간이 비슷해도 긴 구간이 서로 다르다",
    ],
    falsifiableBy: [
      "large-json의 Content Download가 무시할 만큼 짧다면 localhost 대역폭 때문이다. Network throttling(Fast 4G)을 켜고 다시 본다",
      "gzip 때문에 Size가 예상보다 작다면 Response Headers의 content-encoding을 확인한다",
    ],
    env: "local-ok",
    next: "network-waterfall",
  },
  {
    id: "network-waterfall",
    phase: 1,
    path: "/network/waterfall",
    title: "Waterfall",
    question: "순차 호출과 병렬 호출은 Network Waterfall에서 어떻게 다르게 보이는가?",
    hypothesis:
      "순차 호출은 A가 끝난 뒤 B가 시작되고, B가 끝난 뒤 C가 시작된다. 병렬 호출은 A/B/C가 거의 같은 시점에 시작된다.",
    devtools: [
      "Network → Waterfall 열",
      "Preserve log 켜기",
      "각 요청의 시작 시점(막대 왼쪽 끝)",
      "하단 상태바의 Finish 시간",
    ],
    expected: [
      "순차 호출 총 시간 ≈ 1500ms (500ms × 3)",
      "병렬 호출 총 시간 ≈ 500ms",
      "병렬 호출의 세 막대는 거의 같은 x좌표에서 시작한다",
    ],
    falsifiableBy: [
      "병렬인데도 막대가 계단식으로 밀린다면 브라우저의 호스트당 동시 연결 제한(HTTP/1.1에서 6개)을 의심한다",
      "순차 호출이 1500ms보다 훨씬 짧다면 await가 실제로 순서대로 걸려 있는지 코드를 다시 본다",
    ],
    env: "local-ok",
    next: "cache-no-store",
  },

  // ── Phase 2. Cache ──────────────────────────────────────────────────────
  {
    id: "cache-no-store",
    phase: 2,
    path: "/cache/no-store",
    title: "no-store",
    question: "Cache-Control: no-store는 새로고침할 때 어떤 차이를 만드는가?",
    hypothesis:
      "no-store가 붙은 응답은 브라우저가 저장하지 않는다. 몇 번을 다시 요청해도 매번 서버까지 가고, 서버가 만든 값이 매번 바뀐다.",
    devtools: [
      "Network → Response Headers → cache-control",
      "Network → Size 열 (disk cache / memory cache 표기 여부)",
      "Network → Status 열",
      "Network 상단 Disable cache 체크박스 on/off 비교",
    ],
    expected: [
      "요청할 때마다 Size 열에 실제 바이트 수가 찍힌다 (from disk cache가 아니다)",
      "응답 body의 서버 생성 값이 매번 달라진다",
      "Disable cache를 꺼도 결과가 같다",
    ],
    falsifiableBy: [
      "Size에 (from memory cache)가 뜬다면 no-store 헤더가 실제로 응답에 실렸는지 Response Headers에서 확인한다",
      "값이 그대로면 fetch 자체가 나가지 않았거나 Next.js 데이터 캐시가 개입한 것이다",
    ],
    env: "local-ok",
    next: "cache-max-age",
  },
  {
    id: "cache-max-age",
    phase: 2,
    path: "/cache/max-age",
    title: "max-age",
    question: "max-age가 있으면 브라우저는 두 번째 요청을 어떻게 처리하는가?",
    hypothesis:
      "max-age 안에서는 브라우저가 서버에 묻지 않고 저장된 응답을 그대로 쓴다. 두 번째 요청은 네트워크를 타지 않으므로 서버가 만든 값이 그대로다.",
    devtools: [
      "Network → Size 열 → (from memory cache) / (from disk cache)",
      "Network → Status 열 → 200",
      "Network → Timing (캐시 히트면 구간이 거의 비어 있다)",
      "Disable cache 체크박스를 켜고 다시 비교",
    ],
    expected: [
      "첫 요청은 실제 바이트, 두 번째 요청은 (from memory cache) 또는 (from disk cache)",
      "캐시 히트인 요청은 응답 body의 서버 생성 값이 첫 요청과 동일하다",
      "Disable cache를 켜면 매번 서버로 간다",
    ],
    falsifiableBy: [
      "매번 서버로 간다면 요청에 cache: 'no-store' 옵션이 붙었거나 URL에 캐시 버스터가 붙어 있는지 확인한다",
      "새로고침(F5)으로는 재검증이 일어날 수 있다. 캐시 히트를 보려면 페이지 내 버튼으로 다시 요청한다",
    ],
    env: "local-ok",
    next: "cache-etag",
  },
  {
    id: "cache-etag",
    phase: 2,
    path: "/cache/etag",
    title: "ETag / 304",
    question: "ETag가 있으면 304 응답은 어떻게 발생하는가?",
    hypothesis:
      "브라우저가 저장된 응답의 ETag를 If-None-Match로 실어 보내고, 서버가 같으면 body 없이 304만 돌려준다. 요청은 나가지만 전송량은 거의 0이다.",
    devtools: [
      "Network → Request Headers → if-none-match",
      "Network → Response Headers → etag",
      "Network → Status 열 → 304",
      "Network → Size 열 (헤더만큼의 작은 값)",
    ],
    expected: [
      "두 번째 요청의 Request Headers에 if-none-match가 실린다",
      "내용이 그대로면 Network에서 Status 304, 전송 본문 0B. fetch 결과 표는 저장된 200 응답과 기존 본문을 보여준다",
      "같은 GET URL을 유지한 채 내용 버전을 바꾸면 이전 If-None-Match와 새 ETag가 달라져 Network에서 200으로 돌아온다",
    ],
    falsifiableBy: [
      "if-none-match가 안 실린다면 첫 응답에 저장을 허용하는 cache-control이 있는지 확인한다 (no-store면 재검증 자체가 없다)",
      "표의 fetch status가 200인 것은 정상이다. Network도 항상 200이면 Disable cache를 끄고 if-none-match와 응답 ETag를 비교한다",
    ],
    env: "local-ok",
    next: "cache-vercel-cdn",
  },
  {
    id: "cache-vercel-cdn",
    phase: 2,
    path: "/cache/vercel-cdn",
    title: "Vercel CDN Cache",
    question: "Vercel CDN cache는 browser cache와 어떻게 다른가?",
    hypothesis:
      "브라우저 캐시는 내 브라우저 안에만 있고, CDN 캐시는 엣지에 있어 다른 사용자와 공유된다. 브라우저 캐시를 비워도 CDN은 여전히 HIT을 낸다.",
    devtools: [
      "Network → Response Headers → x-vercel-cache (MISS / HIT / STALE)",
      "Network → Response Headers → age",
      "서버 /api/cache/cdn 코드의 s-maxage 설정과 브라우저 Response Headers의 cache-control 비교",
      "Disable cache를 끄고 페이지 내 같은 URL 요청 버튼으로 x-vercel-cache 관찰",
    ],
    expected: [
      "첫 요청 x-vercel-cache: MISS, 이후 요청 HIT",
      "HIT일 때 age가 0보다 크고 점점 증가한다",
      "브라우저가 매번 재검증해도 CDN에서 HIT을 낼 수 있다. s-maxage는 Vercel이 소비하므로 브라우저 응답에서 빠질 수 있다",
    ],
    falsifiableBy: [
      "로컬(next dev)에는 x-vercel-cache 헤더 자체가 없다. 이 실험은 배포 URL에서만 유효하다",
      "항상 MISS라면 서버의 캐시 설정, Set-Cookie 및 요청의 Cache-Control/Pragma를 확인한다. DevTools의 no-cache 요청은 CDN 재검증에도 영향을 줄 수 있다",
    ],
    env: "vercel-only",
    next: "rendering-blocking-script",
  },

  // ── Phase 3. Browser Rendering ──────────────────────────────────────────
  {
    id: "rendering-blocking-script",
    phase: 3,
    path: "/rendering/blocking-script",
    title: "Blocking Script",
    question: "긴 JavaScript 실행은 화면 렌더링을 어떻게 막는가?",
    hypothesis:
      "동기 루프가 도는 동안 main thread가 점유되어 애니메이션이 멈추고 클릭도 반응하지 않는다. 루프 중간에 바꾼 DOM은 루프가 끝난 뒤에야 한 번에 화면에 나타난다.",
    devtools: [
      "Performance → 녹화 후 Main 트랙의 Long Task (빨간 삼각형)",
      "Performance → Frames 트랙 / FPS",
      "Performance → Interactions 트랙",
      "Rendering 패널 → Frame Rendering Stats",
    ],
    expected: [
      "1000ms짜리 Long Task 하나가 Main 트랙에 통째로 잡힌다",
      "그 구간 동안 CSS 애니메이션이 정지한다",
      "블로킹 중 클릭한 입력이 끝난 뒤에 몰아서 처리된다",
    ],
    falsifiableBy: [
      "애니메이션이 계속 돈다면 그 애니메이션이 compositor로 넘어간 transform/opacity라는 뜻이다 (그게 바로 3-3 실험 주제다)",
      "Long Task가 안 잡히면 녹화 구간 안에서 버튼을 눌렀는지 확인한다",
    ],
    env: "local-ok",
    next: "rendering-layout-thrashing",
  },
  {
    id: "rendering-layout-thrashing",
    phase: 3,
    path: "/rendering/layout-thrashing",
    title: "Layout Thrashing",
    question: "DOM read/write를 섞으면 왜 느려지는가?",
    hypothesis:
      "쓰기 직후에 읽으면 브라우저가 강제로 레이아웃을 다시 계산한다(forced synchronous layout). 읽기를 모두 끝낸 뒤 쓰면 레이아웃 계산이 한 번으로 줄어든다.",
    devtools: [
      "Performance → Main 트랙 → Layout / Recalculate Style 블록의 개수",
      "Performance → 경고 아이콘 'Forced reflow is a likely performance bottleneck'",
      "Performance → Summary의 Rendering 시간",
    ],
    expected: [
      "섞어 쓰기: Layout 블록이 요소 수만큼 반복해서 나타난다",
      "나눠 쓰기: Layout 블록이 눈에 띄게 줄어든다",
      "화면에 찍히는 소요 시간이 섞어 쓰기 쪽에서 크게 길다",
    ],
    falsifiableBy: [
      "두 방식의 시간이 같다면 요소 수가 너무 적은 것이다. 개수를 늘려서 다시 측정한다",
      "나눠 쓰기인데도 Layout이 반복된다면 읽기 루프 안에 스타일 쓰기가 섞여 있지 않은지 확인한다",
    ],
    env: "local-ok",
    next: "rendering-paint-composite",
  },
  {
    id: "rendering-paint-composite",
    phase: 3,
    path: "/rendering/paint-composite",
    title: "Paint / Composite",
    question: "width 변경과 transform 변경은 렌더링 비용이 어떻게 다른가?",
    hypothesis:
      "width 애니메이션은 매 프레임 Layout → Paint → Composite를 모두 유발한다. transform 애니메이션은 Composite만 유발하므로 main thread가 막혀 있어도 계속 돌아간다.",
    devtools: [
      "Performance → Main 트랙의 Layout / Paint 블록 유무",
      "Rendering 패널 → Paint flashing (다시 칠해지는 영역이 초록색으로 깜빡인다)",
      "Layers 패널 → 별도 레이어로 승격됐는지",
      "Rendering 패널 → Frame Rendering Stats의 FPS",
    ],
    expected: [
      "width 애니메이션에서만 Layout/Paint 블록이 매 프레임 반복된다",
      "Paint flashing이 width 쪽에서만 크게 깜빡인다",
      "main thread를 블로킹하면 width 애니메이션은 멈추고 transform 애니메이션은 계속 움직인다",
    ],
    falsifiableBy: [
      "transform 쪽에도 Paint가 계속 잡힌다면 요소 안 내용이 매 프레임 바뀌고 있지 않은지 확인한다",
      "둘 다 60fps로 부드럽다면 요소 크기를 키우거나 CPU throttling(4x/6x)을 켜고 다시 본다",
    ],
    env: "local-ok",
    next: "react-render-unnecessary-render",
  },

  // ── Phase 4. React Render ───────────────────────────────────────────────
  {
    id: "react-render-unnecessary-render",
    phase: 4,
    path: "/react-render/unnecessary-render",
    title: "불필요한 re-render",
    question: "부모 상태가 바뀌면 왜 자식도 다시 렌더링되는가?",
    hypothesis:
      "부모가 리렌더되면 자식 컴포넌트 함수가 다시 호출된다. props가 하나도 안 바뀐 자식도 마찬가지다. props 변화가 렌더링의 조건이 아니라, 부모의 렌더링이 조건이기 때문이다.",
    devtools: [
      "React DevTools → Profiler → Record → 버튼 클릭 → Stop",
      "Profiler → Commit 목록 → Flamegraph",
      "Profiler → 컴포넌트 선택 → 'Why did this render?' (Record why each component rendered 옵션 필요)",
      "React DevTools → Components → Highlight updates when components render",
    ],
    expected: [
      "부모 상태만 바꿔도 자식 3개의 렌더 카운트가 함께 증가한다",
      "Profiler에서 자식이 'The parent component rendered' 사유로 잡힌다",
      "props로 아무것도 안 받는 자식도 다시 렌더된다",
    ],
    falsifiableBy: [
      "자식이 안 렌더된다면 그 자식이 children으로 넘어온 엘리먼트라 부모 렌더 시 재생성되지 않는 경우다",
      "렌더 카운트가 2씩 오른다면 Strict Mode의 이중 렌더다. 이건 개발 모드에서만 나타난다",
    ],
    env: "local-ok",
    next: "react-render-memo",
  },
  {
    id: "react-render-memo",
    phase: 4,
    path: "/react-render/memo",
    title: "memo",
    question: "React.memo는 언제 re-render를 막고, 언제 못 막는가?",
    hypothesis:
      "memo는 props를 얕게 비교한다. primitive prop은 값이 같으면 막힌다. 매 렌더마다 새로 만든 객체나 함수는 값이 같아 보여도 참조가 달라서 못 막는다.",
    devtools: [
      "React DevTools → Profiler → Flamegraph에서 회색(렌더 안 함) vs 색칠된(렌더함) 노드",
      "Profiler → 컴포넌트 선택 → 'Why did this render?' → 어떤 prop이 바뀌었는지",
      "React DevTools → Components → props 패널에서 참조 확인",
    ],
    expected: [
      "primitive prop을 받는 memo 자식은 부모 리렌더에도 렌더 카운트가 그대로다",
      "인라인 객체 prop을 받는 memo 자식은 매번 다시 렌더된다",
      "인라인 콜백 prop을 받는 memo 자식도 매번 다시 렌더된다",
      "Profiler가 바뀐 prop 이름을 정확히 짚어준다",
    ],
    falsifiableBy: [
      "primitive 자식까지 렌더된다면 memo로 감싼 컴포넌트를 부모 안에서 정의해 매 렌더마다 새 타입이 만들어지고 있지 않은지 확인한다",
      "객체 prop 자식이 안 렌더된다면 그 객체가 컴포넌트 밖에 선언된 상수인지 확인한다",
    ],
    env: "local-ok",
    next: "react-render-use-memo-callback",
  },
  {
    id: "react-render-use-memo-callback",
    phase: 4,
    path: "/react-render/use-memo-callback",
    title: "useMemo / useCallback",
    question: "useMemo와 useCallback은 언제 의미가 있는가?",
    hypothesis:
      "useMemo는 계산이 실제로 무거울 때, useCallback은 받는 쪽이 memo되어 참조 안정성이 결과를 바꿀 때만 의미가 있다. memo 안 된 자식에게 useCallback을 넘기는 것은 비용만 늘린다.",
    devtools: [
      "React DevTools → Profiler → 각 커밋의 render duration",
      "Profiler → Ranked 차트로 어떤 컴포넌트가 오래 걸렸는지",
      "Console → 각 자식의 렌더 카운트",
    ],
    expected: [
      "무거운 계산에 useMemo를 걸면 관련 없는 상태 변경 시 render duration이 눈에 띄게 줄어든다",
      "useCallback + memo 조합에서만 자식 렌더가 막힌다",
      "useCallback + 비-memo 자식은 렌더 카운트가 그대로 증가한다",
    ],
    falsifiableBy: [
      "useMemo를 걸어도 duration이 그대로면 계산이 애초에 무겁지 않거나 deps가 매번 바뀌는 것이다",
      "useCallback인데 memo 자식이 계속 렌더되면 deps 배열 안 값이 매 렌더 새로 만들어지는지 확인한다",
    ],
    env: "local-ok",
    next: "react-render-key-state",
  },
  {
    id: "react-render-key-state",
    phase: 4,
    path: "/react-render/key-state",
    title: "key와 state 보존",
    question: "key가 바뀌면 왜 state가 사라지는가?",
    hypothesis:
      "React는 같은 위치 + 같은 key를 같은 컴포넌트 인스턴스로 본다. key가 바뀌면 다른 인스턴스로 취급해 이전 것을 unmount하고 새로 mount하므로 내부 state가 초기화된다.",
    devtools: [
      "React DevTools → Components → 해당 컴포넌트의 hooks state 값",
      "React DevTools → Profiler → Mount/Unmount 여부",
      "Console → mount / unmount 로그 순서",
    ],
    expected: [
      "key를 그대로 두고 리렌더하면 입력한 값이 유지된다",
      "key를 바꾸면 입력값이 초기화되고 unmount → mount 로그가 찍힌다",
      "리스트에서 index를 key로 쓰면 항목을 앞에 추가할 때 state가 엉뚱한 항목에 붙는다",
    ],
    falsifiableBy: [
      "key를 바꿨는데 state가 유지된다면 그 state가 컴포넌트 밖(부모나 전역)에 있는 것이다",
      "안정적인 id를 key로 썼는데도 state가 밀린다면 리스트 렌더 위치가 조건부로 바뀌고 있는지 확인한다",
    ],
    env: "local-ok",
    next: "react-effect-duplicate-fetch",
  },

  // ── Phase 5. React Effect / Data Fetching ───────────────────────────────
  {
    id: "react-effect-duplicate-fetch",
    phase: 5,
    path: "/react-effect/duplicate-fetch",
    title: "useEffect 중복 호출",
    question: "왜 API가 두 번 호출되는가?",
    hypothesis:
      "중복 호출의 원인은 갈래가 다르다. 개발 모드 Strict Mode의 effect 이중 실행, 매 렌더마다 새로 만들어지는 의존성, effect가 자기 deps를 다시 바꾸는 구조. 요청 개수만으로는 구분되지 않으므로 렌더 횟수와 요청 횟수를 나란히 놓고, dev와 production build를 각각 열어 비교해야 한다.",
    devtools: [
      "Network → label 파라미터로 필터해 케이스별 요청 수 세기",
      "Network → 각 요청의 시작 시각 (동시에 두 번인가, 간격을 두고 별개인가)",
      "화면의 render 수와 fetch 수를 같은 줄에서 비교",
      "같은 페이지를 next dev와 next build && next start에서 각각 열어 대조",
    ],
    expected: [
      "케이스 A(deps=[]): dev에서 fetch 2회, production에서 1회 — 차이가 Strict Mode다",
      "render는 함수 호출 횟수이고 커밋 수가 아니다. 요청 완료 상태 갱신과 배칭에도 영향을 받으므로 dev/prod의 절대값을 고정하지 않는다",
      "케이스 B: 관련 없는 상태를 바꿀 때마다 요청이 추가로 나간다. 이건 dev/production 모두에서 재현된다",
      "케이스 C: 값은 같아도 객체 참조가 달라 effect가 다시 실행되고, 응답 상태 갱신이 다음 렌더를 부른다. 두 환경 모두 요청 상한 10회에서 멈추며 render 수는 배칭과 Strict Mode에 따라 달라진다",
      "reactStrictMode를 false로 바꾸면 dev에서도 케이스 A가 fetch 1회가 된다",
    ],
    falsifiableBy: [
      "production build에서도 케이스 A가 2회라면 Strict Mode 탓이 아니다. deps나 이벤트를 다시 본다",
      "dev 서버를 막 띄운 직후 첫 로드에서는 컴파일과 hydration이 겹쳐 개수가 다르게 잡힐 수 있다. 한 번 더 새로고침한 뒤의 값을 기준으로 삼는다",
      "요청 시각이 수백 ms 이상 벌어져 있다면 이중 실행이 아니라 별개의 트리거다",
      "요청이 끝없이 이어진다면 개수를 세는 게 의미가 없다. effect가 자기 deps를 다시 바꾸고 있는지부터 확인한다",
    ],
    env: "local-ok",
    next: "react-effect-race-condition",
  },
  {
    id: "react-effect-race-condition",
    phase: 5,
    path: "/react-effect/race-condition",
    title: "Race Condition",
    question: "느린 이전 요청이 빠른 최신 요청을 덮어쓸 수 있는가?",
    hypothesis:
      "요청을 보낸 순서와 응답이 도착하는 순서는 다를 수 있다. 가드가 없으면 늦게 도착한 이전 응답이 최신 응답을 덮어써서 화면에 옛날 결과가 남는다.",
    devtools: [
      "Network → 두 요청의 시작 시각과 완료 시각 순서",
      "Network → Waterfall에서 막대가 끝나는 순서",
      "Console → 응답 도착 로그 순서",
      "화면의 최종 결과와 마지막 입력값 비교",
    ],
    expected: [
      "A(1500ms)를 먼저 보내고 B(300ms)를 보내면 B가 먼저 도착한다",
      "가드 없음: 나중에 도착한 A가 B를 덮어써서 화면에 A 결과가 남는다",
      "가드 있음(stale 무시): 화면에 B 결과가 남는다",
    ],
    falsifiableBy: [
      "항상 최신 결과가 남는다면 두 요청의 지연 차이가 충분히 크지 않은 것이다. 지연을 더 벌린다",
      "요청이 하나만 나간다면 두 번째 입력이 실제로 새 요청을 만들었는지 확인한다",
    ],
    env: "local-ok",
    next: "react-effect-abort-controller",
  },
  {
    id: "react-effect-abort-controller",
    phase: 5,
    path: "/react-effect/abort-controller",
    title: "AbortController",
    question: "이전 요청을 취소하면 Network 탭에서 어떻게 보이는가?",
    hypothesis:
      "abort된 요청은 완료되지 않고 Status가 (canceled)로 남는다. fetch는 AbortError로 reject되므로 catch에서 일반 에러와 구분해 무시해야 한다.",
    devtools: [
      "Network → Status 열 → (canceled)",
      "Network → Waterfall에서 막대가 중간에 잘리는지",
      "Console → AbortError 로그",
      "화면 상태가 취소된 요청 결과로 갱신되지 않는지",
    ],
    expected: [
      "새 입력이 들어오면 이전 요청이 (canceled)로 바뀐다",
      "취소된 요청의 응답으로는 화면이 갱신되지 않는다",
      "catch 블록에서 err.name === 'AbortError'로 잡힌다",
    ],
    falsifiableBy: [
      "요청이 canceled로 안 바뀐다면 서버가 이미 응답을 다 보낸 뒤라 취소할 게 없는 경우다. 지연을 늘린다",
      "AbortError가 일반 에러로 화면에 표시된다면 catch에서 구분하지 않은 것이다",
    ],
    env: "local-ok",
    next: "next-rendering-static",
  },

  // ── Phase 6. Next.js Rendering ──────────────────────────────────────────
  {
    id: "next-rendering-static",
    phase: 6,
    path: "/next-rendering/static",
    title: "Static Page",
    question: "정적 페이지는 언제 HTML이 만들어지는가?",
    hypothesis:
      "빌드 시점에 HTML이 생성된다. 그래서 페이지에 박힌 '생성 시각'은 새로고침해도 바뀌지 않고, 빌드 시각에 고정된다.",
    devtools: [
      "우클릭 → 페이지 소스 보기 (View Source) → 값이 HTML에 박혀 있는지",
      "Network → document 요청 → Response 탭",
      "Network → document의 TTFB",
      "터미널의 `next build` 출력에서 이 라우트의 표시 기호 (○ Static)",
    ],
    expected: [
      "View Source에 생성 시각이 문자열로 들어 있다",
      "새로고침해도 그 값이 바뀌지 않는다",
      "document TTFB가 매우 짧다",
    ],
    falsifiableBy: [
      "값이 매번 바뀐다면 dev 모드다. dev에서는 모든 페이지가 요청마다 렌더된다. 정적 여부는 `next build && next start`로 확인한다",
      "빌드 출력에 ƒ(Dynamic)로 찍혔다면 이 라우트 안에서 동적 API를 쓰고 있는 것이다",
    ],
    env: "prod-build-only",
    next: "next-rendering-ssr",
  },
  {
    id: "next-rendering-ssr",
    phase: 6,
    path: "/next-rendering/ssr",
    title: "Dynamic SSR",
    question: "요청마다 서버에서 실행되는 페이지는 Network에서 어떻게 보이는가?",
    hypothesis:
      "요청할 때마다 서버에서 렌더되므로 HTML에 박힌 값이 새로고침마다 바뀐다. 서버에서 데이터를 기다리면 그만큼 document의 TTFB가 늘어난다.",
    devtools: [
      "Network → document 요청 → Timing → Waiting for server response",
      "View Source에서 값이 이미 채워져 있는지",
      "새로고침 시 값이 바뀌는지",
      "`next build` 출력의 ƒ (Dynamic) 표시",
    ],
    expected: [
      "새로고침할 때마다 HTML 안의 값이 바뀐다",
      "서버 대기 시간이 그대로 document TTFB에 더해진다",
      "값이 클라이언트 fetch 없이 첫 HTML에 이미 들어 있다",
    ],
    falsifiableBy: [
      "값이 고정이라면 이 라우트가 정적으로 최적화된 것이다. dynamic 강제 설정을 확인한다",
      "HTML에 값이 없고 나중에 채워진다면 서버가 아니라 클라이언트에서 가져온 것이다",
    ],
    env: "local-ok",
    next: "next-rendering-rsc-boundary",
  },
  {
    id: "next-rendering-rsc-boundary",
    phase: 6,
    path: "/next-rendering/rsc-boundary",
    title: "Server Component vs Client Component",
    question: "Server Component와 Client Component는 브라우저에 무엇을 보내는가?",
    hypothesis:
      "Server Component의 코드 자체는 브라우저로 가지 않고, 렌더 결과만 RSC payload로 전달된다. Client Component는 코드가 JS 번들에 포함되어 브라우저에서 다시 실행된다(hydration).",
    devtools: [
      "Network → document / .txt(RSC payload) 요청의 Response 내용",
      "Network → JS 청크 목록과 크기",
      "Console → 개발 모드의 Server 표시와 브라우저 직접 실행 로그 구분; 서버 터미널과 대조",
      "Sources → 브라우저에 실제로 내려온 파일 목록에서 서버 전용 문자열 검색",
    ],
    expected: [
      "Server Component는 서버에서 실행된다. 개발 모드에서는 그 로그가 Server 표시와 함께 브라우저로 전달될 수도 있다",
      "Client Component의 render 로그는 초기 서버 HTML 생성과 브라우저 hydration 양쪽에서 나올 수 있고, effect 로그는 브라우저에서만 실행된다",
      "Server Component 전용 상수 문자열은 브라우저 JS에서 검색되지 않는다",
    ],
    falsifiableBy: [
      "서버 로그가 브라우저에도 보인다는 사실만으로 client 경계를 판단하지 않는다. Server 표시, 실제 JS 청크 코드와 import 경계를 함께 확인한다",
      "HTML/RSC에 서버 문자열이 있는 것은 정상이다. 실행 가능한 JS 청크에도 서버 구현이 있다면 use client import 경계를 확인한다",
    ],
    env: "local-ok",
    next: "next-rendering-hydration-mismatch",
  },
  {
    id: "next-rendering-hydration-mismatch",
    phase: 6,
    path: "/next-rendering/hydration-mismatch",
    title: "Hydration Mismatch",
    question: "서버 HTML과 클라이언트 렌더 결과가 다르면 어떤 일이 발생하는가?",
    hypothesis:
      "React가 hydration 중에 불일치를 발견하면 콘솔에 에러를 내고 해당 서브트리를 클라이언트 렌더 결과로 다시 그린다. 화면에는 서버 값이 잠깐 보였다가 클라이언트 값으로 바뀐다.",
    devtools: [
      "Console → hydration 관련 에러 메시지와 서버/클라이언트 값 diff",
      "Elements → 해당 노드의 텍스트가 교체되는지",
      "View Source의 값과 화면에 최종 표시되는 값 비교",
      "Performance → hydration 직후의 추가 렌더 작업",
    ],
    expected: [
      "콘솔에 서버 텍스트와 클라이언트 텍스트가 함께 표시된 에러가 뜬다",
      "View Source의 값과 최종 화면의 값이 다르다",
      "독립된 suppressHydrationWarning 비교군은 경고 없이 서버 텍스트를 유지한다. React는 해당 불일치 텍스트를 hydration에서 패치하지 않는다",
    ],
    falsifiableBy: [
      "에러가 안 난다면 서버와 클라이언트가 같은 값을 만들어낸 것이다. 값의 출처(랜덤/시간/로케일/localStorage)를 확인한다",
      "production build에서는 메시지가 축약된다. 원인 파악은 dev 모드에서 한다",
    ],
    env: "local-ok",
    next: "performance-lcp",
  },

  // ── Phase 7. Performance 심화 ───────────────────────────────────────────
  {
    id: "performance-lcp",
    phase: 7,
    path: "/performance/lcp",
    title: "LCP",
    question: "LCP는 어떤 요소가 되는가?",
    hypothesis:
      "뷰포트 안에서 가장 큰 이미지나 텍스트 블록이 LCP 후보가 된다. 더 큰 요소가 나중에 나타나면 LCP 요소가 그쪽으로 바뀌고 LCP 시각도 뒤로 밀린다.",
    devtools: [
      "Performance → 녹화 후 Timings 트랙의 LCP 마커 → 클릭해서 Related Node 확인",
      "Performance insights / Lighthouse → Largest Contentful Paint element",
      "Elements → LCP로 지목된 노드 확인",
      "페이지 내 PerformanceObserver 출력 (element, size, startTime)",
    ],
    expected: [
      "LCP 후보가 렌더 순서에 따라 여러 번 갱신되고, 마지막 값이 최종 LCP가 된다",
      "느리게 도착하는 큰 이미지를 넣으면 LCP 시각이 그만큼 뒤로 밀린다",
      "DevTools가 지목한 노드와 PerformanceObserver가 보고한 element가 일치한다",
    ],
    falsifiableBy: [
      "지연 이미지 조건으로 새 문서를 열었는지, 이미지가 뷰포트 안에서 충분히 크게 보이는지, 도착 전에 입력했는지 확인한다",
      "사용자 입력이 있으면 LCP 측정이 그 시점에 멈춘다. 측정 중에는 클릭하지 않는다",
    ],
    env: "local-ok",
    next: "performance-cls",
  },
  {
    id: "performance-cls",
    phase: 7,
    path: "/performance/cls",
    title: "CLS",
    question: "이미지 크기를 지정하지 않으면 왜 레이아웃이 밀리는가?",
    hypothesis:
      "크기를 모르는 이미지는 로드 전 높이가 0이라 아래 콘텐츠가 위로 붙어 있다가, 로드된 순간 밀려난다. width/height나 aspect-ratio로 자리를 미리 잡아두면 이동이 사라진다.",
    devtools: [
      "Performance → Experience 트랙의 Layout Shift 블록 → 클릭해서 Moved from/to 확인",
      "Rendering 패널 → Layout Shift Regions (파란 영역이 번쩍인다)",
      "페이지 내 PerformanceObserver의 CLS 최대 session window 점수",
      "Lighthouse → Cumulative Layout Shift",
    ],
    expected: [
      "크기 미지정 쪽에서만 Layout Shift 블록이 잡힌다",
      "Layout Shift Regions가 이미지 아래 영역에서 번쩍인다",
      "aspect-ratio를 지정한 쪽의 이미지 도착에서는 이동이 생기지 않는다. 페이지 CLS에는 크기 미지정 비교군과 다른 이동도 함께 포함된다",
    ],
    falsifiableBy: [
      "shift가 안 잡힌다면 이미지가 이미 캐시되어 즉시 렌더된 것이다. Disable cache를 켜고 다시 본다",
      "사용자 입력 직후 500ms 안의 이동은 CLS에서 제외된다. 클릭 직후 이동은 점수에 안 잡힐 수 있다",
    ],
    env: "local-ok",
    next: "performance-inp",
  },
  {
    id: "performance-inp",
    phase: 7,
    path: "/performance/inp",
    title: "INP",
    question: "클릭 반응이 느릴 때 병목은 어디에 있는가?",
    hypothesis:
      "INP는 입력 지연 + 이벤트 처리 + 다음 프레임 렌더까지를 합친 값이다. 핸들러 안에서 무거운 계산을 하면 처리 구간이, 이미 main thread가 막혀 있으면 입력 지연 구간이 길어진다.",
    devtools: [
      "Performance → Interactions 트랙 → 막대 클릭 → Input delay / Processing / Presentation delay 분해",
      "Performance → Main 트랙의 Long Task와 이벤트 핸들러 프레임",
      "페이지 내 PerformanceObserver(event) 의 duration",
      "Web Vitals 확장 프로그램의 INP 값",
    ],
    expected: [
      "핸들러에서 무거운 계산을 하면 Processing 구간이 길어진다",
      "이미 블로킹 중일 때 클릭하면 Input delay 구간이 길어진다",
      "계산을 다음 프레임으로 미루면 INP가 줄지만 화면 갱신은 그만큼 늦다",
    ],
    falsifiableBy: [
      "빠른 이벤트는 표의 durationThreshold(16ms)보다 짧아 생략될 수 있다. DOM 변화가 없어도 상호작용은 측정 대상이며 클릭/키보드 입력 여부를 확인한다",
      "느린데 Processing이 짧다면 병목이 핸들러가 아니라 그 뒤의 렌더/레이아웃이다",
    ],
    env: "local-ok",
    next: "performance-bundle-size",
  },
  {
    id: "performance-bundle-size",
    phase: 7,
    path: "/performance/bundle-size",
    title: "Bundle Size",
    question: "큰 JS bundle은 로딩과 실행에 어떤 영향을 주는가?",
    hypothesis:
      "정적 import한 라이브러리는 첫 로드의 JS에 포함되어 다운로드와 파싱/실행 시간을 늘린다. dynamic import하면 그 코드가 별도 청크로 빠져서 실제로 필요할 때만 내려온다.",
    devtools: [
      "Network → JS 필터 → 청크 파일 이름과 Transferred / Size 컬럼",
      "Network → Disable cache를 켜고 새로고침 → 하단 상태바의 transferred 합계",
      "Coverage 패널 → 내려왔지만 실행되지 않은 바이트 비율",
      "Performance → Main 트랙의 Compile Script / Evaluate Script",
      "`pnpm analyze` → .next/diagnostics/analyze/index.html (Next.js Bundle Analyzer)",
    ],
    expected: [
      "정적 import 페이지가 첫 로드에 더 많은 JS를 내려받는다 (Network transferred 합계 기준)",
      "dynamic import 페이지는 버튼을 누른 뒤에야 새 청크 요청이 Network에 나타난다",
      "Coverage에서 정적 import 쪽의 미사용 바이트 비율이 높다",
    ],
    falsifiableBy: [
      "dynamic인데 첫 로드에 이미 청크가 있다면 prefetch됐거나 다른 곳에서 정적으로도 import하고 있는 것이다",
      "dev 모드의 번들 크기는 production과 다르다. 크기 비교는 production build로 한다",
      "Next 16의 build 출력 라우트 표에는 Size / First Load JS 컬럼이 없다. --webpack으로 빌드해도 마찬가지다. 숫자는 Network transferred 합계나 `pnpm analyze`에서 직접 읽는다",
    ],
    env: "prod-build-only",
    next: "debugging-exception",
  },

  // ── Phase 8. Error Debugging ────────────────────────────────────────────
  {
    id: "debugging-exception",
    phase: 8,
    path: "/debugging/exception",
    title: "Pause on Exception",
    question: "런타임 에러는 어디에서 최초 발생했는가?",
    hypothesis:
      "Pause on exceptions를 켜면 에러가 상위로 전파되기 전, 던져진 그 줄에서 실행이 멈춘다. 그 시점의 Call Stack과 Scope를 보면 콘솔 스택만 볼 때보다 원인 파악이 빠르다.",
    devtools: [
      "Sources → Pause on uncaught exceptions (⏸) / Pause on caught exceptions 체크박스",
      "Sources → Call Stack",
      "Sources → Scope (Local / Closure)",
      "Console → 스택 트레이스와 비교",
    ],
    expected: [
      "throw된 줄에서 실행이 멈추고 그 시점의 지역 변수를 볼 수 있다",
      "Call Stack에서 클릭 핸들러까지 거슬러 올라갈 수 있다",
      "try/catch로 잡히는 에러는 'caught exceptions'까지 켜야 멈춘다",
    ],
    falsifiableBy: [
      "안 멈춘다면 에러가 async 경계를 넘어 unhandledrejection으로 갔을 수 있다. Promise rejection 케이스를 따로 본다",
      "라이브러리 내부에서만 멈춘다면 그 파일을 Ignore list에 넣고 내 코드까지 나오게 한다",
    ],
    env: "local-ok",
    next: "debugging-source-map",
  },
  {
    id: "debugging-source-map",
    phase: 8,
    path: "/debugging/source-map",
    title: "Source Map",
    question: "production build에서 source map이 있으면 디버깅 경험이 어떻게 달라지는가?",
    hypothesis:
      "source map이 없으면 스택이 압축된 청크 파일의 한 줄과 한 글자 위치만 가리킨다. source map이 있으면 원본 파일 이름, 줄 번호, 원래 함수 이름으로 복원된다.",
    devtools: [
      "Console → 에러 스택의 파일명 (원본 .tsx인지 압축된 .js인지)",
      "Sources → 스택 링크 클릭 시 열리는 파일",
      "Sources → 파일 하단 {} (Pretty print)와의 차이",
      "Network → .js.map 요청 여부",
    ],
    expected: [
      "source map이 붙으면 스택이 원본 파일:줄 로 표시된다",
      "함수 이름이 한 글자짜리가 아니라 원래 이름으로 나온다",
      "Sources에서 원본 TypeScript 코드가 열린다",
    ],
    falsifiableBy: [
      "dev 모드에서는 원래 항상 원본으로 보인다. 이 실험은 production build에서만 의미가 있다",
      "map 파일이 404라면 배포에 map이 포함되지 않은 것이다",
      "Next 16의 기본 번들러는 Turbopack이다. 압축된 이름과 청크 파일명 형태가 webpack 때와 다르므로 예전 관찰 기록과 글자 그대로 비교하지 않는다. 비교하려면 --webpack으로 한 번 더 빌드한다",
    ],
    env: "prod-build-only",
    next: "debugging-error-boundary",
  },
  {
    id: "debugging-error-boundary",
    phase: 8,
    path: "/debugging/error-boundary",
    title: "Error Boundary",
    question: "React Error Boundary는 어떤 에러를 잡고, 어떤 에러는 못 잡는가?",
    hypothesis:
      "Error Boundary는 렌더링, 생명주기, 그 아래 트리의 생성자에서 난 에러만 잡는다. 이벤트 핸들러나 setTimeout/Promise 안에서 난 에러는 React 렌더 사이클 밖이라 잡지 못한다.",
    devtools: [
      "화면 → fallback UI가 떴는지",
      "Console → 에러가 uncaught로 남는지",
      "Console → unhandledrejection 이벤트 여부",
      "React DevTools → Components 트리가 fallback으로 바뀌었는지",
    ],
    expected: [
      "render 중 throw: fallback UI가 뜬다",
      "event handler 중 throw: fallback이 안 뜨고 콘솔에만 uncaught 에러가 남는다",
      "async(setTimeout / Promise) 중 throw: fallback이 안 뜨고 unhandledrejection 또는 uncaught로 남는다",
    ],
    falsifiableBy: [
      "이벤트 핸들러 에러에도 fallback이 뜬다면 핸들러 안에서 상태를 바꿔 렌더 중에 다시 던지고 있는 것이다",
      "dev 모드에서는 Next.js 개발 오버레이가 먼저 뜬다. 오버레이를 닫고 실제 fallback을 확인한다",
    ],
    env: "local-ok",
    next: "observability-client-error",
  },

  // ── Phase 9. Observability ──────────────────────────────────────────────
  {
    id: "observability-client-error",
    phase: 9,
    path: "/observability/client-error",
    title: "Client Error Logging",
    question: "브라우저 에러를 운영 환경에서 어떻게 수집할 수 있는가?",
    hypothesis:
      "window의 error와 unhandledrejection 이벤트를 듣고 있으면, 내가 try/catch로 감싸지 않은 에러도 수집 엔드포인트로 보낼 수 있다. 두 이벤트는 서로 다른 종류의 에러를 잡는다.",
    devtools: [
      "Network → /api/log 요청과 Request Payload",
      "Console → 원본 에러와 수집된 payload 비교",
      "Network → sendBeacon 요청 (Type: ping)",
      "페이로드의 message / stack / url 필드",
    ],
    expected: [
      "동기 throw는 error 이벤트로, Promise reject는 unhandledrejection으로 잡힌다",
      "각 에러마다 /api/log 요청이 한 건씩 나간다",
      "payload에 message와 stack이 담긴다",
    ],
    falsifiableBy: [
      "try/catch로 이미 잡은 에러는 전역 리스너에 오지 않는다. 수집되길 원하면 catch에서 직접 보내야 한다",
      "다른 오리진 스크립트의 에러는 'Script error.'로만 잡힌다. crossorigin 설정이 필요하다",
    ],
    env: "local-ok",
    next: "observability-web-vitals",
  },
  {
    id: "observability-web-vitals",
    phase: 9,
    path: "/observability/web-vitals",
    title: "Web Vitals Logging",
    question: "실제 사용자 환경의 LCP/CLS/INP를 어떻게 수집할 수 있는가?",
    hypothesis:
      "web-vitals 라이브러리가 지표를 관측해 콜백으로 넘겨준다. 값은 확정될 때까지 갱신되므로, 페이지를 떠나는 시점에 sendBeacon으로 보내야 유실이 적다.",
    devtools: [
      "Network → /api/log 요청의 Payload (name, value, rating, id)",
      "Console → 지표가 보고되는 시점",
      "Network → 탭을 숨길 때(visibilitychange) 나가는 beacon",
      "Lighthouse 값과 실제 관측값 비교",
    ],
    expected: [
      "LCP는 페이지를 떠나거나 상호작용할 때 확정된다",
      "CLS는 이동 구간의 최대 점수가 커질 때 갱신된다",
      "INP는 상호작용이 있어야 보고된다",
      "payload에 metric 이름, 값, 문서가 시작된 route가 함께 담긴다. Strict Mode로 재마운트해도 같은 지표가 중복 수집되지 않는다",
    ],
    falsifiableBy: [
      "INP가 안 잡히면 상호작용을 한 번도 하지 않은 것이다",
      "dev 모드 값은 production보다 나쁘다. 절대값 판단은 배포본에서 한다",
    ],
    env: "local-ok",
    next: "observability-regression",
  },
  {
    id: "observability-regression",
    phase: 9,
    path: "/observability/regression",
    title: "Release Regression",
    question: "배포 후 성능이 나빠졌다는 것을 어떻게 감지할 수 있는가?",
    hypothesis:
      "지표만 모으면 '나빠졌다'를 알 수 없다. 버전 태그와 라우트 태그를 함께 실어야 어느 배포의 어느 화면에서 나빠졌는지 좁힐 수 있다.",
    devtools: [
      "Network → /api/log payload의 version / route 필드",
      "페이지 내 수집 로그 테이블에서 버전별 값 비교",
      "Network → 버전 A/B 전환 후 LCP 값 변화",
      "Response Headers → x-vercel-deployment-url (배포 환경)",
    ],
    expected: [
      "각 버전의 이미지가 보일 때까지 입력 없이 기다린 뒤 확정하면 B(악화)의 LCP가 A보다 크다",
      "같은 payload 안에 측정 문서의 version과 route가 들어간다. A→B 전환 중 확정된 A 표본은 A 태그를 유지한다",
      "라우트 태그가 없으면 어느 화면이 문제인지 특정할 수 없다는 것을 확인한다",
    ],
    falsifiableBy: [
      "값 차이가 노이즈에 묻힌다면 표본이 하나뿐인 것이다. 여러 번 측정해 분포로 봐야 한다",
      "버전을 URL의 ?version=A/B로 바꿔 새 문서를 열었는지, 이미지가 뷰포트 안에 있는지, 도착 전에 클릭·스크롤했는지 확인한다",
    ],
    env: "local-ok",
    next: "scenario-slow-offer-list",
  },

  // ── Phase 10. 종합 시나리오 ──────────────────────────────────────────────
  {
    id: "scenario-slow-offer-list",
    phase: 10,
    path: "/scenario/slow-offer-list",
    title: "광고 리스트 느림 재현",
    question: "이 화면이 느린 이유는 Network인가, Rendering인가, React인가, Bundle인가?",
    hypothesis:
      "느림의 원인은 하나가 아니다. 느린 API, 순차 요청, 큰 이미지, 불필요한 re-render가 겹쳐 있다. 각 원인은 서로 다른 탭에서 서로 다른 증거로 나타난다.",
    devtools: [
      "Network → Waterfall (요청이 계단식인가 동시인가)",
      "Network → Timing (TTFB가 긴가 Download가 긴가)",
      "Performance → Main 트랙의 Long Task",
      "React DevTools → Profiler → 커밋별 render duration",
      "Coverage → 미사용 JS 비율",
    ],
    expected: [
      "요청이 계단식으로 쌓이면 → 순차 호출 문제 (Network)",
      "TTFB만 길면 → 서버 응답 문제 (Network)",
      "Size와 Download가 크면 → 페이로드/이미지 문제 (Network)",
      "요청은 빠른데 화면이 늦으면 → 렌더 문제 (Performance / React Profiler)",
      "각 토글을 하나씩만 끄면서 어떤 증거가 사라지는지 확인한다",
    ],
    falsifiableBy: [
      "토글을 껐는데 증상이 그대로면 그건 원인이 아니었다. 다음 후보로 넘어간다",
      "여러 원인을 동시에 끄면 무엇이 효과가 있었는지 알 수 없다. 반드시 하나씩 끈다",
    ],
    env: "local-ok",
    next: "scenario-duplicate-fetch-render",
  },
  {
    id: "scenario-duplicate-fetch-render",
    phase: 10,
    path: "/scenario/duplicate-fetch-render",
    title: "API 두 번 호출 + 느린 렌더링",
    question: "요청이 여러 번 나가는 것과 화면이 느린 것은 같은 원인인가, 다른 원인인가?",
    hypothesis:
      "중복 요청과 느린 렌더는 원인이 다를 수 있다. Network만 보면 중복만 보이고, Profiler만 보면 렌더만 보인다. 두 탭을 같이 봐야 분리된다.",
    devtools: [
      "Network → 요청 개수와 시작 시각",
      "React DevTools → Profiler → 커밋 개수와 각 커밋의 duration",
      "Profiler → 'Why did this render?'",
      "Console → fetch 카운트와 render 카운트를 나란히",
    ],
    expected: [
      "요청 개수와 커밋 개수가 항상 일치하지는 않는다",
      "deps 문제를 고치면 요청 수는 줄지만 렌더 시간은 그대로일 수 있다",
      "memo가 실패한 이유는 Profiler의 변경된 prop 이름으로 특정된다",
    ],
    falsifiableBy: [
      "요청을 줄였는데 화면이 그대로 느리다면 병목은 처음부터 렌더였다",
      "렌더를 고쳤는데 여전히 느리다면 병목은 네트워크였다",
    ],
    env: "local-ok",
    next: "scenario-stale-cache",
  },
  {
    id: "scenario-stale-cache",
    phase: 10,
    path: "/scenario/stale-cache",
    title: "캐시 때문에 최신 데이터가 안 보임",
    question: "어느 계층의 캐시 때문에 옛날 데이터가 보이는가?",
    hypothesis:
      "캐시는 여러 층으로 쌓여 있다. 브라우저 HTTP 캐시, CDN 캐시, 그리고 앱 안의 메모리 캐시. 각 층은 서로 다른 방법으로만 무력화된다.",
    devtools: [
      "Network → Size 열 (from memory/disk cache인지)",
      "Network → Response Headers → x-vercel-cache, age",
      "Network → 요청이 아예 안 나가는지 (앱 레벨 캐시)",
      "Disable cache on/off로 계층 분리",
    ],
    expected: [
      "요청 자체가 안 나감 → 앱 레벨(메모리) 캐시",
      "요청은 나가지만 from disk cache → 브라우저 HTTP 캐시",
      "네트워크 요청의 x-vercel-cache: HIT → 원본 서버 대신 CDN 캐시가 응답",
      "Disable cache로 브라우저 저장본 사용을 제한한 뒤 요청 헤더도 확인한다. no-cache 요청은 CDN 재검증에도 영향을 줄 수 있다",
    ],
    falsifiableBy: [
      "Disable cache를 켰는데도 옛날 값이면 브라우저 캐시가 원인이 아니다",
      "앱 캐시를 비웠는데도 옛날 값이면 그 위층(HTTP/CDN)이 남아 있는 것이다",
    ],
    env: "local-ok",
    next: "scenario-prod-only-error",
  },
  {
    id: "scenario-prod-only-error",
    phase: 10,
    path: "/scenario/prod-only-error",
    title: "Production에서만 발생하는 오류",
    question: "로컬에서는 멀쩡한데 배포 환경에서만 나는 오류는 어떻게 추적하는가?",
    hypothesis:
      "환경이 다르면 코드도 다르게 동작한다. 환경 변수 부재, minify로 인한 이름 변화, dev에만 있는 Strict Mode, 그리고 압축된 스택. 각각은 서로 다른 방식으로만 드러난다.",
    devtools: [
      "Console → 에러 메시지가 축약됐는지 (React 에러 코드 링크 형태)",
      "Sources → 스택이 원본으로 복원되는지 (source map)",
      "화면 → 환경 변수 노출 여부 (NEXT_PUBLIC_ 접두사)",
      "Network → dynamic import 청크가 404인지",
    ],
    expected: [
      "NEXT_PUBLIC_ 없는 환경 변수는 클라이언트에서 undefined다",
      "production에서는 React 경고가 축약된 코드 링크로 바뀐다",
      "dev에서만 나는 이중 실행(Strict Mode)은 production에서 사라진다",
      "각 증상마다 재현해야 하는 환경이 다르다",
    ],
    falsifiableBy: [
      "로컬 dev에서 재현되면 그건 production 전용 문제가 아니다. `next build && next start`로 먼저 좁힌다",
      "환경 변수가 클라이언트에서 보인다면 NEXT_PUBLIC_ 접두사가 붙어 있는 것이다",
    ],
    env: "local-ok",
  },
];

const BY_ID = new Map(EXPERIMENTS.map((e) => [e.id, e]));

export function getExperiment(id: string): Experiment {
  const found = BY_ID.get(id);
  if (!found) throw new Error(`Unknown experiment id: ${id}`);
  return found;
}

export function getNext(id: string): Experiment | undefined {
  const next = getExperiment(id).next;
  return next ? BY_ID.get(next) : undefined;
}

export function experimentsByPhase(phase: number): Experiment[] {
  return EXPERIMENTS.filter((e) => e.phase === phase);
}
