import { NextResponse } from "next/server";
import { intParam, serverStamp, sleep } from "@/lib/api/util";

export const dynamic = "force-dynamic";

/** Network 탭에서 이름으로 바로 구분되도록 경로를 세그먼트로 나눴다. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const ms = intParam(url, "ms", 500, 10_000);
  const startedAt = Date.now();
  await sleep(ms);
  return NextResponse.json(
    {
      route: "waterfall/c",
      ms,
      startedAt,
      finishedAt: Date.now(),
      ...serverStamp(),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
