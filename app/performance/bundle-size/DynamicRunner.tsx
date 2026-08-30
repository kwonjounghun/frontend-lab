"use client";

import { useState } from "react";
import { Button, KV, LogPanel, Row, useLog } from "@/components/lab-ui";

export function DynamicRunner() {
  const { lines, log, clear } = useLog();
  const [result, setResult] = useState<string>("—");
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    log("dynamic import 시작 — 지금 Network 탭에 새 청크가 나타나는지 본다");
    const t0 = performance.now();
    // 이 import는 별도 청크로 분리된다. 버튼을 누르기 전에는 내려오지 않는다.
    const lodash = await import("lodash");
    const ms = Math.round(performance.now() - t0);
    const value = lodash.chunk(lodash.range(0, 12), 4);
    log(`청크 로드 완료 ${ms}ms`);
    setResult(JSON.stringify(value));
    setLoading(false);
  }

  return (
    <div>
      <Row>
        <Button onClick={run} disabled={loading}>
          lodash를 dynamic import로 불러오기
        </Button>
      </Row>
      <div className="mt-4">
        <KV items={[["결과", result]]} />
      </div>
      <LogPanel lines={lines} onClear={clear} />
    </div>
  );
}
