"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Button, KV, Row, Toggle } from "@/components/lab-ui";
import {
  RenderBadge,
  RenderCountValue,
  useRenderCount,
} from "@/components/RenderCount";

const HeavyChild = memo(function HeavyChild({
  config,
  onSelect,
}: {
  config: { mode: string };
  onSelect: () => void;
}) {
  const n = useRenderCount();
  // 렌더가 실제로 비싸도록 약간의 계산을 넣는다.
  let acc = 0;
  for (let i = 0; i < 300_000; i++) acc += i % 7;

  return (
    <div onClick={onSelect}>
      <RenderBadge
        label={`memo 자식 (mode=${config.mode}, acc=${acc % 10})`}
        count={n}
      />
    </div>
  );
});

export function Runner() {
  const [stableConfig, setStableConfig] = useState(true);
  const [stableCallback, setStableCallback] = useState(true);
  const [badDeps, setBadDeps] = useState(true);

  const [nudge, setNudge] = useState(0);
  const [fetchCount, setFetchCount] = useState(0);
  const renders = useRenderCount();

  // badDeps가 켜져 있으면 관련 없는 nudge 변경마다 요청이 다시 나간다.
  // deps 배열의 길이는 유지한 채 값만 바꾼다. 길이가 바뀌면 React가 별도 경고를 낸다.
  const fetchDep = badDeps ? nudge : 0;
  useEffect(() => {
    fetch("/api/delay?ms=150&label=scenario-duplicate").then(() =>
      setFetchCount((c) => c + 1),
    );
  }, [fetchDep]);

  const FIXED_CONFIG = useRef({ mode: "fixed" }).current;
  const inlineConfig = { mode: "fixed" };
  const config = stableConfig ? FIXED_CONFIG : inlineConfig;

  const stableFn = useCallback(() => {}, []);
  const inlineFn = () => {};
  const onSelect = stableCallback ? stableFn : inlineFn;

  return (
    <div>
      <div className="grid gap-1.5 md:grid-cols-2">
        <Toggle
          label="effect deps를 안정적으로 (badDeps 끄기)"
          checked={!badDeps}
          onChange={(v) => setBadDeps(!v)}
        />
        <Toggle
          label="config prop 참조 고정"
          checked={stableConfig}
          onChange={setStableConfig}
        />
        <Toggle
          label="callback prop 참조 고정 (useCallback)"
          checked={stableCallback}
          onChange={setStableCallback}
        />
      </div>

      <div className="mt-4">
        <Row>
          <Button onClick={() => setNudge((n) => n + 1)}>
            부모 상태 변경 (nudge={nudge})
          </Button>
        </Row>
      </div>

      <div className="mt-4">
        <KV
          items={[
            ["완료된 fetch 수", String(fetchCount)],
            [
              "부모 render 호출 수",
              <RenderCountValue key="renders" count={renders} />,
            ],
          ]}
        />
      </div>

      <div className="mt-4">
        <HeavyChild config={config} onSelect={onSelect} />
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-[var(--muted)]">
        deps만 고치면 fetch 수는 줄지만 자식 렌더 수는 그대로일 수 있다. 반대로
        prop 참조만 고정하면 렌더는 줄지만 fetch는 그대로다. Network 탭과 React
        Profiler를 동시에 열고 어느 쪽 숫자가 움직이는지 본다. 개발 모드에서는
        Strict Mode의 추가 함수 호출이 포함되며 fetch 완료도 상태를 갱신한다.
        화면의 호출 수는 Profiler의 커밋 수와 다르므로, 절대값보다 토글을 바꿨을
        때의 증감을 본다.
      </p>
    </div>
  );
}
