"use client";

import { useState } from "react";
import { Button } from "@/components/lab-ui";
import { HttpProbe } from "@/components/HttpProbe";

export function Runner() {
  const [version, setVersion] = useState(1);
  return (
    <div>
      <HttpProbe
        // key를 바꿔 표를 새로 시작한다. 버전 전환 지점이 표에서 섞이지 않게 한다.
        key={version}
        url={`/api/cache/etag?v=${version}`}
        headerKeys={["etag", "cache-control"]}
        bodyField="version"
        extraButtons={
          <Button onClick={() => setVersion((v) => v + 1)}>
            리소스 버전 올리기 (현재 v{version})
          </Button>
        }
      />
      <p className="mt-3 text-[12px] leading-relaxed text-[var(--muted)]">
        같은 v로 반복 요청하면 304가 나오고, v를 올리면 ETag가 달라져 200으로
        돌아온다. Request Headers의 if-none-match를 함께 본다.
      </p>
    </div>
  );
}
