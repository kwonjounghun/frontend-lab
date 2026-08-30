"use client";

import { useRef } from "react";

/**
 * 렌더 횟수 카운터.
 * 렌더 중에 ref를 증가시키는 건 일반적인 코드에서는 피할 패턴이지만,
 * 여기서는 "이 함수가 몇 번 실행됐는가" 자체가 관찰 대상이다.
 */
export function useRenderCount(name?: string) {
  const count = useRef(0);
  count.current += 1;
  if (name && typeof window !== "undefined") {
    console.log(`[render] ${name} #${count.current}`);
  }
  return count.current;
}

export function RenderBadge({
  label,
  count,
  tone = "default",
}: {
  label: string;
  count: number;
  tone?: "default" | "blocked";
}) {
  return (
    <div
      className="mono flex items-center justify-between rounded border px-3 py-2 text-[13px]"
      style={{
        borderColor: tone === "blocked" ? "var(--good)" : "var(--line)",
        background: "var(--panel)",
      }}
    >
      <span>{label}</span>
      <span
        style={{ color: tone === "blocked" ? "var(--good)" : "var(--accent)" }}
      >
        render × {count}
      </span>
    </div>
  );
}
