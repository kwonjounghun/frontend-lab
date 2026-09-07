import { NextResponse } from "next/server";
import { envInfo, intParam, serverStamp } from "@/lib/api/util";

export const dynamic = "force-dynamic";

/**
 * 브라우저 저장본은 즉시 만료(max-age=0), CDN 저장본은 s-maxage 동안 유효하다.
 * 그래서 x-vercel-cache 값만으로 CDN 계층을 분리해 볼 수 있다.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const sMaxAge = intParam(url, "sMaxAge", 60, 3600);
  return NextResponse.json(
    { route: "cache/cdn", sMaxAge, ...serverStamp(), env: envInfo() },
    {
      headers: {
        "cache-control": `public, max-age=0, must-revalidate, s-maxage=${sMaxAge}, stale-while-revalidate=0`,
      },
    },
  );
}
