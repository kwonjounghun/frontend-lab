export type CollectPayload = Record<string, unknown> & { type: string };

/**
 * 수집 엔드포인트로 보낸다.
 * sendBeacon은 페이지를 떠나는 중에도 전송을 시도한다.
 * Network 탭에서는 Type이 ping으로 표시된다.
 */
export function collect(payload: CollectPayload, useBeacon = false) {
  const body = JSON.stringify({
    ...payload,
    at: new Date().toISOString(),
    url: payload.url ?? (typeof location !== "undefined" ? location.pathname : null),
  });

  if (useBeacon && typeof navigator !== "undefined" && navigator.sendBeacon) {
    const queued = navigator.sendBeacon(
      "/api/log",
      new Blob([body], { type: "application/json" }),
    );
    if (queued) return;
  }

  void fetch("/api/log", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
    // 탭이 닫히는 중에도 전송을 시도한다.
    keepalive: true,
  }).catch(() => {
    // 수집 실패가 화면 로직에 영향을 주면 안 된다.
  });
}
