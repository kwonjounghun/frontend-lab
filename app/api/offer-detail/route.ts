import { NextResponse } from "next/server";
import { intParam, serverStamp, sleep } from "@/lib/api/util";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get("id") ?? "unknown";
  const ms = intParam(url, "ms", 200, 10_000);
  await sleep(ms);
  return NextResponse.json(
    { route: "offer-detail", id, ms, ...serverStamp() },
    { headers: { "cache-control": "no-store" } },
  );
}
