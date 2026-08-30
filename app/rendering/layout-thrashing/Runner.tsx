"use client";

import { useRef, useState } from "react";
import { Button, KV, LogPanel, Row, useLog } from "@/components/lab-ui";

const COUNT = 400;

export function Runner() {
  const { lines, log, clear } = useLog();
  const containerRef = useRef<HTMLDivElement>(null);
  const [times, setTimes] = useState<{ bad?: number; good?: number }>({});

  function items(): HTMLElement[] {
    const el = containerRef.current;
    if (!el) return [];
    return Array.from(el.querySelectorAll<HTMLElement>(".thrash-item"));
  }

  function reset() {
    for (const el of items()) el.style.height = "6px";
    log("높이 초기화");
  }

  // 나쁜 방식: 읽기와 쓰기를 번갈아 한다. 매 반복마다 레이아웃이 강제로 다시 계산된다.
  function runBad() {
    const list = items();
    const t0 = performance.now();
    list.forEach((el) => {
      const height = el.offsetHeight; // read
      el.style.height = `${height + 1}px`; // write
    });
    const ms = Math.round(performance.now() - t0);
    setTimes((p) => ({ ...p, bad: ms }));
    log(`섞어 쓰기 ${ms}ms (${list.length}개)`);
  }

  // 좋은 방식: 읽기를 모두 끝낸 뒤 쓴다.
  function runGood() {
    const list = items();
    const t0 = performance.now();
    const heights = list.map((el) => el.offsetHeight); // read all
    list.forEach((el, index) => {
      el.style.height = `${heights[index] + 1}px`; // write all
    });
    const ms = Math.round(performance.now() - t0);
    setTimes((p) => ({ ...p, good: ms }));
    log(`나눠 쓰기 ${ms}ms (${list.length}개)`);
  }

  return (
    <div>
      <Row>
        <Button onClick={runBad}>섞어 쓰기 (read → write 반복)</Button>
        <Button onClick={runGood}>나눠 쓰기 (read 전부 → write 전부)</Button>
        <Button onClick={reset}>높이 초기화</Button>
      </Row>

      <div className="mt-4">
        <KV
          items={[
            ["섞어 쓰기", times.bad !== undefined ? `${times.bad}ms` : "—"],
            ["나눠 쓰기", times.good !== undefined ? `${times.good}ms` : "—"],
            ["요소 개수", String(COUNT)],
          ]}
        />
      </div>

      <div
        ref={containerRef}
        className="mt-4 max-h-64 overflow-auto rounded border border-[var(--line)] p-2"
      >
        {Array.from({ length: COUNT }, (_, i) => (
          <div key={i} className="thrash-item" style={{ height: 6 }} />
        ))}
      </div>

      <LogPanel lines={lines} onClear={clear} />
    </div>
  );
}
