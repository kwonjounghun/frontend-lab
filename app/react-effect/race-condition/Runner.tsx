"use client";

import { useRef, useState } from "react";
import { Button, KV, LogPanel, Row, Toggle, useLog } from "@/components/lab-ui";

type Query = { q: string; delay: number };

const SLOW: Query = { q: "A", delay: 1500 };
const FAST: Query = { q: "B", delay: 300 };

export function Runner() {
  const { lines, log, clear } = useLog();
  const [guard, setGuard] = useState(false);
  const [shown, setShown] = useState<string>("—");
  const [busy, setBusy] = useState(false);
  const latest = useRef(0);

  async function send(query: Query) {
    const seq = ++latest.current;
    log(`요청 #${seq} q=${query.q} delay=${query.delay}ms 시작`);
    const res = await fetch(
      `/api/search?q=${query.q}&delay=${query.delay}`,
    );
    const data = await res.json();
    log(`요청 #${seq} q=${query.q} 응답 도착`);

    // 가드가 켜져 있으면 최신 요청이 아닌 응답은 버린다.
    if (guard && seq !== latest.current) {
      log(`요청 #${seq} 응답 버림 (최신은 #${latest.current})`);
      return;
    }
    setShown(`${data.q} → ${data.results[0]}`);
    log(`화면 갱신: q=${data.q}`);
  }

  async function runBoth() {
    setBusy(true);
    clear();
    latest.current = 0;
    // 느린 A를 먼저 보내고, 곧바로 빠른 B를 보낸다.
    const a = send(SLOW);
    await new Promise((r) => setTimeout(r, 100));
    const b = send(FAST);
    await Promise.all([a, b]);
    setBusy(false);
  }

  return (
    <div>
      <Row>
        <Button onClick={runBoth} disabled={busy}>
          A(1500ms) 보내고 100ms 뒤 B(300ms) 보내기
        </Button>
        <Toggle
          label="stale 응답 무시 가드"
          checked={guard}
          onChange={setGuard}
        />
      </Row>

      <div className="mt-4">
        <KV
          items={[
            ["마지막으로 보낸 검색어", "B"],
            ["화면에 표시된 결과", shown],
            ["가드", guard ? "켬" : "끔"],
          ]}
        />
      </div>

      <LogPanel lines={lines} onClear={clear} />
    </div>
  );
}
