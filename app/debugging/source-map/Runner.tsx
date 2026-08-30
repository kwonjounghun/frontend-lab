"use client";

import { useState } from "react";
import { Button, KV, Row } from "@/components/lab-ui";
import { loadOfferFromServer } from "./deepFailure";

export function Runner() {
  const [stack, setStack] = useState<string>("—");

  function trigger() {
    try {
      loadOfferFromServer();
    } catch (err) {
      const e = err as Error;
      console.error("[source-map 실험]", e);
      setStack(e.stack ?? e.message);
    }
  }

  return (
    <div>
      <Row>
        <Button onClick={trigger} tone="danger">
          중첩된 함수에서 TypeError 발생시키기
        </Button>
      </Row>

      <div className="mt-4">
        <KV
          items={[
            ["에러 발생 위치", "app/debugging/source-map/deepFailure.ts"],
            ["호출 경로", "loadOfferFromServer → normalizeOffer → readReward"],
            ["NODE_ENV", process.env.NODE_ENV],
          ]}
        />
      </div>

      <div className="mt-4">
        <div className="mono mb-1 text-[11px] uppercase tracking-wider text-[var(--muted)]">
          잡아서 화면에 찍은 stack
        </div>
        <pre className="mono max-h-64 overflow-auto rounded border border-[var(--line)] bg-[#0e1114] p-3 text-[12px] leading-relaxed">
          {stack}
        </pre>
      </div>

      <p className="mt-3 text-[12px] leading-relaxed text-[var(--muted)]">
        여기 찍힌 stack은 브라우저가 source map을 적용하지 않은 원본 문자열이다.
        콘솔에 찍힌 같은 에러의 링크와 비교하면, DevTools가 source map으로 위치를
        복원해 주고 있다는 것을 알 수 있다. 이 프로젝트는 next.config.ts에서
        productionBrowserSourceMaps를 켜 두었으므로, 배포본에서도 복원이 된다.
        map을 끄고 싶으면 그 옵션을 false로 바꾼 뒤 다시 빌드해 비교한다.
      </p>
    </div>
  );
}
