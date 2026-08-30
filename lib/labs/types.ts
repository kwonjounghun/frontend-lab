export type LabEnv = "local-ok" | "vercel-only" | "prod-build-only";

export type Experiment = {
  /** 레지스트리 키. 페이지 경로와 1:1로 대응한다. */
  id: string;
  /** 로드맵 Phase 번호. */
  phase: number;
  path: string;
  title: string;
  /** 이 실험에서 확인하려는 단 하나의 질문. */
  question: string;
  /** 관찰 전에 세우는 예상. */
  hypothesis: string;
  /** DevTools 어디를 볼 것인가. */
  devtools: string[];
  /** 무엇이 보이면 가설이 맞는가. */
  expected: string[];
  /** 무엇이 보이면 가설이 틀린가. */
  falsifiableBy: string[];
  /**
   * 이 실험이 어느 환경에서 유효한가.
   * local-ok       : `next dev`에서도 가설 검증이 가능하다
   * vercel-only    : Vercel 배포 환경에서만 관찰 대상이 존재한다
   * prod-build-only: production build(`next build && next start`)가 필요하다
   */
  env: LabEnv;
  /** 다음 실험 id. */
  next?: string;
};

export type Phase = {
  no: number;
  title: string;
  goal: string;
};
