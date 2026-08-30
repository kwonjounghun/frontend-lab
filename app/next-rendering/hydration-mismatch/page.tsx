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
        <MismatchCase />
        <SuppressedCase />
        <CorrectCase />
      </div>
      <p className="mt-4 text-[12px] leading-relaxed text-[var(--muted)]">
        페이지를 새로고침한 직후 콘솔을 본다. 1번에서만 hydration 에러가 나고,
        2번은 경고 없이도 값이 바뀐다. View Source의 값과 화면의 최종 값을 각각
        비교한다. dev 오버레이가 뜨면 닫고 콘솔 메시지를 읽는다.
      </p>
    </LabLayout>
  );
}
