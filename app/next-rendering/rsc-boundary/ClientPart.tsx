"use client";

import { useEffect, useState } from "react";
import { KV } from "@/components/lab-ui";

// 이 문자열은 클라이언트 번들에 포함된다. Sources에서 검색하면 찾을 수 있다.
const CLIENT_ONLY_MARKER = "CLIENT_BUNDLE_MARKER_9f3a";

export function ClientPart() {
  const [hydrated, setHydrated] = useState(false);

  console.log(
    `[${typeof window === "undefined" ? "server prerender" : "browser"}] ClientPart 렌더`,
    CLIENT_ONLY_MARKER,
  );

  useEffect(() => {
    setHydrated(true);
    console.log("[client] ClientPart hydrate 완료");
  }, []);

  return (
    <div className="rounded border border-[var(--line)] bg-[var(--panel)] p-3">
      <div className="mono mb-2 text-[11px] text-[var(--accent)]">
        Client Component
      </div>
      <KV
        items={[
          ["번들 마커", CLIENT_ONLY_MARKER],
          ["hydrated", String(hydrated)],
          ["실행 위치", "초기 서버 HTML 생성 + 브라우저 hydration; effect는 브라우저"],
        ]}
      />
    </div>
  );
}
