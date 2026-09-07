"use client";

import { useState } from "react";
import { Button } from "@/components/lab-ui";
import { ErrorBoundary } from "./ErrorBoundary";

function Case({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded border border-[var(--line)] bg-[var(--panel)] p-3">
      <div className="mono mb-2 text-[11px] text-[var(--muted)]">{label}</div>
      {children}
    </div>
  );
}

/** 1. 렌더 중에 throw. Error Boundary가 잡는 대표적인 경우다. */
function RenderThrower({ armed }: { armed: boolean }) {
  if (armed) throw new Error("render 중 throw");
  return <div className="mono text-[13px]">정상 렌더 중</div>;
}

/** 2. 이벤트 핸들러 안에서 throw. React 렌더 사이클 밖이다. */
function HandlerThrower() {
  return (
    <Button
      tone="danger"
      onClick={() => {
        throw new Error("event handler 중 throw");
      }}
    >
      핸들러에서 throw
    </Button>
  );
}

/** 3. setTimeout / Promise 안에서 throw. 역시 렌더 사이클 밖이다. */
function AsyncThrower() {
  return (
    <div className="flex gap-2">
      <Button
        tone="danger"
        onClick={() => {
          setTimeout(() => {
            throw new Error("setTimeout 중 throw");
          }, 0);
        }}
      >
        setTimeout에서 throw
      </Button>
      <Button
        tone="danger"
        onClick={() => {
          void Promise.reject(new Error("Promise reject"));
        }}
      >
        Promise reject
      </Button>
    </div>
  );
}

export function Runner() {
  const [armed, setArmed] = useState(false);

  return (
    <div className="space-y-3">
      <Case label="1. render 중 throw">
        <div className="mb-2">
          <Button tone="danger" onClick={() => setArmed(true)}>
            렌더에서 throw 시키기
          </Button>
        </div>
        <ErrorBoundary label="render case" onReset={() => setArmed(false)}>
          <RenderThrower armed={armed} />
        </ErrorBoundary>
      </Case>

      <Case label="2. event handler 중 throw">
        <ErrorBoundary label="handler case">
          <HandlerThrower />
        </ErrorBoundary>
      </Case>

      <Case label="3. async callback 중 throw">
        <ErrorBoundary label="async case">
          <AsyncThrower />
        </ErrorBoundary>
      </Case>

      <p className="text-[12px] leading-relaxed text-[var(--muted)]">
        세 케이스 모두 같은 Error Boundary로 감싸져 있다. 어느 경우에만 fallback이
        뜨는지, 나머지는 콘솔에 어떤 형태로 남는지 비교한다. dev 모드에서는
        Next.js 오버레이가 먼저 뜨므로 닫고 확인한다.
      </p>
    </div>
  );
}
