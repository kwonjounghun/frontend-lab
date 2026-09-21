import { LabLink } from "@/components/LabLink";
import { PHASES } from "@/lib/labs/phases";
import { EXPERIMENTS } from "@/lib/labs/registry";
import { EnvBadge } from "@/components/EnvBadge";

export default function Home() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tight">frontend-lab</h1>
      <p className="mt-3 leading-relaxed text-[var(--fg)]/85">
        브라우저·React·Network·배포 환경을 검증하는 실험실이다. 포트폴리오가
        아니라, 세운 가설을 브라우저에서 관찰 가능한 증거로 바꾸는 연습을 위한
        것이다.
      </p>

      <div className="mono mt-6 rounded border border-[var(--line)] bg-[var(--panel)] px-4 py-3 text-[13px] leading-relaxed text-[var(--accent)]">
        한 예제 = 하나의 질문 = 하나의 관찰 포인트
      </div>

      <a href="/foundations" className="mt-6 block rounded-lg border border-emerald-300/25 bg-emerald-300/5 p-5 transition hover:border-emerald-300/60">
        <span className="mono text-[11px] tracking-widest text-emerald-300">별도 학습 과정</span>
        <span className="mt-2 flex items-center justify-between gap-4 text-lg font-semibold">프론트엔드 역량 보완 학습 <span aria-hidden="true">↗</span></span>
        <span className="mt-2 block text-sm leading-relaxed text-[var(--muted)]">구현할 때 헷갈리는 개념을 25개 차시로 확인해요. 전용 목차에서 설명과 실습을 고를 수 있어요.</span>
      </a>

      <div className="mt-6 space-y-2 text-[13px] leading-relaxed text-[var(--muted)]">
        <p>
          기존 실험 페이지는 같은 순서를 따른다. 질문 → 가설 → 실행 → 관찰 → 판단 →
          결과 기록.
        </p>
        <p>
          판단(검증/반증) 섹션은 기본으로 접혀 있다. DevTools를 먼저 보고 스스로
          결론을 낸 뒤에 펼친다.
        </p>
      </div>

      <div className="mt-10 space-y-8">
        {PHASES.map((phase) => {
          const items = EXPERIMENTS.filter((e) => e.phase === phase.no);
          return (
            <section key={phase.no}>
              <h2 className="text-lg font-semibold">
                <span className="mono mr-2 text-[var(--muted)]">
                  Phase {phase.no}.
                </span>
                {phase.title}
              </h2>
              <p className="mt-1 text-[13px] text-[var(--muted)]">
                {phase.goal}
              </p>
              <ul className="mt-3 space-y-2">
                {items.map((e) => (
                  <li key={e.id}>
                    <LabLink
                      href={e.path}
                      className="block rounded border border-[var(--line)] bg-[var(--panel)] px-4 py-3 transition hover:border-[var(--accent)]"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{e.title}</span>
                        <span className="mono text-[11px] text-[var(--muted)]">
                          {e.path}
                        </span>
                        <EnvBadge env={e.env} />
                      </div>
                      <p className="mt-1 text-[13px] leading-relaxed text-[var(--accent)]/80">
                        {e.question}
                      </p>
                    </LabLink>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <footer className="mono mt-16 border-t border-[var(--line)] pt-4 text-[12px] leading-relaxed text-[var(--muted)]">
        실험 {EXPERIMENTS.length}개 / Phase {PHASES.length}개
      </footer>
    </div>
  );
}
