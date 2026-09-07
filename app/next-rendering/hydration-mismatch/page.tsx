import { Suspense } from "react";
import { LabLayout } from "@/components/LabLayout";
import {
  CorrectCase,
  MismatchCase,
  SuppressedCase,
} from "./Cases";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <LabLayout id="next-rendering-hydration-mismatch">
      <div className="space-y-3">
        <Suspense fallback={null}>
          <MismatchCase />
        </Suspense>
        <Suspense fallback={null}>
          <SuppressedCase />
        </Suspense>
        <Suspense fallback={null}>
          <CorrectCase />
        </Suspense>
      </div>
      <p className="mt-4 text-[12px] leading-relaxed text-[var(--muted)]">
        페이지를 새로고침한 직후 콘솔을 본다. 1번에서만 hydration 에러가 나고,
        2번은 텍스트 보정도 생략되어 server가 남고, 3번은 effect에서 client로
        바뀐다. 세 케이스는 각각 Suspense로 분리해 1번의 복구가 다른 케이스를
        다시 렌더하지 않게 했다. View Source와 최종 화면을 비교한다.
        dev 오버레이가 뜨면 닫고 콘솔 메시지를 읽는다.
      </p>
    </LabLayout>
  );
}
