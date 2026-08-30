"use client";

import { Button, LogPanel, Row, useLog } from "@/components/lab-ui";
import { level1, rejectLater } from "./thrower";

export function Runner() {
  const { lines, log, clear } = useLog();

  function throwUncaught() {
    log("uncaught 에러를 던진다");
    level1("uncaught");
  }

  function throwCaught() {
    log("try/catch로 감싼 에러를 던진다");
    try {
      level1("caught");
    } catch (err) {
      log(`catch에서 잡음: ${(err as Error).message}`);
    }
  }

  function rejectUnhandled() {
    log("처리하지 않은 Promise rejection을 만든다");
    void rejectLater("unhandled");
  }

  function rejectAwaited() {
    log("await + try/catch로 감싼 rejection");
    (async () => {
      try {
        await rejectLater("awaited");
      } catch (err) {
        log(`catch에서 잡음: ${(err as Error).message}`);
      }
    })();
  }

  return (
    <div>
      <Row>
        <Button onClick={throwUncaught} tone="danger">
          동기 throw (uncaught)
        </Button>
        <Button onClick={throwCaught}>동기 throw (try/catch)</Button>
        <Button onClick={rejectUnhandled} tone="danger">
          Promise reject (unhandled)
        </Button>
        <Button onClick={rejectAwaited}>Promise reject (await + catch)</Button>
      </Row>

      <p className="mt-4 text-[12px] leading-relaxed text-[var(--muted)]">
        Sources → Pause on uncaught exceptions만 켠 상태와, caught까지 켠 상태를
        각각 비교한다. 멈춘 지점에서 Call Stack이 level3 → level2 → level1 →
        핸들러 순으로 쌓이는지, Scope에 kind 값이 보이는지 확인한다.
      </p>

      <LogPanel lines={lines} onClear={clear} />
    </div>
  );
}
