import { LabLayout } from "@/components/LabLayout";
import { KVServer } from "@/components/KVServer";
import { serverStamp, sleep } from "@/lib/api/util";

// 요청마다 서버에서 실행되게 강제한다.
export const dynamic = "force-dynamic";

const SERVER_WAIT_MS = 700;

export default async function Page() {
  // 서버에서 데이터를 기다리는 시간. 그대로 document TTFB에 더해진다.
  await sleep(SERVER_WAIT_MS);
  const stamp = serverStamp();

  return (
    <LabLayout id="next-rendering-ssr">
      <KVServer
        items={[
          ["서버 렌더 시각", stamp.generatedAt],
          ["요청마다 새로 만든 token", stamp.token],
          ["서버 대기 시간", `${SERVER_WAIT_MS}ms`],
        ]}
      />
      <p className="mt-4 text-[12px] leading-relaxed text-[var(--muted)]">
        새로고침할 때마다 token이 바뀐다. Network 탭에서 이 페이지의 document
        요청을 골라 Timing → Waiting for server response가 {SERVER_WAIT_MS}ms
        이상인지 확인한다. 이 값은 클라이언트 fetch 없이 첫 HTML에 이미 들어 있다.
      </p>
    </LabLayout>
  );
}
