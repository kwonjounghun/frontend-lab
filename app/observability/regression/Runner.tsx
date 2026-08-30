"use client";

import { useEffect, useState } from "react";
import { onLCP, type Metric } from "web-vitals";
import { Button, KV, Row } from "@/components/lab-ui";
import { collect } from "@/lib/observability/collect";

const STORAGE_KEY = "frontend-lab:regression:version";
const HISTORY_KEY = "frontend-lab:regression:history";

type Sample = { version: string; route: string; metric: string; value: number };

/** 버전 B는 LCP 요소를 늦게 도착시켜 지표를 일부러 악화시킨다. */
const VERSIONS = {
  A: { label: "v1.0.0 (기준)", imageMs: 200 },
  B: { label: "v1.1.0 (악화)", imageMs: 2500 },
} as const;

type VersionKey = keyof typeof VERSIONS;

export function Runner() {
  const [version, setVersion] = useState<VersionKey>("A");
  const [history, setHistory] = useState<Sample[]>([]);

  useEffect(() => {
    try {
      const v = window.localStorage.getItem(STORAGE_KEY);
      if (v === "A" || v === "B") setVersion(v);
      const h = window.localStorage.getItem(HISTORY_KEY);
      if (h) setHistory(JSON.parse(h));
    } catch {
      // 저장소 접근 실패 시 기본값으로 진행한다.
    }
  }, []);

  useEffect(() => {
    function report(metric: Metric) {
      let current: VersionKey = "A";
      try {
        const v = window.localStorage.getItem(STORAGE_KEY);
        if (v === "B") current = "B";
      } catch {
        // 무시
      }

      const sample: Sample = {
        version: VERSIONS[current].label,
        route: location.pathname,
        metric: metric.name,
        value: Math.round(metric.value),
      };

      // 버전과 라우트를 함께 실어야 "어느 배포의 어느 화면"인지 좁힐 수 있다.
      collect({ type: "web-vital", ...sample, rating: metric.rating }, true);

      setHistory((prev) => {
        const next = [...prev, sample].slice(-20);
        try {
          window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
        } catch {
          // 무시
        }
        return next;
      });
    }
    onLCP(report);
  }, []);

  function switchTo(v: VersionKey) {
    try {
      window.localStorage.setItem(STORAGE_KEY, v);
    } catch {
      // 무시
    }
    // LCP는 첫 로드에만 확정되므로 새로고침해야 새 표본이 생긴다.
    location.reload();
  }

  const conf = VERSIONS[version];

  return (
    <div>
      <Row>
        <Button onClick={() => switchTo("A")}>버전 A로 전환 후 새로고침</Button>
        <Button onClick={() => switchTo("B")}>버전 B로 전환 후 새로고침</Button>
        <Button
          onClick={() => {
            try {
              window.localStorage.removeItem(HISTORY_KEY);
            } catch {
              // 무시
            }
            setHistory([]);
          }}
        >
          표본 비우기
        </Button>
      </Row>

      <div className="mt-4">
        <KV
          items={[
            ["현재 버전", conf.label],
            ["LCP 이미지 지연", `${conf.imageMs}ms`],
            ["route 태그", "/observability/regression"],
          ]}
        />
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/api/image?ms=${conf.imageMs}&w=900&h=420&hue=${version === "A" ? 150 : 350}`}
        alt="LCP 후보 이미지"
        width={900}
        height={420}
        style={{ width: "100%", height: "auto", aspectRatio: "900 / 420" }}
        className="mt-4 rounded border border-[var(--line)]"
      />

      <div className="mt-5">
        <div className="mono mb-1 text-[11px] uppercase tracking-wider text-[var(--muted)]">
          수집 표본 (version + route 태그 포함)
        </div>
        <table className="mono w-full border-collapse text-[12px]">
          <thead>
            <tr className="text-left text-[var(--muted)]">
              <th className="border-b border-[var(--line)] py-1.5 pr-3">version</th>
              <th className="border-b border-[var(--line)] py-1.5 pr-3">route</th>
              <th className="border-b border-[var(--line)] py-1.5 pr-3">metric</th>
              <th className="border-b border-[var(--line)] py-1.5">value</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 && (
              <tr>
                <td colSpan={4} className="py-3 text-[var(--muted)]">
                  —
                </td>
              </tr>
            )}
            {history.map((s, i) => (
              <tr key={i}>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {s.version}
                </td>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {s.route}
                </td>
                <td className="border-b border-[var(--line)] py-1.5 pr-3">
                  {s.metric}
                </td>
                <td className="border-b border-[var(--line)] py-1.5">
                  {s.value}ms
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-[12px] leading-relaxed text-[var(--muted)]">
        표본이 한 개면 배포 간 차이인지 노이즈인지 알 수 없다. 각 버전에서 여러 번
        새로고침해 값의 분포를 만든 뒤 비교한다.
      </p>
    </div>
  );
}
