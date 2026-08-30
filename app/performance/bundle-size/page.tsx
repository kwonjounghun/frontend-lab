import Link from "next/link";
import { LabLayout } from "@/components/LabLayout";
import { DynamicRunner } from "./DynamicRunner";

export default function Page() {
  return (
    <LabLayout id="performance-bundle-size">
      <DynamicRunner />
      <div className="mt-5 border-t border-[var(--line)] pt-4">
        <Link
          href="/performance/bundle-size/static-import"
          className="mono text-[13px] text-[var(--accent)] hover:underline"
        >
          비교 대상 → 같은 라이브러리를 정적 import한 페이지
        </Link>
        <p className="mt-2 text-[12px] leading-relaxed text-[var(--muted)]">
          두 페이지의 차이는 import 방식 하나뿐이다. <code>pnpm build</code> 출력의
          라우트별 First Load JS를 비교하고, Network 탭에서 청크가 언제 내려오는지
          본다.
        </p>
      </div>
    </LabLayout>
  );
}
