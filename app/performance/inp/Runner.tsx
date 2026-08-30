"use client";

import { useEffect, useState } from "react";
import { Button, KV, LogPanel, Row, useLog } from "@/components/lab-ui";

type EventEntry = {
  name: string;
  duration: number;
  inputDelay: number;
  processing: number;
};

export function Runner() {
  const { lines, log, clear } = useLog();
  const [count, setCount] = useState(0);
  const [entries, setEntries] = useState<EventEntry[]>([]);

  useEffect(() => {
    if (!("PerformanceObserver" in window)) return;
    const obs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const e = entry as PerformanceEntry & {
          processingStart: number;
          processingEnd: number;
          interactionId?: number;
        };
        if (!e.interactionId) continue;
        setEntries((prev) =>
          [
            ...prev,
            {
              name: e.name,
              duration: Math.round(e.duration),
              inputDelay: Math.round(e.processingStart - e.startTime),
              processing: Math.round(e.processingEnd - e.processingStart),
            },
          ].slice(-12),
        );
      }
    });
    try {
      obs.observe({ type: "event", buffered: true, durationThreshold: 16 });
    } catch {
      // durationThreshold를 지원하지 않는 브라우저에서는 관측을 건너뛴다.
    }
    return () => obs.disconnect();
  }, []);

  function busy(ms: number) {
    const start = performance.now();
    while (performance.now() - start < ms) {
      // busy wait
    }
  }

  function fastClick() {
    setCount((c) => c + 1);
  }

  function heavyClick() {
    log("핸들러에서 300ms 동기 계산");
    busy(300);
    setCount((c) => c + 1);
  }

  function deferredClick() {
    // 화면 갱신을 먼저 하고 무거운 계산은 다음 프레임으로 미룬다.
    setCount((c) => c + 1);
    requestAnimationFrame(() => {
      setTimeout(() => {
        log("다음 프레임에서 300ms 계산");
        busy(300);
      }, 0);
    });
  }

  function blockThenClick() {
    log("2000ms 블로킹 시작 — 이 사이에 아래 버튼들을 눌러 본다");
    busy(2000);
    log("블로킹 종료");
  }

  return (
    <div>
      <Row>
        <Button onClick={fastClick}>가벼운 클릭</Button>
        <Button onClick={heavyClick}>핸들러에서 300ms 계산</Button>
        <Button onClick={deferredClick}>계산을 다음 프레임으로 미루기</Button>
        <Button onClick={blockThenClick} tone="danger">
          2000ms 선블로킹
        </Button>
      </Row>

      <div className="mt-4">
        <KV items={[["클릭 카운트", String(count)]]} />
      </div>

      <div className="mt-5">
        <div className="mono mb-1 text-[11px] uppercase tracking-wider text-[var(--muted)]">
          event timing (interactionId 있는 항목만)
        </div>
        <table className="mono w-full border-collapse text-[12px]">
          <thead>
            <tr className="text-left text-[var(--muted)]">
              <th className="border-b border-[var(--line)] py-1.5 pr-3">event</th>
              <th className="border-b border-[var(--line)] py-1.5 pr-3">
                duration
              </th>
              <th className="border-b border-[var(--line)] py-1.5 pr-3">
                input delay
              </th>
              <th className="border-b border-[var(--line)] py-1.5">processing</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 && (
              <tr>
                <td colSpan={4} className="py-3 text-[var(--muted)]">
                  —
                </td>
              </tr>
            )}
            {entries.map((e, i) => (
              <tr key={i}>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {e.name}
                </td>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {e.duration}ms
                </td>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {e.inputDelay}ms
                </td>
                <td className="border-b border-[var(--line)] py-1.5">
                  {e.processing}ms
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <LogPanel lines={lines} onClear={clear} />
    </div>
  );
}
