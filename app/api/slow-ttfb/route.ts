import { NextResponse } from "next/server";
import { intParam, serverStamp, sleep } from "@/lib/api/util";

export const dynamic = "force-dynamic";

/** 서버가 오래 기다린 뒤 아주 작은 JSON을 돌려준다. TTFB만 길어진다. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const ms = intParam(url, "ms", 2000, 10_000);
  await sleep(ms);
  return NextResponse.json(
    { route: "slow-ttfb", waitedMs: ms, ...serverStamp() },
    { headers: { "cache-control": "no-store" } },
  );
}
