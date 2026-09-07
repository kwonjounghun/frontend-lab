"use client";

import { useEffect, useState } from "react";

function Card({
  title,
  tone,
  children,
}: {
  title: string;
  tone: "bad" | "warn" | "good";
  children: React.ReactNode;
}) {
  const color =
    tone === "bad" ? "var(--bad)" : tone === "warn" ? "var(--warn)" : "var(--good)";
  return (
    <div
      className="rounded border bg-[var(--panel)] p-3"
      style={{ borderColor: color }}
    >
      <div className="mono mb-2 text-[11px]" style={{ color }}>
        {title}
      </div>
      <div className="mono text-[13px]">{children}</div>
    </div>
  );
}

/** 서버와 클라이언트가 서로 다른 값을 만든다. hydration 에러가 난다. */
export function MismatchCase() {
  const where = typeof window === "undefined" ? "server" : "client";
  return (
    <Card title="1. 불일치 — 서버/클라이언트가 다른 값을 렌더" tone="bad">
      렌더 위치: {where}
    </Card>
  );
}

/** 경고와 hydration 중 텍스트 보정을 생략하므로 서버 텍스트가 남는다. */
export function SuppressedCase() {
  const where = typeof window === "undefined" ? "server" : "client";
  return (
    <Card title="2. suppressHydrationWarning — 경고와 텍스트 보정 생략" tone="warn">
      <span suppressHydrationWarning>렌더 위치: {where}</span>
    </Card>
  );
}

/** 첫 렌더는 서버와 같은 값으로 맞추고, 이후 effect에서 바꾼다. */
export function CorrectCase() {
  const [where, setWhere] = useState("server");
  useEffect(() => setWhere("client"), []);
  return (
    <Card title="3. effect로 교체 — 첫 렌더는 서버와 동일" tone="good">
      렌더 위치: {where}
    </Card>
  );
}
