"use client";

import { memo, useCallback, useMemo, useState } from "react";
import { Button, KV, Row, Toggle } from "@/components/lab-ui";
import { RenderBadge, useRenderCount } from "@/components/RenderCount";

/** 실제로 무거운 계산. useMemo의 효과가 시간으로 드러나게 한다. */
function heavyCompute(seed: number): number {
  let acc = 0;
  for (let i = 0; i < 4_000_000; i++) {
    acc += Math.sqrt((i % 1000) + seed);
  }
  return Math.round(acc);
}

const MemoChild = memo(function MemoChild({ onPing }: { onPing: () => void }) {
  const n = useRenderCount("useMemo/MemoChild");
  return (
    <div>
      <RenderBadge label="memo 자식 (콜백 prop 수신)" count={n} tone="blocked" />
      <button
        onClick={onPing}
        className="mono mt-1 text-[11px] text-[var(--muted)] underline"
      >
        onPing
      </button>
    </div>
  );
});

function PlainChild({ onPing }: { onPing: () => void }) {
  const n = useRenderCount("useMemo/PlainChild");
  return (
    <div>
      <RenderBadge label="memo 없는 자식 (같은 콜백 prop 수신)" count={n} />
      <button
        onClick={onPing}
        className="mono mt-1 text-[11px] text-[var(--muted)] underline"
      >
        onPing
      </button>
    </div>
  );
}

export function Runner() {
  const [seed, setSeed] = useState(1);
  const [unrelated, setUnrelated] = useState(0);
  const [useMemoOn, setUseMemoOn] = useState(true);
  const [useCallbackOn, setUseCallbackOn] = useState(true);
  const [lastRenderMs, setLastRenderMs] = useState(0);

  const t0 = performance.now();

  // 훅은 조건부로 호출할 수 없으므로 항상 둘 다 계산해 두고 토글로 고른다.
  const memoized = useMemo(() => heavyCompute(seed), [seed]);
  const notMemoized = heavyCompute(seed);
  const result = useMemoOn ? memoized : notMemoized;

  const stableCallback = useCallback(() => console.log("[ping] stable"), []);
  const inlineCallback = () => console.log("[ping] inline");
  const callback = useCallbackOn ? stableCallback : inlineCallback;

  // 이번 렌더에 걸린 시간. 화면 갱신은 다음 렌더에 반영된다.
  const renderMs = Math.round(performance.now() - t0);
  if (renderMs !== lastRenderMs) {
    queueMicrotask(() => setLastRenderMs(renderMs));
  }

  return (
    <div>
      <Row>
        <Button onClick={() => setUnrelated((c) => c + 1)}>
          계산과 무관한 상태 변경 (unrelated={unrelated})
        </Button>
        <Button onClick={() => setSeed((s) => s + 1)}>
          seed 변경 (seed={seed})
        </Button>
      </Row>

      <div className="mt-3">
        <Row>
          <Toggle
            label="무거운 계산에 useMemo 적용"
            checked={useMemoOn}
            onChange={setUseMemoOn}
          />
          <Toggle
            label="콜백에 useCallback 적용"
            checked={useCallbackOn}
            onChange={setUseCallbackOn}
          />
        </Row>
      </div>

      <div className="mt-4">
        <KV
          items={[
            ["계산 결과", String(result)],
            ["직전 렌더 소요", `${lastRenderMs}ms`],
          ]}
        />
      </div>

      <div className="mt-4 space-y-2">
        <MemoChild onPing={callback} />
        <PlainChild onPing={callback} />
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-[var(--muted)]">
        useMemo를 끄고 &quot;무관한 상태 변경&quot;을 눌러 렌더 시간을 비교한다.
        useCallback은 memo 자식과 비-memo 자식에 각각 어떤 차이를 만드는지 본다.
      </p>
    </div>
  );
}
