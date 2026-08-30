"use client";

import { useState } from "react";
import { Button, Row } from "@/components/lab-ui";
import { RenderBadge, useRenderCount } from "@/components/RenderCount";

/** props를 하나도 받지 않는 자식. */
function NoProps() {
  const n = useRenderCount("NoProps");
  return <RenderBadge label="NoProps — props 없음" count={n} />;
}

/** 값이 절대 바뀌지 않는 props를 받는 자식. */
function StaticProps({ label }: { label: string }) {
  const n = useRenderCount("StaticProps");
  return <RenderBadge label={`StaticProps — label="${label}" (고정)`} count={n} />;
}

/** 실제로 값이 바뀌는 props를 받는 자식. */
function ChangingProps({ value }: { value: number }) {
  const n = useRenderCount("ChangingProps");
  return <RenderBadge label={`ChangingProps — value=${value}`} count={n} />;
}

/** children으로 넘어온 엘리먼트를 그대로 렌더하는 자식. */
function Wrapper({ children }: { children: React.ReactNode }) {
  const n = useRenderCount("Wrapper");
  return (
    <div className="space-y-2">
      <RenderBadge label="Wrapper — children을 그대로 렌더" count={n} />
      <div className="pl-4">{children}</div>
    </div>
  );
}

export function Runner() {
  const [count, setCount] = useState(0);
  const [unrelated, setUnrelated] = useState(0);

  return (
    <div>
      <Row>
        <Button onClick={() => setCount((c) => c + 1)}>
          자식에게 전달되는 상태 변경 (count={count})
        </Button>
        <Button onClick={() => setUnrelated((c) => c + 1)}>
          자식과 무관한 상태 변경 (unrelated={unrelated})
        </Button>
      </Row>

      <div className="mt-4 space-y-2">
        <NoProps />
        <StaticProps label="fixed" />
        <ChangingProps value={count} />
        <Wrapper>
          <NoProps />
        </Wrapper>
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-[var(--muted)]">
        두 버튼 모두 부모를 리렌더시킨다. 어느 자식이 함께 렌더되는지, 그리고
        props 변화 여부와 상관이 있는지 본다. 렌더 로그는 콘솔에도 찍힌다.
      </p>
    </div>
  );
}
