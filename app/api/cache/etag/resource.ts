const VERSION_COOKIE = "frontend-lab-etag-version";

/** DB 없이 같은 URL의 변경을 관찰하기 위한, 브라우저별 실험 버전이다. */
function readVersion(request: Request): number {
  const value = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${VERSION_COOKIE}=`))
    ?.slice(VERSION_COOKIE.length + 1);
  return value && /^[1-9]\d{0,8}$/.test(value) ? Number(value) : 1;
}

export function getResource(request: Request): Response {
  const version = readVersion(request);
  const etag = `W/"etag-v${version}"`;
  const headers = {
    etag,
    // 쿠키별 응답이므로 공유 캐시에는 저장하지 않는다. 브라우저는 매번 재검증한다.
    // Vary: Cookie는 버전 변경 때 캐시 키도 바꾸므로 이 실험에서는 사용하지 않는다.
    "cache-control": "private, no-cache",
    "content-type": "application/json; charset=utf-8",
  };
  const matches = request.headers
    .get("if-none-match")
    ?.split(",")
    .some((value) => {
      const tag = value.trim();
      return tag === "*" || tag.replace(/^W\//, "") === etag.slice(2);
    });

  if (matches) return new Response(null, { status: 304, headers });
  return new Response(JSON.stringify({ route: "cache/etag", version }), {
    status: 200,
    headers,
  });
}

export function advanceVersion(request: Request): Response {
  const current = readVersion(request);
  const version = current === 999_999_999 ? 1 : current + 1;
  return Response.json(
    { version },
    {
      headers: {
        "cache-control": "no-store",
        "set-cookie": `${VERSION_COOKIE}=${version}; Path=/api/cache/etag; HttpOnly; SameSite=Lax`,
      },
    },
  );
}
