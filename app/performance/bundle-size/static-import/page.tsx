import { LabLink } from "@/components/LabLink";
import { Runner } from "./Runner";

export default function Page() {
  return (
    <article className="max-w-3xl">
      <div className="mono text-[11px] text-[var(--muted)]">
        /performance/bundle-size/static-import · 비교용 보조 페이지
      </div>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">
        정적 import 버전
      </h1>
      <p className="mt-3 leading-relaxed text-[var(--fg)]/85">
        이 페이지는 lodash를 파일 상단에서 정적으로 import한다. 버튼을 누르지
        않아도 이미 첫 로드 JS에 포함되어 있다.
      </p>

      <div className="lab-surface mt-6">
        <Runner />
      </div>

      <div className="mono mt-6 space-y-1 text-[13px] leading-relaxed text-[var(--fg)]/80">
        <div>▸ Network → JS 필터 → 페이지 진입 직후 내려온 청크 목록</div>
        <div>▸ Coverage 패널 → 내려왔지만 실행되지 않은 바이트</div>
        <div>▸ Network → Disable cache 후 새로고침 → transferred 합계</div>
        <div>▸ pnpm analyze → 번들 분석기에서 이 라우트의 청크 구성</div>
      </div>

      <div className="mt-8 border-t border-[var(--line)] pt-4">
        <LabLink
          href="/performance/bundle-size"
          className="mono text-sm text-[var(--accent)] hover:underline"
        >
          ← dynamic import 버전으로 돌아가기
        </LabLink>
      </div>
    </article>
  );
}
