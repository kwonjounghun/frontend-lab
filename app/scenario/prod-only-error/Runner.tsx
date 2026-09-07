"use client";

import { useEffect, useState } from "react";
import { Button, KV, LogPanel, Row, useLog } from "@/components/lab-ui";
import { RenderCountValue, useRenderCount } from "@/components/RenderCount";

// 빌드 시점에 치환된다. NEXT_PUBLIC_ 접두사가 없으면 클라이언트에서는 undefined다.
const PUBLIC_VAR = process.env.NEXT_PUBLIC_LAB_FLAG;

export function Runner() {
  const { lines, log, clear } = useLog();
  const renderCount = useRenderCount();
  const [privateVar, setPrivateVar] = useState("—");
  const [effectCount, setEffectCount] = useState(0);
  const [chunkStatus, setChunkStatus] = useState("—");
  const [minifiedName, setMinifiedName] = useState("—");

  useEffect(() => {
    // Client Component도 서버에서 프리렌더된다. 비공개 서버 값이 HTML에 담기지
    // 않도록 브라우저에서만 읽고, 접두사 없는 값이 undefined인지 관찰한다.
    setPrivateVar(String(process.env.LAB_SECRET));
    // Strict Mode가 렌더와 effect 중 무엇을 두 번 하는지가 관찰 대상이다.
    setEffectCount((c) => c + 1);
    log("effect 실행");
  }, [log]);

  function checkFunctionName() {
    function calculateOfferReward() {
      return 1;
    }
    // production build에서는 이 이름이 압축되어 바뀔 수 있다.
    setMinifiedName(calculateOfferReward.name || "(이름 없음)");
    log(`함수 이름: ${calculateOfferReward.name}`);
  }

  async function loadChunk() {
    setChunkStatus("로드 중…");
    try {
      const mod = await import("lodash");
      setChunkStatus(`성공 (lodash.range 사용 가능: ${typeof mod.range})`);
      log("dynamic import 성공");
    } catch (err) {
      setChunkStatus(`실패: ${String(err)}`);
      log("dynamic import 실패 — 청크가 404인지 Network에서 확인한다");
    }
  }

  return (
    <div>
      <div className="mono mb-2 text-[11px] uppercase tracking-wider text-[var(--muted)]">
        1. 환경 변수 — 접두사에 따라 클라이언트 노출이 갈린다
      </div>
      <KV
        items={[
          ["NEXT_PUBLIC_LAB_FLAG", String(PUBLIC_VAR)],
          ["LAB_SECRET (클라이언트에서 읽기)", privateVar],
          ["NODE_ENV", process.env.NODE_ENV],
        ]}
      />

      <div className="mono mb-2 mt-6 text-[11px] uppercase tracking-wider text-[var(--muted)]">
        2. Strict Mode — dev에만 있다. 무엇이 두 배가 되는가
      </div>
      <KV
        items={[
          [
            "render 호출 수",
            <RenderCountValue key="renders" count={renderCount} />,
          ],
          ["effect 실행 횟수", String(effectCount)],
        ]}
      />

      <div className="mono mb-2 mt-6 text-[11px] uppercase tracking-wider text-[var(--muted)]">
        3. minify — 함수 이름이 살아남는가
      </div>
      <Row>
        <Button onClick={checkFunctionName}>함수 이름 확인</Button>
      </Row>
      <div className="mt-2">
        <KV items={[["Function.name", minifiedName]]} />
      </div>

      <div className="mono mb-2 mt-6 text-[11px] uppercase tracking-wider text-[var(--muted)]">
        4. dynamic import — 배포본에서 청크가 실제로 존재하는가
      </div>
      <Row>
        <Button onClick={loadChunk}>청크 불러오기</Button>
      </Row>
      <div className="mt-2">
        <KV items={[["결과", chunkStatus]]} />
      </div>

      <p className="mt-6 text-[12px] leading-relaxed text-[var(--muted)]">
        같은 화면을 <code>next dev</code>와 <code>next build &amp;&amp; next start</code>,
        그리고 배포본에서 각각 열어 네 값의 차이를 비교한다. 환경 변수를 직접
        확인하려면 프로젝트 루트에 <code>.env.local</code>을 만들고
        <code> NEXT_PUBLIC_LAB_FLAG</code>와 <code>LAB_SECRET</code>을 넣은 뒤 다시
        실행한다.
      </p>

      <LogPanel lines={lines} onClear={clear} />
    </div>
  );
}
