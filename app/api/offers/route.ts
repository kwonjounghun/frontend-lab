import { NextResponse } from "next/server";
import { intParam, serverStamp, sleep } from "@/lib/api/util";

export const dynamic = "force-dynamic";

/**
 * 종합 시나리오용 리스트.
 * slowMs와 payloadRows를 따로 조절해 '서버가 느림'과 '응답이 큼'을 분리해 켤 수 있다.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const slowMs = intParam(url, "slowMs", 0, 10_000);
  const count = intParam(url, "count", 12, 200);
  const payloadRows = intParam(url, "payloadRows", 0, 40_000);

  await sleep(slowMs);

  const offers = Array.from({ length: count }, (_, i) => ({
    id: `offer-${i}`,
    title: `광고 ${i + 1}`,
    reward: (i + 1) * 100,
    // 큰 페이로드 옵션. 리스트 자체와 무관한 부피만 늘린다.
    blob:
      payloadRows > 0
        ? "y".repeat(Math.ceil((payloadRows * 120) / count))
        : undefined,
  }));

  return NextResponse.json(
    { route: "offers", slowMs, count, payloadRows, ...serverStamp(), offers },
    { headers: { "cache-control": "no-store" } },
  );
}
