import type { Metadata } from "next";
import { LabLink } from "@/components/LabLink";
import "./globals.css";
import { PHASES } from "@/lib/labs/phases";
import { EXPERIMENTS } from "@/lib/labs/registry";
import { AppShell } from "@/components/AppShell";
import { CHAPTERS } from "@/lib/foundations/registry";

export const metadata: Metadata = {
  title: "frontend-lab",
  description:
    "가설을 브라우저에서 관찰 가능한 증거로 바꾸는 프론트엔드 실험실",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="min-h-screen">
        <AppShell chapters={CHAPTERS.map(({ slug, title, number }) => ({ slug, title, number }))} labNavigation={<>
            <LabLink
              href="/"
              className="mono block text-sm font-bold tracking-tight text-[var(--accent)]"
            >
              frontend-lab
            </LabLink>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              한 예제 = 하나의 질문 = 하나의 관찰 포인트
            </p>
            <nav className="mt-6 space-y-5">
              {PHASES.map((phase) => (
                <div key={phase.no}>
                  <div className="mono text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Phase {phase.no}. {phase.title}
                  </div>
                  <ul className="mt-1.5 space-y-0.5">
                    {EXPERIMENTS.filter((e) => e.phase === phase.no).map((e) => (
                      <li key={e.id}>
                        <LabLink
                          href={e.path}
                          className="block rounded px-2 py-1 text-[13px] text-[var(--fg)]/80 hover:bg-[var(--panel)] hover:text-[var(--accent)]"
                        >
                          {e.title}
                        </LabLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </>}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
