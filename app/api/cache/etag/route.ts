import { intParam } from "@/lib/api/util";

export const dynamic = "force-dynamic";

/**
 * 같은 v에 대해 항상 같은 본문과 같은 ETag를 돌려준다.
 * 브라우저가 if-none-match를 실어 보내면 본문 없이 304만 응답한다.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const version = intParam(url, "v", 1, 1_000_000);

  const payload = JSON.stringify({ route: "cache/etag", version });
  const etag = `W/"etag-v${version}"`;

  const headers = {
    etag,
    // 저장은 허용하되 쓰기 전에 반드시 서버에 물어보게 한다.
    "cache-control": "public, max-age=0, must-revalidate",
    "content-type": "application/json; charset=utf-8",
  };

  if (request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers });
  }

  return new Response(payload, { status: 200, headers });
}
