"use client";

import { useEffect, useState } from "react";
import { Button, Row } from "@/components/lab-ui";
import { getDocumentVitals, WEB_VITALS_ROUTE } from "@/lib/observability/document-vitals";
import type { MetricRow } from "@/lib/observability/metric-store";

export function Runner() {
  const [rows, setRows] = useState<MetricRow[]>([]);
  const [documentRoute, setDocumentRoute] = useState<string | null>(null);

  useEffect(() => {
    const vitals = getDocumentVitals();
    setDocumentRoute(vitals.context.route);
    if (vitals.context.route !== WEB_VITALS_ROUTE) return;

    const update = () => setRows(vitals.getSnapshot());
    const unsubscribe = vitals.subscribe(update);
    vitals.start();
    update();
    return unsubscribe;
  }, []);

  return (
    <div>
      <Row>
        <Button
          onClick={() => {
            const start = performance.now();
            while (performance.now() - start < 250) {
              // INP를 만들기 위한 무거운 핸들러
            }
          }}
        >
          INP 유발용 무거운 클릭 (250ms)
        </Button>
        <Button onClick={() => location.reload()}>새로고침</Button>
      </Row>

      <p className="mt-3 text-[12px] leading-relaxed text-[var(--muted)]">
        지표는 새 문서를 연 시점부터 측정한다. 링크로 들어왔다면 먼저 새로고침한다.
        INP는 상호작용 후 보고되고, LCP는 첫 입력이나 탭 숨김에서 확정된다.
        수집기는 문서마다 한 번 등록되며, 화면을 다시 열어도 보고 횟수가 중복되지 않는다.
      </p>

      {documentRoute && documentRoute !== WEB_VITALS_ROUTE && (
        <p role="status" className="mt-3 text-[13px] text-[var(--warn)]">
          현재 문서는 {documentRoute}에서 시작했다. 이 실험의 지표를 수집하려면 새로고침한다.
        </p>
      )}

      <div className="mt-5">
        <div className="mono mb-1 text-[11px] uppercase tracking-wider text-[var(--muted)]">
          수집된 지표
        </div>
        <table className="mono w-full border-collapse text-[12px]">
          <thead>
            <tr className="text-left text-[var(--muted)]">
              <th className="border-b border-[var(--line)] py-1.5 pr-3">metric</th>
              <th className="border-b border-[var(--line)] py-1.5 pr-3">value</th>
              <th className="border-b border-[var(--line)] py-1.5 pr-3">rating</th>
              <th className="border-b border-[var(--line)] py-1.5 pr-3">보고 횟수</th>
              <th className="border-b border-[var(--line)] py-1.5">id</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="py-3 text-[var(--muted)]">
                  —
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {r.name}
                </td>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {Math.round(r.value * 1000) / 1000}
                </td>
                <td
                  className="border-b border-[var(--line)] py-1.5 pr-3"
                  style={{
                    color:
                      r.rating === "good"
                        ? "var(--good)"
                        : r.rating === "poor"
                          ? "var(--bad)"
                          : "var(--warn)",
                  }}
                >
                  {r.rating}
                </td>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {r.count}
                </td>
                <td className="border-b border-[var(--line)] py-1.5 text-[var(--fg)]/60">
                  {r.id}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
