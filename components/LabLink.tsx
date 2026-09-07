import Link from "next/link";

/** 문서 수명에 종속된 실험은 새 문서에서 시작한다. */
export function LabLink({ href, children, className }: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  if (/^\/(performance|observability)\//.test(href)) {
    return <a href={href} className={className}>{children}</a>;
  }
  // 다른 실험 청크의 사전 로드가 Network/Coverage 관측에 끼어들지 않게 한다.
  return <Link href={href} prefetch={false} className={className}>{children}</Link>;
}
