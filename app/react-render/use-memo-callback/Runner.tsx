"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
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

function CalculationDuration({ milliseconds }: { milliseconds: number }) {
  const element = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (element.current) {
      element.current.textContent = `${milliseconds.toFixed(2)}ms`;
    }
  }, [milliseconds]);
  // 측정값을 state로 되먹이지 않고 표시용 leaf의 텍스트만 갱신한다.
  // 서버에서 잰 시간도 첫 클라이언트 HTML에 반영하지 않는다.
  return <span ref={element}>—</span>;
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
  const t0 = performance.now();

  // 훅의 호출 순서는 고정한다. 꺼졌을 때는 memo 콜백이 무거운 계산을 건너뛰고,
  // 켜졌을 때는 아래의 비-memo 경로를 건너뛴다.
  const memoized = useMemo(
    () => (useMemoOn ? heavyCompute(seed) : 0),
    [seed, useMemoOn],
  );
  const result = useMemoOn ? memoized : heavyCompute(seed);
  const calculationMs = performance.now() - t0;

  const stableCallback = useCallback(() => console.log("[ping] stable"), []);
  const inlineCallback = () => console.log("[ping] inline");
  const callback = useCallbackOn ? stableCallback : inlineCallback;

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
            [
              "계산 구간 소요",
              <CalculationDuration key="duration" milliseconds={calculationMs} />,
            ],
          ]}
        />
      </div>

      <div className="mt-4 space-y-2">
        <MemoChild onPing={callback} />
        <PlainChild onPing={callback} />
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-[var(--muted)]">
        useMemo를 켜고 끄며 &quot;무관한 상태 변경&quot;을 눌러 계산 구간 시간을
        비교한다. 전체 렌더 시간은 React Profiler에서 확인한다. 화면의 시간은
        마지막 함수 호출의 계산 구간이며, 개발 모드의 추가 호출 전체를 합산하지
        않는다. useCallback은 memo 자식과 비-memo 자식에 각각 어떤 차이를 만드는지
        본다.
      </p>
    </div>
  );
}
