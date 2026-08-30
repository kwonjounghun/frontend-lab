import { LabLayout } from "@/components/LabLayout";
import { HttpProbe } from "@/components/HttpProbe";
import { KVServer } from "@/components/KVServer";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <LabLayout id="cache-vercel-cdn">
      <KVServer
        items={[
          ["VERCEL_ENV", process.env.VERCEL_ENV ?? "(없음 — 로컬 실행 중)"],
          ["VERCEL_REGION", process.env.VERCEL_REGION ?? "—"],
          ["NODE_ENV", process.env.NODE_ENV],
        ]}
      />
      <div className="mt-4">
        <HttpProbe
          url="/api/cache/cdn?sMaxAge=60"
          headerKeys={["x-vercel-cache", "age", "cache-control"]}
          bodyField="token"
        />
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-[var(--muted)]">
        이 응답은 max-age=0 이라 브라우저에는 저장되지 않고, s-maxage로 CDN에만
        저장된다. 그래서 x-vercel-cache 값만으로 CDN 계층을 분리해 볼 수 있다.
        로컬에서는 x-vercel-cache 자체가 없으므로 항상 — 로 표시된다.
      </p>
    </LabLayout>
  );
}
