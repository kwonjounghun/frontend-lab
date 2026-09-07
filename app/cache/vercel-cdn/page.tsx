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
        max-age=0은 브라우저 저장 금지가 아니라 즉시 만료를 뜻한다. 브라우저는
        다시 확인하고, CDN은 서버의 s-maxage 설정에 따라 저장본을 사용할 수 있다.
        Vercel은 s-maxage를 소비한 뒤 브라우저 응답에서 제거할 수 있다.
        Disable cache를 끄고 같은 URL을 반복 요청해 x-vercel-cache와 age를 본다.
        로컬에서는 x-vercel-cache가 없으므로 — 로 표시된다.
      </p>
    </LabLayout>
  );
}
