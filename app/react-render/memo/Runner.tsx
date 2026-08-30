"use client";

import { memo, useState } from "react";
import { Button, Row } from "@/components/lab-ui";
import { RenderBadge, useRenderCount } from "@/components/RenderCount";

const PrimitiveChild = memo(function PrimitiveChild({
  label,
}: {
  label: string;
}) {
  const n = useRenderCount("memo/PrimitiveChild");
  return (
    <RenderBadge
      label={`memo + primitive prop (label="${label}")`}
      count={n}
      tone="blocked"
    />
  );
});

const ObjectChild = memo(function ObjectChild({
  config,
}: {
  config: { mode: string };
}) {
  const n = useRenderCount("memo/ObjectChild");
  return (
    <RenderBadge
      label={`memo + object prop (config.mode="${config.mode}")`}
      count={n}
    />
  );
});

const CallbackChild = memo(function CallbackChild({
  onPing,
}: {
  onPing: () => void;
}) {
  const n = useRenderCount("memo/CallbackChild");
  return (
    <div className="space-y-1">
      <RenderBadge label="memo + inline callback prop" count={n} />
      <button
        onClick={onPing}
        className="mono text-[11px] text-[var(--muted)] underline"
      >
        onPing 호출
      </button>
    </div>
  );
});

/** 비교 대상. memo를 아예 쓰지 않은 자식. */
function PlainChild() {
  const n = useRenderCount("memo/PlainChild");
  return <RenderBadge label="memo 없음" count={n} />;
}

export function Runner() {
  const [count, setCount] = useState(0);

  // 렌더할 때마다 새로 만들어지는 값들. 값은 같지만 참조가 다르다.
  const inlineConfig = { mode: "fixed" };
  const inlineCallback = () => console.log("[ping]");

  return (
    <div>
      <Row>
        <Button onClick={() => setCount((c) => c + 1)}>
          부모 상태 변경 (count={count})
        </Button>
      </Row>

      <div className="mt-4 space-y-2">
        <PrimitiveChild label="fixed" />
        <ObjectChild config={inlineConfig} />
        <CallbackChild onPing={inlineCallback} />
        <PlainChild />
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-[var(--muted)]">
        네 자식 모두 화면에 보이는 값은 변하지 않는다. 그런데도 렌더 횟수가
        갈린다. Profiler에서 각 자식의 &quot;Why did this render?&quot;로 어떤 prop이
        바뀌었다고 나오는지 확인한다.
      </p>
    </div>
  );
}
