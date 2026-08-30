import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    { route: "error", message: "의도적으로 실패시킨 응답이다." },
    { status: 500, headers: { "cache-control": "no-store" } },
  );
}
