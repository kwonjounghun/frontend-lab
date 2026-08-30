import { LabLayout } from "@/components/LabLayout";
import { KVServer } from "@/components/KVServer";

/**
 * 동적 API를 하나도 쓰지 않으므로 이 라우트는 정적으로 생성된다.
 * 이 값은 모듈이 평가되는 시점, 즉 빌드 시점에 한 번 정해진다.
 */
const MODULE_EVALUATED_AT = new Date().toISOString();

export default function Page() {
  return (
    <LabLayout id="next-rendering-static">
      <KVServer
        items={[
          ["모듈 평가 시각", MODULE_EVALUATED_AT],
          ["렌더 시각", new Date().toISOString()],
          ["NODE_ENV", process.env.NODE_ENV],
        ]}
      />
      <p className="mt-4 text-[12px] leading-relaxed text-[var(--muted)]">
        새로고침하면서 두 값이 바뀌는지 본다. production build에서는 두 값 모두
        빌드 시각에 고정된다. dev 모드에서는 요청마다 다시 렌더되므로 바뀐다 —
        그래서 이 실험은 <code>next build &amp;&amp; next start</code>에서 해야 한다.
        View Source로 이 값이 HTML 안에 박혀 있는지도 함께 확인한다.
      </p>
    </LabLayout>
  );
}
