import { NextResponse } from "next/server";
import { intParam, serverStamp, sleep } from "@/lib/api/util";

export const dynamic = "force-dynamic";

/**
 * delay를 쿼리로 받는다.
 * 먼저 보낸 요청이 더 느리게 도착하는 상황을 의도적으로 만들기 위한 것이다.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = url.searchParams.get("q") ?? "";
  const delay = intParam(url, "delay", 300, 10_000);
  await sleep(delay);
  return NextResponse.json(
    {
      route: "search",
      q,
      delay,
      results: Array.from({ length: 3 }, (_, i) => `${q || "(빈 검색어)"} 결과 ${i + 1}`),
      ...serverStamp(),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
