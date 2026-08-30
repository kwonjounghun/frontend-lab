import { LabLayout } from "@/components/LabLayout";
import { HttpProbe } from "@/components/HttpProbe";

export default function Page() {
  return (
    <LabLayout id="cache-no-store">
      <HttpProbe
        url="/api/cache/no-store"
        headerKeys={["cache-control"]}
        bodyField="token"
      />
      <p className="mt-3 text-[12px] leading-relaxed text-[var(--muted)]">
        token은 서버가 요청마다 새로 만드는 값이다. 값이 매번 바뀌면 요청이 실제로
        서버까지 갔다는 뜻이다.
      </p>
    </LabLayout>
  );
}
