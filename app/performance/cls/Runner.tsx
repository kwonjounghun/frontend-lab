"use client";

import { useEffect, useState } from "react";
import { Button, KV, Row } from "@/components/lab-ui";

export function Runner() {
  const [nonce, setNonce] = useState(0);
  const [cls, setCls] = useState(0);
  const [shifts, setShifts] = useState(0);

  useEffect(() => {
    if (!("PerformanceObserver" in window)) return;
    const obs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const e = entry as PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
        };
        // 사용자 입력 직후 500ms 안의 이동은 CLS 점수에서 제외된다.
        if (e.hadRecentInput) continue;
        setCls((v) => v + e.value);
        setShifts((n) => n + 1);
      }
    });
    obs.observe({ type: "layout-shift", buffered: true });
    return () => obs.disconnect();
  }, []);

  const src = (hue: number) =>
    `/api/image?ms=1500&w=600&h=340&hue=${hue}&n=${nonce}`;

  return (
    <div>
      <Row>
        <Button onClick={() => setNonce((n) => n + 1)}>
          이미지 다시 불러오기 (1500ms 뒤 도착)
        </Button>
      </Row>

      <p className="mt-3 text-[12px] text-[var(--muted)]">
        점수로서의 CLS를 보려면 클릭이 아니라 새로고침으로 관찰한다. 버튼 클릭
        직후 500ms 안의 이동은 hadRecentInput으로 제외되기 때문이다.
      </p>

      <div className="mt-4">
        <KV
          items={[
            ["누적 CLS (입력 제외)", cls.toFixed(4)],
            ["관측된 shift 개수", String(shifts)],
          ]}
        />
      </div>

      <div className="mt-5 grid gap-6 md:grid-cols-2">
        <div>
          <div className="mono mb-2 text-[11px] text-[var(--bad)]">
            크기 미지정 — 도착 전 높이가 0이다
          </div>
          <div className="rounded border border-[var(--line)] p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={`bad-${nonce}`} src={src(0)} alt="크기 미지정" />
            <p className="mt-2 text-[13px] leading-relaxed">
              이미지 아래에 있는 이 문단은 이미지가 도착하는 순간 아래로 밀린다.
            </p>
          </div>
        </div>

        <div>
          <div className="mono mb-2 text-[11px] text-[var(--good)]">
            aspect-ratio 지정 — 자리를 미리 잡는다
          </div>
          <div className="rounded border border-[var(--line)] p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={`good-${nonce}`}
              src={src(140)}
              alt="크기 지정"
              width={600}
              height={340}
              style={{ width: "100%", height: "auto", aspectRatio: "600 / 340" }}
            />
            <p className="mt-2 text-[13px] leading-relaxed">
              이 문단은 이미지가 도착해도 움직이지 않는다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
