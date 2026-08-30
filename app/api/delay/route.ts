import { NextResponse } from "next/server";
import { intParam, serverStamp, sleep } from "@/lib/api/util";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const ms = intParam(url, "ms", 500, 10_000);
  const label = url.searchParams.get("label") ?? "delay";
  await sleep(ms);
  return NextResponse.json(
    { route: "delay", label, ms, ...serverStamp() },
    { headers: { "cache-control": "no-store" } },
  );
}
