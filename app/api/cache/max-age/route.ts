import { NextResponse } from "next/server";
import { intParam, serverStamp } from "@/lib/api/util";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const maxAge = intParam(url, "maxAge", 60, 3600);
  return NextResponse.json(
    { route: "cache/max-age", maxAge, ...serverStamp() },
    {
      headers: {
        // max-age 안에서는 브라우저가 서버에 묻지 않고 저장본을 쓴다.
        "cache-control": `public, max-age=${maxAge}`,
      },
    },
  );
}
