import { LabLink } from "@/components/LabLink";
import { getExperiment, getNext } from "@/lib/labs/registry";
import { PHASES } from "@/lib/labs/phases";
import { EnvBadge, EnvNotice } from "./EnvBadge";
import { ResultNote } from "./ResultNote";

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8">
      <h2 className="mono mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
        {label}
      </h2>
      {children}
    </section>
  );
}

/**
 * 모든 실험 페이지의 공통 골격.
 *
 * 검증/반증 섹션은 기본으로 접혀 있다.
 * 먼저 DevTools를 보고 스스로 판단한 뒤에 펼치라는 뜻이다.
 */
export function LabLayout({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  const exp = getExperiment(id);
  const next = getNext(id);
  const phase = PHASES.find((p) => p.no === exp.phase);

  return (
    <article className="max-w-3xl">
      <div className="mono flex items-center gap-3 text-[11px] text-[var(--muted)]">
        <span>
          Phase {exp.phase}. {phase?.title}
        </span>
        <span className="text-[var(--line)]">·</span>
        <span>{exp.path}</span>
        <EnvBadge env={exp.env} />
      </div>

      <h1 className="mt-2 text-2xl font-bold tracking-tight">{exp.title}</h1>

      <Section label="질문">
        <p className="text-lg leading-relaxed text-[var(--accent)]">
          {exp.question}
        </p>
      </Section>

      <Section label="가설">
        <p className="leading-relaxed text-[var(--fg)]/85">{exp.hypothesis}</p>
      </Section>

      {exp.env !== "local-ok" && (
        <div className="mt-6">
          <EnvNotice env={exp.env} />
        </div>
      )}

      <Section label="실행">
        <div className="lab-surface">{children}</div>
      </Section>

      <Section label="관찰 — DevTools 어디를 볼 것인가">
        <ul className="space-y-1.5">
          {exp.devtools.map((d) => (
            <li
              key={d}
              className="mono flex gap-2 text-[13px] leading-relaxed text-[var(--fg)]/80"
            >
              <span className="text-[var(--muted)]">▸</span>
              <span>{d}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section label="판단">
        <p className="mb-3 text-[13px] text-[var(--muted)]">
          먼저 DevTools를 보고 스스로 결론을 내린 뒤에 펼친다.
        </p>
        <details className="rounded border border-[var(--line)] bg-[var(--panel)] px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium text-[var(--good)]">
            무엇이 보이면 가설이 맞는가
          </summary>
          <ul className="mt-3 space-y-1.5">
            {exp.expected.map((x) => (
              <li key={x} className="flex gap-2 text-[13px] leading-relaxed">
                <span className="text-[var(--good)]">✓</span>
                <span>{x}</span>
              </li>
            ))}
          </ul>
        </details>
        <details className="mt-2 rounded border border-[var(--line)] bg-[var(--panel)] px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium text-[var(--bad)]">
            무엇이 보이면 가설이 틀렸는가
          </summary>
          <ul className="mt-3 space-y-1.5">
            {exp.falsifiableBy.map((x) => (
              <li key={x} className="flex gap-2 text-[13px] leading-relaxed">
                <span className="text-[var(--bad)]">✕</span>
                <span>{x}</span>
              </li>
            ))}
          </ul>
        </details>
      </Section>

      <Section label="결과 기록">
        <ResultNote experimentId={exp.id} />
      </Section>

      {next && (
        <div className="mt-10 border-t border-[var(--line)] pt-4">
          <LabLink
            href={next.path}
            className="mono text-sm text-[var(--accent)] hover:underline"
          >
            다음 실험 → {next.title}
          </LabLink>
        </div>
      )}
    </article>
  );
}
