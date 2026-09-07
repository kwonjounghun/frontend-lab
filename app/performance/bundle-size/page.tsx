import { LabLink } from "@/components/LabLink";
import { LabLayout } from "@/components/LabLayout";
import { DynamicRunner } from "./DynamicRunner";

export default function Page() {
  return (
    <LabLayout id="performance-bundle-size">
      <DynamicRunner />
      <div className="mt-5 border-t border-[var(--line)] pt-4">
        <LabLink
          href="/performance/bundle-size/static-import"
          className="mono text-[13px] text-[var(--accent)] hover:underline"
        >
          비교 대상 → 같은 라이브러리를 정적 import한 페이지
        </LabLink>
        <p className="mt-2 text-[12px] leading-relaxed text-[var(--muted)]">
          두 페이지의 차이는 import 방식 하나뿐이다. Network 탭에서 청크가 언제
          내려오는지 보고, Disable cache를 켠 새로고침의 transferred 합계로 크기를
          비교한다. Next 16의 build 출력에는 First Load JS 컬럼이 없으므로, 청크
          단위로 쪼개서 보려면 <code>pnpm analyze</code>로 번들 분석기를 연다.
        </p>
      </div>
    </LabLayout>
  );
}
