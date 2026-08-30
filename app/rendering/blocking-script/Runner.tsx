"use client";

import { useEffect, useRef, useState } from "react";
import { Button, KV, LogPanel, Row, useLog } from "@/components/lab-ui";

export function Runner() {
  const { lines, log, clear } = useLog();
  const [tick, setTick] = useState(0);
  const [blockMs, setBlockMs] = useState(1000);
  const [typed, setTyped] = useState("");
  const clickedAt = useRef<number | null>(null);

  // main thread가 막히면 이 타이머도 함께 멈춘다.
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 100);
    return () => clearInterval(id);
  }, []);

  function block() {
    log(`동기 루프 시작 (${blockMs}ms)`);
    const start = performance.now();
    // 의도적인 동기 블로킹. 이 사이 브라우저는 아무것도 그리지 못한다.
    while (performance.now() - start < blockMs) {
      // busy wait
    }
    log(`동기 루프 종료 (실제 ${Math.round(performance.now() - start)}ms)`);
  }

  function blockThenLog() {
    clickedAt.current = performance.now();
    block();
  }

  return (
    <div>
      <Row>
        <Button onClick={blockThenLog}>main thread {blockMs}ms 블로킹</Button>
        <label className="mono flex items-center gap-2 text-[12px] text-[var(--muted)]">
          blockMs
          <input
            type="number"
            value={blockMs}
            step={250}
            min={0}
            max={5000}
            onChange={(e) => setBlockMs(Number(e.target.value))}
            className="mono w-24 rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[12px]"
          />
        </label>
      </Row>

      <div className="mt-5 flex items-center gap-6">
        <div>
          <div className="mono mb-1 text-[11px] text-[var(--muted)]">
            setInterval 카운터 (100ms)
          </div>
          <div className="mono text-2xl">{tick}</div>
        </div>
        <div>
          <div className="mono mb-1 text-[11px] text-[var(--muted)]">
            CSS transform 애니메이션
          </div>
          <div className="lab-spinner" />
        </div>
        <div className="flex-1">
          <div className="mono mb-1 text-[11px] text-[var(--muted)]">
            width 애니메이션
          </div>
          <div className="anim-width" />
        </div>
      </div>

      <div className="mt-5">
        <div className="mono mb-1 text-[11px] text-[var(--muted)]">
          블로킹 중에 여기에 타이핑해 본다
        </div>
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          placeholder="입력이 언제 반영되는가"
          className="mono w-full rounded border border-[var(--line)] bg-[var(--panel)] px-3 py-2 text-[13px]"
        />
      </div>

      <div className="mt-4">
        <KV
          items={[
            ["관찰 대상 1", "카운터가 멈추는가"],
            ["관찰 대상 2", "두 애니메이션 중 어느 쪽이 멈추는가"],
            ["관찰 대상 3", "타이핑이 언제 화면에 나타나는가"],
          ]}
        />
      </div>

      <LogPanel lines={lines} onClear={clear} />
    </div>
  );
}
