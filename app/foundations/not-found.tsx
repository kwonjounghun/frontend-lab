import { LabLink } from "@/components/LabLink";

export default function NotFound() {
  return <div className="learn-chapter-hero"><h1>이 주소에는 학습 차시가 없어요.</h1><p className="learn-lead">전체 목차에서 찾는 내용을 골라보세요.</p><LabLink href="/foundations" className="learn-button">전체 목차 보기 →</LabLink></div>;
}
