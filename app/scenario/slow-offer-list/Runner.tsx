"use client";

import { memo, useState } from "react";
import { Button, KV, LogPanel, Row, Toggle, useLog } from "@/components/lab-ui";
import { useRenderCount } from "@/components/RenderCount";

type Offer = { id: string; title: string; reward: number };

/** memo 없이 매번 다시 렌더되는 행. */
function PlainRow({ offer, meta }: { offer: Offer; meta: { tag: string } }) {
  useRenderCount();
  return (
    <li className="mono flex items-center justify-between border-b border-[var(--line)] py-1.5 text-[13px]">
      <span>{offer.title}</span>
      <span className="text-[var(--muted)]">
        {offer.reward}P · {meta.tag}
      </span>
    </li>
  );
}

/** memo가 걸린 행. 단, 넘어오는 meta가 매번 새 객체면 소용이 없다. */
const MemoRow = memo(PlainRow);

export function Runner() {
  const { lines, log, clear } = useLog();

  const [slowApi, setSlowApi] = useState(true);
  const [bigPayload, setBigPayload] = useState(false);
  const [sequentialDetail, setSequentialDetail] = useState(true);
  const [bigImage, setBigImage] = useState(true);
  const [memoRows, setMemoRows] = useState(false);

  const [offers, setOffers] = useState<Offer[]>([]);
  const [loadMs, setLoadMs] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [nudge, setNudge] = useState(0);

  // 매 렌더마다 새로 만들어지는 객체. memo를 무력화한다.
  const meta = { tag: `n${nudge}` };

  async function load() {
    setBusy(true);
    clear();
    const t0 = performance.now();

    const params = new URLSearchParams({
      count: "12",
      slowMs: slowApi ? "1200" : "0",
      payloadRows: bigPayload ? "20000" : "0",
    });
    log(`GET /api/offers?${params}`);
    const res = await fetch(`/api/offers?${params}`);
    const data = await res.json();
    setOffers(data.offers);
    log(`목록 도착 (+${Math.round(performance.now() - t0)}ms)`);

    if (sequentialDetail) {
      // 목록을 받은 뒤 항목마다 순차로 상세를 부른다. Waterfall이 계단식이 된다.
      for (const offer of data.offers.slice(0, 5)) {
        await fetch(`/api/offer-detail?id=${offer.id}&ms=200`);
      }
      log(`상세 5건 순차 완료 (+${Math.round(performance.now() - t0)}ms)`);
    } else {
      await Promise.all(
        data.offers
          .slice(0, 5)
          .map((o: Offer) => fetch(`/api/offer-detail?id=${o.id}&ms=200`)),
      );
      log(`상세 5건 병렬 완료 (+${Math.round(performance.now() - t0)}ms)`);
    }

    const total = Math.round(performance.now() - t0);
    setLoadMs(total);
    log(`총 ${total}ms`);
    setBusy(false);
  }

  const Row_ = memoRows ? MemoRow : PlainRow;

  return (
    <div>
      <div className="mono mb-2 text-[11px] uppercase tracking-wider text-[var(--muted)]">
        원인 토글 — 반드시 하나씩만 바꾼다
      </div>
      <div className="grid gap-1.5 md:grid-cols-2">
        <Toggle label="느린 API (slowMs=1200)" checked={slowApi} onChange={setSlowApi} />
        <Toggle
          label="큰 페이로드 (payloadRows=20000)"
          checked={bigPayload}
          onChange={setBigPayload}
        />
        <Toggle
          label="상세를 순차 호출"
          checked={sequentialDetail}
          onChange={setSequentialDetail}
        />
        <Toggle label="큰 이미지 표시" checked={bigImage} onChange={setBigImage} />
        <Toggle label="행에 memo 적용" checked={memoRows} onChange={setMemoRows} />
      </div>

      <div className="mt-4">
        <Row>
          <Button onClick={load} disabled={busy}>
            {busy ? "불러오는 중…" : "목록 불러오기"}
          </Button>
          <Button onClick={() => setNudge((n) => n + 1)}>
            부모 상태만 변경 (nudge={nudge})
          </Button>
        </Row>
      </div>

      <div className="mt-4">
        <KV
          items={[
            ["총 로드 시간", loadMs === null ? "—" : `${loadMs}ms`],
            ["행 컴포넌트", memoRows ? "memo 적용" : "memo 없음"],
            ["행에 넘기는 meta", "매 렌더 새 객체 { tag }"],
          ]}
        />
      </div>

      {bigImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/api/image?ms=1500&w=1200&h=420&hue=20"
          alt="배너"
          width={1200}
          height={420}
          className="mt-4 w-full rounded border border-[var(--line)]"
        />
      )}

      <ul className="mt-4">
        {offers.length === 0 && (
          <li className="mono py-3 text-[13px] text-[var(--muted)]">—</li>
        )}
        {offers.map((offer) => (
          <Row_ key={offer.id} offer={offer} meta={meta} />
        ))}
      </ul>

      <p className="mt-4 text-[12px] leading-relaxed text-[var(--muted)]">
        &quot;부모 상태만 변경&quot;은 네트워크를 전혀 건드리지 않는다. 그런데도
        느리다면 병목은 네트워크가 아니다. memo를 켜도 행이 계속 렌더된다면 그
        이유는 Profiler의 변경된 prop 이름에서 확인한다.
      </p>

      <LogPanel lines={lines} onClear={clear} />
    </div>
  );
}
