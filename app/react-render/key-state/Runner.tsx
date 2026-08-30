"use client";

import { useEffect, useState } from "react";
import { Button, KV, LogPanel, Row, useLog } from "@/components/lab-ui";

/** 내부 state를 가진 컴포넌트. key 변경으로 이 state가 살아남는지 본다. */
function StatefulInput({
  name,
  onLifecycle,
}: {
  name: string;
  onLifecycle: (msg: string) => void;
}) {
  const [value, setValue] = useState("");

  useEffect(() => {
    onLifecycle(`mount   ${name}`);
    return () => onLifecycle(`unmount ${name}`);
    // 마운트/언마운트 시점만 관찰한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="rounded border border-[var(--line)] bg-[var(--panel)] p-3">
      <div className="mono mb-1 text-[11px] text-[var(--muted)]">{name}</div>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="여기에 입력한 값이 살아남는가"
        className="mono w-full rounded border border-[var(--line)] bg-[var(--panel-2)] px-2 py-1.5 text-[13px]"
      />
    </div>
  );
}

type Item = { id: string; label: string };

export function Runner() {
  const { lines, log, clear } = useLog();
  const [keySeed, setKeySeed] = useState(0);
  const [rerender, setRerender] = useState(0);
  const [items, setItems] = useState<Item[]>([
    { id: "a", label: "항목 A" },
    { id: "b", label: "항목 B" },
  ]);
  const [nth, setNth] = useState(0);

  function prepend() {
    const id = `n${nth}`;
    setNth((n) => n + 1);
    setItems((prev) => [{ id, label: `새 항목 ${id}` }, ...prev]);
    log(`리스트 앞에 ${id} 추가`);
  }

  return (
    <div>
      <section>
        <div className="mono mb-2 text-[11px] uppercase tracking-wider text-[var(--muted)]">
          1. key 고정 vs key 변경
        </div>
        <Row>
          <Button onClick={() => setRerender((r) => r + 1)}>
            key 그대로 두고 리렌더 ({rerender})
          </Button>
          <Button onClick={() => setKeySeed((k) => k + 1)}>
            key 바꾸기 (key=&quot;box-{keySeed}&quot;)
          </Button>
        </Row>
        <div className="mt-3">
          <StatefulInput key={`box-${keySeed}`} name={`box-${keySeed}`} onLifecycle={log} />
        </div>
      </section>

      <section className="mt-8">
        <div className="mono mb-2 text-[11px] uppercase tracking-wider text-[var(--muted)]">
          2. index를 key로 쓴 리스트
        </div>
        <Row>
          <Button onClick={prepend}>리스트 맨 앞에 항목 추가</Button>
        </Row>
        <div className="mt-3">
          <KV items={[["현재 순서", items.map((i) => i.id).join(" → ")]]} />
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          <div>
            <div className="mono mb-1 text-[11px] text-[var(--muted)]">
              key={"{index}"}
            </div>
            <div className="space-y-2">
              {items.map((item, index) => (
                <StatefulInput key={index} name={`index:${item.id}`} onLifecycle={log} />
              ))}
            </div>
          </div>
          <div>
            <div className="mono mb-1 text-[11px] text-[var(--muted)]">
              key={"{item.id}"}
            </div>
            <div className="space-y-2">
              {items.map((item) => (
                <StatefulInput key={item.id} name={`id:${item.id}`} onLifecycle={log} />
              ))}
            </div>
          </div>
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-[var(--muted)]">
          양쪽 입력칸에 각각 다른 값을 채운 뒤 항목을 앞에 추가한다. 어느 쪽에서
          입력값이 엉뚱한 항목에 남는지 본다.
        </p>
      </section>

      <LogPanel lines={lines} onClear={clear} />
    </div>
  );
}
