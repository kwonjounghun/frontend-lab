import { advanceVersion } from "../resource";

export const dynamic = "force-dynamic";

/** 별도 URL에 POST하여 GET /api/cache/etag의 HTTP 저장본은 유지한다. */
export async function POST(request: Request) {
  return advanceVersion(request);
}
