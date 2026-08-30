import { LabLayout } from "@/components/LabLayout";
import { KVServer } from "@/components/KVServer";
import { ClientPart } from "./ClientPart";

export const dynamic = "force-dynamic";

// 이 문자열은 브라우저로 내려가는 JS에 들어가지 않는다.
const SERVER_ONLY_MARKER = "SERVER_ONLY_MARKER_4c81";

export default function Page() {
  console.log("[server] rsc-boundary 페이지 렌더", SERVER_ONLY_MARKER);

  return (
    <LabLayout id="next-rendering-rsc-boundary">
      <div className="space-y-3">
        <div className="rounded border border-[var(--line)] bg-[var(--panel)] p-3">
          <div className="mono mb-2 text-[11px] text-[var(--good)]">
            Server Component
          </div>
          <KVServer
            items={[
              ["서버 전용 마커", SERVER_ONLY_MARKER],
              ["console.log 위치", "dev 서버 터미널"],
              ["렌더 시각", new Date().toISOString()],
            ]}
          />
        </div>
        <ClientPart />
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-[var(--muted)]">
        DevTools에서 <code>Ctrl/Cmd + Shift + F</code>(전체 검색)로 두 마커를 각각
        검색한다. SERVER_ONLY_MARKER는 HTML에는 있지만 JS 청크에는 없고,
        CLIENT_BUNDLE_MARKER는 JS 청크에서 발견된다. 콘솔 로그가 어디에 찍히는지도
        함께 본다.
      </p>
    </LabLayout>
  );
}
