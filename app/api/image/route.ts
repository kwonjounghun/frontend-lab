import { intParam, sleep } from "@/lib/api/util";

export const dynamic = "force-dynamic";

/**
 * 지연 후 도착하는 이미지. LCP 후보 교체와 CLS를 만들기 위한 것이다.
 * 캐시되면 실험이 한 번밖에 안 되므로 no-store로 고정한다.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const ms = intParam(url, "ms", 1200, 15_000);
  const w = intParam(url, "w", 900, 4000);
  const h = intParam(url, "h", 500, 4000);
  const hue = intParam(url, "hue", 200, 360);

  await sleep(ms);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="hsl(${hue} 60% 35%)"/>
  <text x="24" y="${Math.round(h / 2)}" font-family="monospace" font-size="${Math.round(h / 10)}" fill="white">${w}x${h} · ${ms}ms</text>
</svg>`;

  return new Response(svg, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
