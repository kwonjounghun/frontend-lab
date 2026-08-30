"use client";

import { useState } from "react";
import { Button, KV, LogPanel, Row, useLog } from "@/components/lab-ui";

const ENDPOINTS = [
  "/api/waterfall/a?ms=500",
  "/api/waterfall/b?ms=500",
  "/api/waterfall/c?ms=500",
] as const;

export function Runner() {
  const { lines, log, clear } = useLog();
  const [busy, setBusy] = useState(false);
  const [totals, setTotals] = useState<{ seq?: number; par?: number }>({});

  async function runSequential() {
    setBusy(true);
    clear();
    const t0 = performance.now();
    for (const url of ENDPOINTS) {
      const s = performance.now();
      log(`시작 ${url}  (+${Math.round(s - t0)}ms)`);
      await fetch(url);
      log(`완료 ${url}  (+${Math.round(performance.now() - t0)}ms)`);
    }
    const total = Math.round(performance.now() - t0);
    log(`순차 총 ${total}ms`);
    setTotals((p) => ({ ...p, seq: total }));
    setBusy(false);
  }

  async function runParallel() {
    setBusy(true);
    clear();
    const t0 = performance.now();
    await Promise.all(
      ENDPOINTS.map(async (url) => {
        log(`시작 ${url}  (+${Math.round(performance.now() - t0)}ms)`);
        await fetch(url);
        log(`완료 ${url}  (+${Math.round(performance.now() - t0)}ms)`);
      }),
    );
    const total = Math.round(performance.now() - t0);
    log(`병렬 총 ${total}ms`);
    setTotals((p) => ({ ...p, par: total }));
    setBusy(false);
  }

  return (
    <div>
      <Row>
        <Button onClick={runSequential} disabled={busy}>
          순차 호출 (await A → B → C)
        </Button>
        <Button onClick={runParallel} disabled={busy}>
          병렬 호출 (Promise.all)
        </Button>
      </Row>

      <div className="mt-4">
        <KV
          items={[
            ["순차 총 시간", totals.seq ? `${totals.seq}ms` : "—"],
            ["병렬 총 시간", totals.par ? `${totals.par}ms` : "—"],
            ["각 API 지연", "500ms"],
          ]}
        />
      </div>

      <p className="mt-3 text-[12px] leading-relaxed text-[var(--muted)]">
        Network 탭에서 Preserve log를 켜고, 두 실행의 막대 시작 위치를 비교한다.
      </p>

      <LogPanel lines={lines} onClear={clear} />
    </div>
  );
}
