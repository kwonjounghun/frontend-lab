import { NextResponse } from "next/server";
import { serverStamp } from "@/lib/api/util";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    { route: "cache/no-store", ...serverStamp() },
    {
      headers: {
        // 브라우저가 이 응답을 어디에도 저장하지 않는다.
        "cache-control": "no-store",
      },
    },
  );
}
