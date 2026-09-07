import { getResource } from "./resource";

export const dynamic = "force-dynamic";

/**
 * URL을 유지한 채 실험 쿠키의 버전에 따라 본문과 ETag가 바뀐다.
 * 브라우저가 if-none-match를 실어 보내면 본문 없이 304만 응답한다.
 */
export async function GET(request: Request) {
  return getResource(request);
}
