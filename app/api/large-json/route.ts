import { intParam, serverStamp } from "@/lib/api/util";

export const dynamic = "force-dynamic";

/**
 * 즉시 응답하지만 본문이 크다. Content Download 구간만 길어진다.
 * 압축이 걸리면 전송 크기가 줄어드는 것을 그대로 관찰하도록
 * content-encoding을 임의로 건드리지 않는다.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const rows = intParam(url, "rows", 12_000, 60_000);

  const filler = "x".repeat(120);
  const items = Array.from({ length: rows }, (_, i) => ({
    id: i,
    name: `row-${i}`,
    // 압축률을 낮추기 위해 행마다 다른 값을 섞는다.
    hash: ((i * 2654435761) >>> 0).toString(16),
    filler,
  }));

  const body = JSON.stringify({
    route: "large-json",
    rows,
    ...serverStamp(),
    items,
  });

  return new Response(body, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
