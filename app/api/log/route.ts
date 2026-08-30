import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * 관측 데이터 수집 엔드포인트 흉내.
 * 저장하지 않고 서버 콘솔에만 찍는다. Network 탭의 Request Payload가 관찰 대상이다.
 */
export async function POST(request: Request) {
  let payload: unknown = null;
  try {
    payload = await request.json();
  } catch {
    payload = { parseError: true };
  }
  console.log("[collect]", JSON.stringify(payload));
  // 204로 응답해 수집 요청이 화면 로직에 영향을 주지 않게 한다.
  return new NextResponse(null, {
    status: 204,
    headers: { "cache-control": "no-store" },
  });
}
