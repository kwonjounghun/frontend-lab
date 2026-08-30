import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Phase 5-1 실험의 전제. 개발 모드에서 effect가 두 번 실행되는 것을 관찰한다.
  // 기본값에 기대지 않고 명시한다.
  reactStrictMode: true,

  // Phase 8-2 실험용. production build에서도 브라우저 source map을 남긴다.
  // map을 끈 경험과 비교하고 싶으면 이 값을 false로 바꾸고 다시 빌드한다.
  productionBrowserSourceMaps: true,
};

export default nextConfig;
