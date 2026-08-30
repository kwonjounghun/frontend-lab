"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 실험 결과 기록란. localStorage에만 저장한다.
 * 서버로 보내지 않으므로 Network 탭에 잡음을 추가하지 않는다.
 */
export function ResultNote({ experimentId }: { experimentId: string }) {
  const storageKey = `frontend-lab:result:${experimentId}`;
  const [value, setValue] = useState("");
  const [saved, setSaved] = useState<string | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      setValue(window.localStorage.getItem(storageKey) ?? "");
    } catch {
      // Private 모드 등에서 접근이 막히면 기록 기능만 비활성화된다.
    }
    loaded.current = true;
  }, [storageKey]);

  useEffect(() => {
    if (!loaded.current) return;
    const t = setTimeout(() => {
      try {
        window.localStorage.setItem(storageKey, value);
        setSaved(new Date().toLocaleTimeString("ko-KR"));
      } catch {
        // 저장 실패는 조용히 무시한다.
      }
    }, 400);
    return () => clearTimeout(t);
  }, [value, storageKey]);

  return (
    <div>
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={5}
        placeholder="관찰한 것을 그대로 적는다. 해석은 그 다음이다.&#10;예) Waiting 1.98s / Content Download 3ms / Size 412B"
        className="mono w-full resize-y rounded border border-[var(--line)] bg-[var(--panel-2)] p-3 text-[13px] leading-relaxed text-[var(--fg)] outline-none focus:border-[var(--accent)]"
      />
      <div className="mt-1 text-[11px] text-[var(--muted)]">
        {saved ? `${saved} 저장됨 (이 브라우저에만)` : "이 브라우저에만 저장된다"}
      </div>
    </div>
  );
}
