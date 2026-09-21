export type Lesson = {
  slug: string;
  number: string;
  title: string;
  summary: string;
  /** 개념이 필요한 구체적인 상황. 요약은 이 상황에 답하는 핵심 문장으로 쓴다. */
  scenario: string;
  /** 이 차시를 마친 독자가 할 수 있는 한 가지 행동. */
  goal: string;
  prerequisites: { id: string; reason: string }[];
  duration: number;
  objectives: string[];
  sections: {
    title: string;
    paragraphs: string[];
    code?: string;
    codeLabel?: string;
    codeResult?: string;
    bullets?: string[];
    table?: { caption: string; headers: string[]; rows: string[][] };
  }[];
  exercise: {
    kind: "browser" | "console" | "devtools" | "reasoning" | "project";
    preparation: string[];
    expected: string;
    title: string;
    prompt: string;
    steps: string[];
    answer: string[];
  };
  checks: { question: string; answer: string }[];
  sources: { title: string; url: string }[];
  playground?: "event-loop" | "race" | "deduplication";
};

export type Chapter = {
  slug: string;
  number: number;
  title: string;
  description: string;
  priority: string;
  lessons: Lesson[];
};
