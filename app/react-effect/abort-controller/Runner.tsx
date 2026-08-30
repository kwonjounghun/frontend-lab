"use client";

import { useEffect, useState } from "react";
import { KV, LogPanel, Row, Toggle, useLog } from "@/components/lab-ui";

export function Runner() {
  const { lines, log, clear } = useLog();
  const [abortOn, setAbortOn] = useState(true);
  const [term, setTerm] = useState("");
  const [result, setResult] = useState("—");

  useEffect(() => {
    if (!term) return;
    const controller = new AbortController();

    log(`요청 시작 q=${term}`);
    fetch(`/api/search?q=${encodeURIComponent(term)}&delay=1200`, {
      signal: abortOn ? controller.signal : undefined,
    })
      .then((res) => res.json())
      .then((data) => {
        log(`응답 도착 q=${data.q}`);
        setResult(`${data.q} → ${data.results[0]}`);
      })
      .catch((err: unknown) => {
        // AbortError는 실패가 아니라 "우리가 취소한 것"이다. 일반 에러와 구분한다.
        if (err instanceof Error && err.name === "AbortError") {
          log(`요청 취소됨 q=${term} (AbortError)`);
          return;
        }
        log(`요청 실패 q=${term} (${String(err)})`);
      });

    return () => {
      if (abortOn) controller.abort();
    };
  }, [term, abortOn, log]);

  return (
    <div>
      <Row>
        <Toggle
          label="입력이 바뀌면 이전 요청 abort"
          checked={abortOn}
          onChange={setAbortOn}
        />
      </Row>

      <div className="mt-4">
        <input
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="한 글자씩 빠르게 입력한다 (요청 지연 1200ms)"
          className="mono w-full rounded border border-[var(--line)] bg-[var(--panel)] px-3 py-2 text-[13px]"
        />
      </div>

      <div className="mt-4">
        <KV
          items={[
            ["현재 입력", term || "—"],
            ["화면에 표시된 결과", result],
            ["abort", abortOn ? "켬" : "끔"],
          ]}
        />
      </div>

      <p className="mt-3 text-[12px] leading-relaxed text-[var(--muted)]">
        abort를 끄면 취소되지 않은 이전 요청들이 모두 완료되어 화면을 덮어쓴다.
        Network 탭 Status 열에서 (canceled)가 생기는지 비교한다.
      </p>

      <LogPanel lines={lines} onClear={clear} />
    </div>
  );
}
