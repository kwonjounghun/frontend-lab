"use client";

import { useEffect, useState } from "react";
import { onCLS, onFCP, onINP, onLCP, onTTFB, type Metric } from "web-vitals";
import { Button, Row } from "@/components/lab-ui";
import { collect } from "@/lib/observability/collect";

type Row = {
  name: string;
  value: number;
  rating: string;
  id: string;
  count: number;
};

export function Runner() {
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    function report(metric: Metric) {
      setRows((prev) => {
        const existing = prev.find((r) => r.id === metric.id);
        const next: Row = {
          name: metric.name,
          value: Math.round(metric.value * 1000) / 1000,
          rating: metric.rating,
          id: metric.id,
          count: (existing?.count ?? 0) + 1,
        };
        return existing
          ? prev.map((r) => (r.id === metric.id ? next : r))
          : [...prev, next];
      });

      // 페이지를 떠나는 중에도 유실되지 않도록 beacon으로 보낸다.
      collect(
        {
          type: "web-vital",
          name: metric.name,
          value: metric.value,
          rating: metric.rating,
          id: metric.id,
          navigationType: metric.navigationType,
        },
        true,
      );
    }

    // reportAllChanges를 켜면 값이 확정되기 전 갱신도 모두 볼 수 있다.
    const opts = { reportAllChanges: true };
    onLCP(report, opts);
    onCLS(report, opts);
    onINP(report, opts);
    onFCP(report);
    onTTFB(report);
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
        INP는 상호작용이 한 번이라도 있어야 보고된다. LCP는 페이지를 떠나거나
        입력이 발생할 때 확정된다.
      </p>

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
                  {r.value}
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
