"use client";

import { useState } from "react";
import { Button, KV, LogPanel, Row, useLog } from "@/components/lab-ui";
import { loadOfferSummary } from "./requester";

export function Runner() {
  const { lines, log, clear } = useLog();
  const [busy, setBusy] = useState(false);

  // 이 핸들러 → loadOfferSummary → fetchDelayed 순서로 스택이 쌓인다.
  async function handleClick() {
    setBusy(true);
    log("클릭 → loadOfferSummary(500) 호출");
    try {
      const data = await loadOfferSummary(500);
      log(`응답 token=${data.token}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Row>
        <Button onClick={handleClick} disabled={busy}>
          {busy ? "요청 중…" : "요청 보내기"}
        </Button>
      </Row>
      <div className="mt-4">
        <KV
          items={[
            ["요청 URL", "/api/delay?ms=500&label=offer-summary"],
            ["호출 경로", "Runner.handleClick → loadOfferSummary → fetchDelayed"],
            ["요청 코드 위치", "app/network/initiator/requester.ts"],
          ]}
        />
      </div>
      <LogPanel lines={lines} onClear={clear} />
    </div>
  );
}
