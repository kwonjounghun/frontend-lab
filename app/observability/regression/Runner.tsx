"use client";

import { useEffect, useRef, useState } from "react";
import { Button, KV, Row } from "@/components/lab-ui";
import { getDocumentVitals } from "@/lib/observability/document-vitals";
import {
  REGRESSION_ROUTE,
  VERSIONS,
  type Sample,
  type VersionKey,
} from "@/lib/observability/regression";

export function Runner({ version }: { version: VersionKey }) {
  const [history, setHistory] = useState<Sample[]>([]);
  const [needsReload, setNeedsReload] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const image = imageRef.current;
    setImageLoaded(Boolean(image?.complete && image.naturalWidth > 0));
    const vitals = getDocumentVitals();
    const matchesDocument =
      vitals.context.route === REGRESSION_ROUTE && vitals.context.version === version;
    setNeedsReload(!matchesDocument);
    setHistory(vitals.getHistory());
    if (!matchesDocument) return;

    const update = () => setHistory(vitals.getHistory());
    const unsubscribe = vitals.subscribe(update);
    vitals.start();
    update();
    return unsubscribe;
  }, [version]);

  function switchTo(v: VersionKey) {
    // A new document makes its SSR image, visible version and metric tag agree.
    // The departing document retains its original version even during pagehide.
    const url = new URL(REGRESSION_ROUTE, location.origin);
    url.searchParams.set("version", v);
    location.assign(url.href);
  }

  const conf = VERSIONS[version];

  return (
    <div>
      {/* Put the largest candidate first so it is visible without scrolling. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imageRef}
        src={`/api/image?ms=${conf.imageMs}&w=900&h=420&pattern=noise&hue=${version === "A" ? 150 : 350}`}
        alt={`${conf.label} LCP 후보 이미지`}
        width={900}
        height={420}
        loading="eager"
        fetchPriority="high"
        onLoad={() => setImageLoaded(true)}
        style={{ width: "100%", height: "auto", aspectRatio: "900 / 420" }}
        className="rounded border border-[var(--line)]"
      />

      <p role="status" className="my-3 text-[12px] leading-relaxed text-[var(--muted)]">
        {imageLoaded ? "이미지 도착 완료. " : "이미지를 기다리는 중. "}
        이미지가 보일 때까지 클릭·키 입력·스크롤 없이 기다린 뒤, 버전 전환이나
        탭 숨김으로 LCP를 확정한다. 이미지가 처음부터 화면 안에 보이도록 창 높이를 확보한다.
      </p>

      {needsReload && (
        <p className="mb-3 text-[13px] text-[var(--warn)]">
          링크 이동으로는 새 LCP 측정이 시작되지 않는다. 아래 버전 버튼으로 새 문서를 연다.
        </p>
      )}

      <Row>
        <Button onClick={() => switchTo("A")}>버전 A로 전환 후 새로고침</Button>
        <Button onClick={() => switchTo("B")}>버전 B로 전환 후 새로고침</Button>
        <Button
          onClick={() => {
            getDocumentVitals().clearHistory();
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
            ["route 태그", REGRESSION_ROUTE],
          ]}
        />
      </div>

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
              <tr key={s.id ?? i}>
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
        새로고침해 값의 분포를 만든 뒤 비교한다. 버전은 URL로 고정되며 표본은
        metric id마다 한 개씩 최대 20개 저장한다.
      </p>
    </div>
  );
}
