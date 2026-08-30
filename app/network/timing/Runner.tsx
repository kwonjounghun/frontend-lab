"use client";

import { useState } from "react";
import { Button, KV, LogPanel, Row, useLog } from "@/components/lab-ui";

type Result = { label: string; ms: number; bytes: number };

export function Runner() {
  const { lines, log, clear } = useLog();
  const [busy, setBusy] = useState<string | null>(null);
  const [last, setLast] = useState<Result | null>(null);

  async function run(label: string, url: string) {
    setBusy(label);
    log(`${label} 요청 시작`);
    const t0 = performance.now();
    const res = await fetch(url);
    const text = await res.text();
    const ms = Math.round(performance.now() - t0);
    // 브라우저가 디코딩한 뒤 크기다. Network 탭의 Size(전송량)와는 다를 수 있다.
    const bytes = new TextEncoder().encode(text).length;
    log(`${label} 완료 ${ms}ms / 본문 ${bytes.toLocaleString()}B`);
    setLast({ label, ms, bytes });
    setBusy(null);
  }

  return (
    <div>
      <Row>
        <Button
          onClick={() => run("slow-ttfb", "/api/slow-ttfb?ms=2000")}
          disabled={busy !== null}
        >
          slow-ttfb (2000ms 대기 후 작은 응답)
        </Button>
        <Button
          onClick={() => run("large-json", "/api/large-json?rows=12000")}
          disabled={busy !== null}
        >
          large-json (즉시 응답, 큰 본문)
        </Button>
      </Row>

      <div className="mt-4">
        <KV
          items={[
            ["마지막 실행", last ? last.label : "—"],
            ["fetch 총 소요", last ? `${last.ms}ms` : "—"],
            ["디코딩 후 본문 크기", last ? `${last.bytes.toLocaleString()}B` : "—"],
          ]}
        />
      </div>

      <p className="mt-3 text-[12px] leading-relaxed text-[var(--muted)]">
        여기 찍히는 값은 fetch 전체 시간이다. TTFB와 Download의 분해는 화면이
        아니라 Network → Timing에서 읽는다.
      </p>

      <LogPanel lines={lines} onClear={clear} />
    </div>
  );
}
