"use client";

import { useState } from "react";
import { Button, Row } from "./lab-ui";

export type ProbeRow = {
  n: number;
  status: number;
  ms: number;
  bodyBytes: number;
  headers: Record<string, string | null>;
  bodyPeek: string;
};

/**
 * 같은 URL을 반복 호출하고 응답을 표로 쌓는다.
 * 화면 값은 참고용이고, 캐시 히트 여부의 근거는 Network 탭의 Size 열이다.
 * (fetch API로는 "메모리 캐시에서 나왔는지"를 직접 알 수 없다.)
 */
export function HttpProbe({
  url,
  headerKeys,
  init,
  bodyField,
  extraButtons,
  disabled = false,
}: {
  url: string;
  headerKeys: string[];
  init?: RequestInit;
  /** 응답 JSON에서 화면에 보여줄 필드 이름. 값이 바뀌는지로 캐시 여부를 가늠한다. */
  bodyField?: string;
  extraButtons?: (busy: boolean) => React.ReactNode;
  disabled?: boolean;
}) {
  const [rows, setRows] = useState<ProbeRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    setBusy(true);
    setError(null);
    const t0 = performance.now();
    try {
      const res = await fetch(url, init);
      const text = res.status === 304 ? "" : await res.text();
      const ms = Math.round(performance.now() - t0);

      let peek = text.slice(0, 80);
      if (bodyField) {
        try {
          const json = JSON.parse(text);
          peek = `${bodyField} = ${String(json[bodyField])}`;
        } catch {
          peek = text ? peek : "(본문 없음)";
        }
      }

      const headers: Record<string, string | null> = {};
      for (const k of headerKeys) headers[k] = res.headers.get(k);

      setRows((prev) => [
        ...prev,
        {
          n: prev.length + 1,
          status: res.status,
          ms,
          bodyBytes: new TextEncoder().encode(text).length,
          headers,
          bodyPeek: peek,
        },
      ]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Row>
        <Button onClick={send} disabled={busy || disabled}>
          {busy ? "요청 중…" : "같은 URL 다시 요청"}
        </Button>
        <Button onClick={() => setRows([])}>표 비우기</Button>
        {extraButtons?.(busy)}
      </Row>

      <div className="mono mt-4 text-[11px] text-[var(--muted)]">{url}</div>
      {error && (
        <p role="alert" className="mono mt-2 text-[12px]" style={{ color: "var(--bad)" }}>
          요청 실패: {error}. 연결을 확인하고 다시 요청한다.
        </p>
      )}

      <div className="mt-2 overflow-x-auto">
        <table className="mono w-full min-w-[520px] border-collapse text-[12px]">
          <thead>
            <tr className="text-left text-[var(--muted)]">
              <th className="border-b border-[var(--line)] py-1.5 pr-3">#</th>
              <th className="border-b border-[var(--line)] py-1.5 pr-3">
                fetch status
              </th>
              <th className="border-b border-[var(--line)] py-1.5 pr-3">ms</th>
              <th className="border-b border-[var(--line)] py-1.5 pr-3">
                디코딩된 본문
              </th>
              {headerKeys.map((k) => (
                <th
                  key={k}
                  className="border-b border-[var(--line)] py-1.5 pr-3"
                >
                  {k}
                </th>
              ))}
              <th className="border-b border-[var(--line)] py-1.5">peek</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={5 + headerKeys.length}
                  className="py-3 text-[var(--muted)]"
                >
                  —
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.n}>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {r.n}
                </td>
                <td
                  className="border-b border-[var(--line)] py-1.5 pr-3"
                  style={{ color: r.status === 304 ? "var(--warn)" : undefined }}
                >
                  {r.status}
                </td>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {r.ms}
                </td>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {r.bodyBytes}B
                </td>
                {headerKeys.map((k) => (
                  <td
                    key={k}
                    className="border-b border-[var(--line)] py-1.5 pr-3 text-[var(--fg)]/70"
                  >
                    {r.headers[k] ?? "—"}
                  </td>
                ))}
                <td className="border-b border-[var(--line)] py-1.5 text-[var(--fg)]/70">
                  {r.bodyPeek}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
