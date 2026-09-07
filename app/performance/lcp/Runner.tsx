"use client";

import { useEffect, useState } from "react";
import { Button, Row } from "@/components/lab-ui";

type Candidate = { at: number; size: number; tag: string; id: string };

export function Runner({ includeImage }: { includeImage: boolean }) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  useEffect(() => {
    if (!("PerformanceObserver" in window)) return;
    const obs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        // LCP 후보는 더 큰 요소가 나타날 때마다 갱신된다. 마지막 값이 최종 LCP다.
        const e = entry as PerformanceEntry & {
          size: number;
          element?: Element | null;
          id?: string;
        };
        setCandidates((prev) => [
          ...prev,
          {
            at: Math.round(e.startTime),
            size: e.size,
            tag: e.element?.tagName ?? "(unknown)",
            id: e.element?.id || e.id || "—",
          },
        ]);
      }
    });
    obs.observe({ type: "largest-contentful-paint", buffered: true });
    return () => obs.disconnect();
  }, []);

  return (
    <div>
      <Row>
        <Button
          onClick={() => location.assign("/performance/lcp?image=on")}
        >
          지연 이미지 포함해서 새로 시작
        </Button>
        <Button
          onClick={() => location.assign("/performance/lcp?image=off")}
        >
          텍스트만으로 새로 시작
        </Button>
      </Row>

      <p className="mt-3 text-[12px] text-[var(--muted)]">
        현재 조건: {includeImage ? "이미지 1200ms 지연" : "텍스트만"}.
        버튼은 조건을 정하고 새 문서를 연다. 새 페이지에서는 이미지가 도착할 때까지
        클릭하거나 스크롤하지 않는다. 첫 입력에서 LCP 측정이 멈춘다.
      </p>

      <div
        id="lcp-text-block"
        className="mt-4 rounded border border-[var(--line)] bg-[var(--panel)] p-4 text-2xl leading-snug"
      >
        이 텍스트 블록은 첫 화면에서 가장 큰 요소가 될 수 있다. 뷰포트 안에서
        차지하는 면적이 LCP 후보를 결정한다.
      </div>

      {includeImage && (
        <img
          id="lcp-image"
          src="/api/image?ms=1200&pattern=noise"
          alt="지연 도착 이미지"
          width={900}
          height={420}
          className="mt-4 w-full rounded border border-[var(--line)]"
        />
      )}

      <div className="mt-5">
        <div className="mono mb-1 text-[11px] uppercase tracking-wider text-[var(--muted)]">
          largest-contentful-paint 관측 기록
        </div>
        <table className="mono w-full border-collapse text-[12px]">
          <thead>
            <tr className="text-left text-[var(--muted)]">
              <th className="border-b border-[var(--line)] py-1.5 pr-3">#</th>
              <th className="border-b border-[var(--line)] py-1.5 pr-3">
                startTime
              </th>
              <th className="border-b border-[var(--line)] py-1.5 pr-3">size</th>
              <th className="border-b border-[var(--line)] py-1.5 pr-3">tag</th>
              <th className="border-b border-[var(--line)] py-1.5">id</th>
            </tr>
          </thead>
          <tbody>
            {candidates.length === 0 && (
              <tr>
                <td colSpan={5} className="py-3 text-[var(--muted)]">
                  —
                </td>
              </tr>
            )}
            {candidates.map((c, i) => (
              <tr key={i}>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {i + 1}
                </td>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {c.at}ms
                </td>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {Math.round(c.size).toLocaleString()}
                </td>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {c.tag}
                </td>
                <td className="border-b border-[var(--line)] py-1.5">{c.id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
