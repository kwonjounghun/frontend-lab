export const PROGRESS_PREFIX = "frontend-lab:foundations:v1:";
export type LessonRecord = { completed: boolean; note: string };
export const EMPTY_RECORD: LessonRecord = { completed: false, note: "" };

export function parseRecord(raw: string | null): LessonRecord {
  if (!raw) return { ...EMPTY_RECORD };
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return { ...EMPTY_RECORD };
    const record = value as Record<string, unknown>;
    return { completed: record.completed === true, note: typeof record.note === "string" ? record.note : "" };
  } catch {
    return { ...EMPTY_RECORD };
  }
}
