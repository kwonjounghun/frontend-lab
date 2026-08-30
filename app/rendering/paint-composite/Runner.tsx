"use client";

import { useState } from "react";
import { Button, Row, Toggle } from "@/components/lab-ui";

export function Runner() {
  const [widthOn, setWidthOn] = useState(true);
  const [transformOn, setTransformOn] = useState(true);

  function block() {
    const start = performance.now();
    while (performance.now() - start < 1500) {
      // main thread를 막는다. 어느 쪽 애니메이션이 계속 도는지 본다.
    }
  }

  return (
    <div>
      <Row>
        <Toggle label="width 애니메이션" checked={widthOn} onChange={setWidthOn} />
        <Toggle
          label="transform 애니메이션"
          checked={transformOn}
          onChange={setTransformOn}
        />
        <Button onClick={block}>main thread 1500ms 블로킹</Button>
      </Row>

      <div className="mt-6 space-y-6">
        <div>
          <div className="mono mb-1 text-[11px] text-[var(--muted)]">
            width 변경 — layout → paint → composite
          </div>
          <div style={{ height: 40 }}>
            {widthOn && <div className="anim-width" />}
          </div>
        </div>

        <div>
          <div className="mono mb-1 text-[11px] text-[var(--muted)]">
            transform 변경 — composite만
          </div>
          <div style={{ height: 40 }}>
            {transformOn && <div className="anim-transform" />}
          </div>
        </div>
      </div>

      <p className="mt-5 text-[12px] leading-relaxed text-[var(--muted)]">
        Rendering 패널에서 Paint flashing을 켜고 두 영역을 비교한다. 그다음
        블로킹 버튼을 눌러 어느 쪽이 계속 움직이는지 본다.
      </p>
    </div>
  );
}
