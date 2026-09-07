"use client";

import { useState } from "react";
import { Button, KV, LogPanel, Row, Toggle, useLog } from "@/components/lab-ui";
import {
  appCacheSize,
  clearAppCache,
  readAppCache,
  writeAppCache,
} from "./appCache";

type Layer = "app" | "http" | "cdn";

const ENDPOINTS: Record<Layer, { url: string; desc: string }> = {
  app: {
    url: "/api/cache/no-store",
    desc: "서버는 매번 새 값을 준다. 앱 레벨 캐시만 stale을 만든다.",
  },
  http: {
    url: "/api/cache/max-age?maxAge=60",
    desc: "브라우저가 60초간 저장본을 쓴다.",
  },
  cdn: {
    url: "/api/cache/cdn?sMaxAge=60",
    desc: "브라우저 저장본은 즉시 만료되고, CDN 저장본은 s-maxage 동안 유효하다.",
  },
};

export function Runner() {
  const { lines, log, clear } = useLog();
  const [layer, setLayer] = useState<Layer>("app");
  const [appCacheOn, setAppCacheOn] = useState(true);
  const [token, setToken] = useState("—");
  const [cacheHeader, setCacheHeader] = useState("—");
  const [vercelCache, setVercelCache] = useState("—");
  const [size, setSize] = useState(0);

  async function load() {
    const conf = ENDPOINTS[layer];
    const key = conf.url;

    if (appCacheOn) {
      const cached = readAppCache(key, 30_000) as { token: string } | null;
      if (cached) {
        log(`앱 캐시 히트 — 요청이 나가지 않는다 (${key})`);
        setToken(cached.token);
        setCacheHeader("(요청 없음)");
        setVercelCache("(요청 없음)");
        setSize(appCacheSize());
        return;
      }
    }

    log(`요청 ${key}`);
    const res = await fetch(key);
    const data = await res.json();
    setToken(data.token ?? "(없음)");
    setCacheHeader(res.headers.get("cache-control") ?? "—");
    setVercelCache(res.headers.get("x-vercel-cache") ?? "— (로컬)");
    if (appCacheOn) writeAppCache(key, data);
    setSize(appCacheSize());
    log(`응답 token=${data.token}`);
  }

  return (
    <div>
      <div className="mono mb-2 text-[11px] uppercase tracking-wider text-[var(--muted)]">
        어느 계층을 테스트할 것인가
      </div>
      <Row>
        {(Object.keys(ENDPOINTS) as Layer[]).map((l) => (
          <Button
            key={l}
            onClick={() => {
              setLayer(l);
              log(`계층 전환: ${l}`);
            }}
            style={{
              borderColor: layer === l ? "var(--accent)" : undefined,
              color: layer === l ? "var(--accent)" : undefined,
            }}
          >
            {l}
          </Button>
        ))}
      </Row>
      <p className="mono mt-2 text-[12px] text-[var(--muted)]">
        {ENDPOINTS[layer].desc}
      </p>

      <div className="mt-4">
        <Row>
          <Button onClick={load}>데이터 불러오기</Button>
          <Toggle
            label="앱 레벨 캐시 사용 (staleTime 30s)"
            checked={appCacheOn}
            onChange={setAppCacheOn}
          />
          <Button
            onClick={() => {
              clearAppCache();
              setSize(0);
              log("앱 캐시 비움");
            }}
          >
            앱 캐시 비우기
          </Button>
        </Row>
      </div>

      <div className="mt-4">
        <KV
          items={[
            ["화면에 보이는 token", token],
            ["응답 cache-control", cacheHeader],
            ["x-vercel-cache", vercelCache],
            ["앱 캐시 항목 수", String(size)],
          ]}
        />
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-[var(--muted)]">
        분리 순서는 위에서 아래다. 먼저 Network에 요청이 나갔는지 본다 — 안 나갔으면
        앱 캐시다. 나갔다면 Size 열이 from cache인지 본다 — 그러면 브라우저 HTTP
        캐시다. 네트워크 응답의 x-vercel-cache가 HIT이면 원본 서버 대신 CDN이
        응답한 것이다. Disable cache는 브라우저 저장본 사용을 제한하지만,
        요청의 no-cache 헤더는 CDN 재검증에도 영향을 줄 수 있다.
      </p>

      <LogPanel lines={lines} onClear={clear} />
    </div>
  );
}
