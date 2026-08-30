export function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

/** 쿼리 파라미터를 안전한 범위의 정수로 읽는다. */
export function intParam(
  url: URL,
  key: string,
  fallback: number,
  max: number,
): number {
  const raw = url.searchParams.get(key);
  const n = raw === null ? NaN : Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.min(n, max);
}

/** 응답마다 달라지는 값. 캐시가 걸렸는지 눈으로 확인하는 용도다. */
export function serverStamp() {
  return {
    generatedAt: new Date().toISOString(),
    token: Math.random().toString(36).slice(2, 10),
    pid: typeof process !== "undefined" ? process.pid : 0,
  };
}

export function envInfo() {
  return {
    vercelEnv: process.env.VERCEL_ENV ?? null,
    nodeEnv: process.env.NODE_ENV,
    region: process.env.VERCEL_REGION ?? null,
  };
}
