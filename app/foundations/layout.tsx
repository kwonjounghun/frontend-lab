import type { Metadata } from "next";
import { StudyProvider } from "@/components/foundations/StudyProgress";
import { LESSONS } from "@/lib/foundations/registry";
import "./learning.css";

export const metadata: Metadata = {
  title: { default: "역량 보완 학습 | frontend-lab", template: "%s | 역량 보완 학습" },
  description: "비동기부터 서버 동시성까지, 25개 차시의 설명과 코드 실습으로 확인하는 프론트엔드 학습 과정",
};

export default function LearningLayout({ children }: { children: React.ReactNode }) {
  return <StudyProvider ids={LESSONS.map(lesson => lesson.id)}>{children}</StudyProvider>;
}
