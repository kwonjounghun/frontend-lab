"use client";

import { useEffect, useRef } from "react";

/**
 * 현재 마운트에서 관측한 컴포넌트 함수 호출 수. 커밋 수가 아니다.
 * 렌더 중에 ref를 증가시키는 건 일반적인 코드에서는 피할 패턴이지만,
 * 여기서는 "이 함수가 몇 번 실행됐는가" 자체가 관찰 대상이다.
 * Strict Mode의 추가 호출도 포함하며, 마운트가 버려지면 이 ref도 버려진다.
 * 반환값을 SSR 텍스트에 직접 넣지 말고 RenderCountValue/RenderBadge로 표시한다.
 */
export function useRenderCount(name?: string) {
  const count = useRef(0);
  count.current += 1;
  if (name && typeof window !== "undefined") {
    console.log(`[render] ${name} #${count.current}`);
  }
  return count.current;
}

/**
 * 서버와 첫 클라이언트 렌더는 같은 placeholder를 출력한다.
 * 숫자는 커밋 후 이 leaf의 텍스트만 갱신하므로 관측 대상의 추가 렌더를 만들지 않는다.
 */
export function RenderCountValue({ count }: { count: number }) {
  const element = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (element.current) element.current.textContent = String(count);
  }, [count]);
  return (
    <span
      ref={element}
      title="컴포넌트 함수 호출 수. Strict Mode의 추가 호출을 포함하며 커밋 수와 다릅니다."
    >
      —
    </span>
  );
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
        render 호출 × <RenderCountValue count={count} />
      </span>
    </div>
  );
}
