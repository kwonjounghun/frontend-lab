"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Row, Toggle } from "@/components/lab-ui";
import { RenderCountValue, useRenderCount } from "@/components/RenderCount";

/**
 * 렌더 횟수와 fetch 횟수를 나란히 보여준다.
 * 두 숫자가 같이 움직이는지 따로 움직이는지가 원인을 가르는 단서다.
 */
function Counter({
  label,
  renders,
  fetches,
}: {
  label: string;
  renders: number;
  fetches: number;
}) {
  return (
    <div className="mono flex items-center justify-between rounded border border-[var(--line)] bg-[var(--panel)] px-3 py-2 text-[13px]">
      <span>{label}</span>
      <span className="flex gap-4">
        <span className="text-[var(--muted)]">
          render 호출 × <RenderCountValue count={renders} />
        </span>
        <span style={{ color: fetches > 1 ? "var(--warn)" : "var(--accent)" }}>
          fetch × {fetches}
        </span>
      </span>
    </div>
  );
}

/** 케이스 A: deps=[]. Strict Mode가 무엇을 두 번 하고 무엇을 한 번 하는지 본다. */
function CaseStrictMode({ nudge }: { nudge: number }) {
  const renders = useRenderCount();
  const [count, setCount] = useState(0);
  useEffect(() => {
    fetch("/api/delay?ms=100&label=case-strict-mode").then(() =>
      setCount((c) => c + 1),
    );
  }, []);
  return (
    <Counter
      label={`A. deps=[] (nudge=${nudge} 무시)`}
      renders={renders}
      fetches={count}
    />
  );
}

/** 케이스 B: 관련 없는 값이 deps에 들어가 있다. */
function CaseWrongDeps({ nudge }: { nudge: number }) {
  const renders = useRenderCount();
  const [count, setCount] = useState(0);
  useEffect(() => {
    fetch("/api/delay?ms=100&label=case-wrong-deps").then(() =>
      setCount((c) => c + 1),
    );
  }, [nudge]);
  return (
    <Counter
      label={`B. deps=[nudge] — nudge=${nudge}`}
      renders={renders}
      fetches={count}
    />
  );
}

/**
 * 케이스 C: 매 렌더마다 새로 만들어지는 객체가 deps에 들어가 있다.
 * 값은 같지만 참조가 달라 effect가 매 렌더마다 다시 실행되고,
 * effect가 상태를 바꾸므로 그 자체가 다음 렌더를 부른다 — 무한 루프다.
 * 상한이 없으면 Network 탭이 이 요청으로만 채워져 다른 케이스를 볼 수 없다.
 */
const OBJECT_DEPS_LIMIT = 10;

function CaseObjectDeps({ nudge }: { nudge: number }) {
  const renders = useRenderCount();
  const [count, setCount] = useState(0);
  const fired = useRef(0);
  const params = { label: "case-object-deps" };
  useEffect(() => {
    if (fired.current >= OBJECT_DEPS_LIMIT) return;
    fired.current += 1;
    fetch(`/api/delay?ms=100&label=${params.label}`).then(() =>
      setCount((c) => c + 1),
    );
  }, [params]);
  return (
    <Counter
      label={`C. deps=[params] — 매 렌더 새 객체 (상한 ${OBJECT_DEPS_LIMIT}회, nudge=${nudge})`}
      renders={renders}
      fetches={count}
    />
  );
}

/** 케이스 D: effect 안에서 자기 deps를 다시 바꾼다. */
function CaseSelfTrigger({ enabled }: { enabled: boolean }) {
  const renders = useRenderCount();
  const [count, setCount] = useState(0);
  const [loadedAt, setLoadedAt] = useState<number | null>(null);
  const guard = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    if (guard.current >= 5) return;
    guard.current += 1;
    fetch("/api/delay?ms=100&label=case-self-trigger").then(() => {
      setCount((c) => c + 1);
      setLoadedAt(Date.now());
    });
  }, [enabled, loadedAt]);

  return (
    <Counter
      label="D. deps=[loadedAt] — effect가 loadedAt을 바꾼다 (상한 5회)"
      renders={renders}
      fetches={count}
    />
  );
}

export function Runner() {
  const [nudge, setNudge] = useState(0);
  const [mounted, setMounted] = useState(true);
  const [selfTrigger, setSelfTrigger] = useState(false);

  return (
    <div>
      <Row>
        <Button onClick={() => setNudge((n) => n + 1)}>
          관련 없는 상태 변경 (nudge={nudge})
        </Button>
        <Button onClick={() => setMounted((m) => !m)}>
          {mounted ? "언마운트" : "마운트"}
        </Button>
        <Toggle
          label="케이스 D 활성화"
          checked={selfTrigger}
          onChange={setSelfTrigger}
        />
      </Row>

      {mounted && (
        <div className="mt-4 space-y-2">
          <CaseStrictMode nudge={nudge} />
          <CaseWrongDeps nudge={nudge} />
          <CaseObjectDeps nudge={nudge} />
          <CaseSelfTrigger enabled={selfTrigger} />
        </div>
      )}

      <p className="mt-4 text-[12px] leading-relaxed text-[var(--muted)]">
        이 프로젝트는 <code>reactStrictMode: true</code>로 실행된다. 케이스 A의
        render 호출 수와 fetch 수를 적어 둔 뒤, 같은 페이지를{" "}
        <code>next build &amp;&amp; next start</code>로 열어 두 숫자를 다시 적는다.
        render 호출 수에는 Strict Mode의 추가 호출과 fetch 완료 상태 갱신이
        포함되고, 요청 완료의 배칭에 따라 합계가 달라질 수 있다. 커밋 수는
        Profiler에서 따로 확인한다. dev 서버를 막 띄운 직후 첫
        로드는 컴파일과 겹쳐 값이 흔들릴 수 있으므로 한 번 더 새로고침한 뒤의
        값을 쓴다. Network 탭은 label로 필터하면 케이스별로 나눠 볼 수 있다.
      </p>
    </div>
  );
}
