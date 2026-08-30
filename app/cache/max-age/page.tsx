import { LabLayout } from "@/components/LabLayout";
import { HttpProbe } from "@/components/HttpProbe";

export default function Page() {
  return (
    <LabLayout id="cache-max-age">
      <HttpProbe
        url="/api/cache/max-age?maxAge=60"
        headerKeys={["cache-control", "age"]}
        bodyField="token"
      />
      <p className="mt-3 text-[12px] leading-relaxed text-[var(--muted)]">
        token이 그대로면 브라우저가 저장본을 쓴 것이다. Network → Size 열에서
        (from memory cache) / (from disk cache) 표기를 함께 확인한다.
      </p>
    </LabLayout>
  );
}
