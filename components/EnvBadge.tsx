import type { LabEnv } from "@/lib/labs/types";

const LABEL: Record<LabEnv, { text: string; hint: string; color: string }> = {
  "local-ok": {
    text: "local OK",
    hint: "next dev에서도 가설 검증이 가능한 실험이다.",
    color: "var(--good)",
  },
  "vercel-only": {
    text: "Vercel 전용",
    hint: "관찰 대상 헤더/동작이 Vercel 엣지에만 존재한다. 로컬에서는 검증되지 않는다.",
    color: "var(--warn)",
  },
  "prod-build-only": {
    text: "production build 필요",
    hint: "next build && next start 또는 배포본에서만 가설이 성립한다. dev 모드 결과로 판단하지 않는다.",
    color: "var(--warn)",
  },
};

export function EnvBadge({ env }: { env: LabEnv }) {
  const meta = LABEL[env];
  return (
    <span
      title={meta.hint}
      className="mono rounded border px-2 py-0.5 text-[11px]"
      style={{ borderColor: meta.color, color: meta.color }}
    >
      {meta.text}
    </span>
  );
}

export function EnvNotice({ env }: { env: LabEnv }) {
  if (env === "local-ok") return null;
  return (
    <div
      className="rounded border px-4 py-3 text-[13px] leading-relaxed"
      style={{
        borderColor: "var(--warn)",
        color: "var(--warn)",
        background: "rgba(251,191,36,0.06)",
      }}
    >
      {LABEL[env].hint}
    </div>
  );
}
