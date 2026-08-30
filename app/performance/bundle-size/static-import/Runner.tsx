"use client";

import _ from "lodash";
import { useState } from "react";
import { Button, KV, Row } from "@/components/lab-ui";

/**
 * 네임스페이스 전체를 정적 import한다.
 * 개별 named import는 트리 셰이킹으로 대부분 제거되어 크기 차이가 드러나지 않는다.
 * 여기서는 "라이브러리를 통째로 들고 온다"는 흔한 실수를 그대로 재현한다.
 */
export function Runner() {
  const [result, setResult] = useState<string>("—");

  function run() {
    const value = {
      chunk: _.chunk(_.range(0, 12), 4),
      grouped: Object.keys(_.groupBy(_.range(0, 10), (n) => n % 3)),
      sum: _.sum(_.range(0, 100)),
      camel: _.camelCase("frontend lab bundle size"),
    };
    setResult(JSON.stringify(value));
  }

  return (
    <div>
      <Row>
        <Button onClick={run}>정적 import한 lodash 사용</Button>
      </Row>
      <div className="mt-4">
        <KV items={[["결과", result]]} />
      </div>
    </div>
  );
}
