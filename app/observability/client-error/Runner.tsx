"use client";

import { useEffect, useState } from "react";
import { Button, LogPanel, Row, useLog } from "@/components/lab-ui";
import { collect } from "@/lib/observability/collect";

type Captured = { kind: string; message: string; hasStack: boolean };

export function Runner() {
  const { lines, log, clear } = useLog();
  const [captured, setCaptured] = useState<Captured[]>([]);

  useEffect(() => {
    function onError(event: ErrorEvent) {
      const item: Captured = {
        kind: "error",
        message: event.message,
        hasStack: Boolean(event.error?.stack),
      };
      setCaptured((prev) => [...prev, item]);
      log(`window error 이벤트: ${event.message}`);
      collect({
        type: "client-error",
        kind: "error",
        message: event.message,
        stack: event.error?.stack ?? null,
        source: event.filename,
        line: event.lineno,
      });
    }

    function onRejection(event: PromiseRejectionEvent) {
      const reason = event.reason;
      const message = reason instanceof Error ? reason.message : String(reason);
      setCaptured((prev) => [
        ...prev,
        {
          kind: "unhandledrejection",
          message,
          hasStack: reason instanceof Error && Boolean(reason.stack),
        },
      ]);
      log(`unhandledrejection 이벤트: ${message}`);
      collect({
        type: "client-error",
        kind: "unhandledrejection",
        message,
        stack: reason instanceof Error ? reason.stack : null,
      });
    }

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, [log]);

  return (
    <div>
      <Row>
        <Button
          tone="danger"
          onClick={() => {
            // 핸들러 안에서 던진 동기 에러는 window error 이벤트로 올라온다.
            setTimeout(() => {
              throw new Error("전역 리스너 테스트: 동기 throw");
            }, 0);
          }}
        >
          동기 throw
        </Button>
        <Button
          tone="danger"
          onClick={() => {
            void Promise.reject(new Error("전역 리스너 테스트: Promise reject"));
          }}
        >
          Promise reject
        </Button>
        <Button
          onClick={() => {
            try {
              throw new Error("이미 잡은 에러");
            } catch (err) {
              log(`try/catch로 잡음 — 전역 리스너에는 오지 않는다`);
              // 수집하고 싶다면 catch에서 직접 보내야 한다.
              collect({
                type: "client-error",
                kind: "handled",
                message: (err as Error).message,
                stack: (err as Error).stack ?? null,
              });
            }
          }}
        >
          try/catch로 잡은 에러 (직접 수집)
        </Button>
      </Row>

      <div className="mt-5">
        <div className="mono mb-1 text-[11px] uppercase tracking-wider text-[var(--muted)]">
          전역 리스너가 잡은 것
        </div>
        <table className="mono w-full border-collapse text-[12px]">
          <thead>
            <tr className="text-left text-[var(--muted)]">
              <th className="border-b border-[var(--line)] py-1.5 pr-3">kind</th>
              <th className="border-b border-[var(--line)] py-1.5 pr-3">
                message
              </th>
              <th className="border-b border-[var(--line)] py-1.5">stack</th>
            </tr>
          </thead>
          <tbody>
            {captured.length === 0 && (
              <tr>
                <td colSpan={3} className="py-3 text-[var(--muted)]">
                  —
                </td>
              </tr>
            )}
            {captured.map((c, i) => (
              <tr key={i}>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {c.kind}
                </td>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {c.message}
                </td>
                <td className="border-b border-[var(--line)] py-1.5">
                  {c.hasStack ? "있음" : "없음"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-[12px] leading-relaxed text-[var(--muted)]">
        Network 탭을 <code>/api/log</code>로 필터하고 각 요청의 Request Payload를
        본다. 세 번째 버튼은 전역 리스너에 잡히지 않는다 — 수집하려면 catch에서
        직접 보내야 한다는 뜻이다.
      </p>

      <LogPanel lines={lines} onClear={clear} />
    </div>
  );
}
