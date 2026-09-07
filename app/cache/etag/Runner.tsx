"use client";

import { useState } from "react";
import { Button } from "@/components/lab-ui";
import { HttpProbe } from "@/components/HttpProbe";

export function Runner() {
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState("");

  async function advance() {
    setUpdating(true);
    setMessage("");
    try {
      const res = await fetch("/api/cache/etag/version", { method: "POST" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: { version: number } = await res.json();
      setMessage(`버전을 v${data.version}로 올렸다. 같은 URL을 다시 요청해 비교한다.`);
    } catch (error) {
      setMessage(`버전 변경 실패: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div>
      <HttpProbe
        url="/api/cache/etag"
        headerKeys={["etag", "cache-control"]}
        bodyField="version"
        disabled={updating}
        extraButtons={(busy) => (
          <Button onClick={advance} disabled={busy || updating}>
            {updating ? "버전 변경 중…" : "리소스 버전 올리기"}
          </Button>
        )}
      />
      {message && <p className="mono mt-3 text-[12px]" role="status">{message}</p>}
      <p className="mt-3 text-[12px] leading-relaxed text-[var(--muted)]">
        먼저 같은 URL을 두 번 요청한다. Network에서는 200 다음에 304가 보인다.
        버전을 올린 뒤 다시 요청하면 이전 if-none-match를 보내지만 새 ETag와
        달라서 200이 된다. 다음 반복 요청은 다시 304다. Disable cache는 끈다.
      </p>
      <p className="mt-2 text-[12px] leading-relaxed text-[var(--muted)]">
        자동 재검증의 304는 브라우저가 저장된 본문과 합쳐 fetch에 전달하므로 위
        표에는 200과 기존 본문 크기가 보인다. 실제 304와 전송량은 Network에서
        확인한다. 실험 버전은 이 브라우저의 쿠키에 유지하며, 별도 POST URL로
        변경해 GET URL의 저장본을 남긴다.
      </p>
    </div>
  );
}
