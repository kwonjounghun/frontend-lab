"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { LabLink } from "@/components/LabLink";
import { EMPTY_RECORD, parseRecord, PROGRESS_PREFIX, type LessonRecord } from "@/lib/foundations/progress";

type ProgressContext = {
  records: Record<string, LessonRecord>;
  ready: boolean;
  storageError: boolean;
  update: (id: string, patch: Partial<LessonRecord>) => boolean;
};
const Context = createContext<ProgressContext | null>(null);

export function StudyProvider({ ids, children }: { ids: string[]; children: React.ReactNode }) {
  const [records, setRecords] = useState<Record<string, LessonRecord>>({});
  const recordsRef = useRef(records);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    const initial: Record<string, LessonRecord> = {};
    try {
      for (const id of ids) initial[id] = parseRecord(localStorage.getItem(PROGRESS_PREFIX + id));
    } catch { setStorageError(true); }
    recordsRef.current = initial;
    setRecords(initial);
    setReady(true);
    const sync = (event: StorageEvent) => {
      if (event.storageArea !== localStorage) return;
      if (event.key === null) {
        recordsRef.current = {};
        setRecords({});
      } else if (event.key.startsWith(PROGRESS_PREFIX)) {
        const id = event.key.slice(PROGRESS_PREFIX.length);
        if (!ids.includes(id)) return;
        const next = { ...recordsRef.current, [id]: parseRecord(event.newValue) };
        recordsRef.current = next;
        setRecords(next);
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [ids]);

  const update = useCallback((id: string, patch: Partial<LessonRecord>) => {
    let previous = recordsRef.current[id] ?? EMPTY_RECORD;
    let persisted = true;
    try { previous = parseRecord(localStorage.getItem(PROGRESS_PREFIX + id)); }
    catch { persisted = false; }
    // 저장 실패 중에도 현재 탭의 기록은 유지한다.
    if (storageError) previous = recordsRef.current[id] ?? previous;
    const record = { ...previous, ...patch };
    try { localStorage.setItem(PROGRESS_PREFIX + id, JSON.stringify(record)); }
    catch { persisted = false; }
    setStorageError(!persisted);
    const next = { ...recordsRef.current, [id]: record };
    recordsRef.current = next;
    setRecords(next);
    return persisted;
  }, [storageError]);

  return <Context.Provider value={{ records, ready, storageError, update }}>{children}</Context.Provider>;
}

function useProgress() {
  const value = useContext(Context);
  if (!value) throw new Error("StudyProvider is required");
  return value;
}

type LessonLink = { id: string; href: string; title: string; number: string };

export function ProgressOverview({ lessons }: { lessons: LessonLink[] }) {
  const { records, ready, storageError } = useProgress();
  const completed = lessons.filter(lesson => records[lesson.id]?.completed).length;
  const next = lessons.find(lesson => !records[lesson.id]?.completed);
  return <section className="learn-progress-panel" aria-label="나의 학습 진도">
    <div className="learn-progress-heading"><span className="learn-eyebrow">내 학습 기록</span><span className="mono">{ready ? completed : "—"}<span className="learn-muted"> / {lessons.length} 차시</span></span></div>
    <progress value={completed} max={lessons.length} aria-label="완료한 차시" />
    <p className="learn-muted">{!ready ? "학습 기록을 불러오고 있어요." : !next ? "모든 차시에 완료를 표시했어요. 차근히 쌓아온 기록을 보며 필요한 내용을 다시 살펴보세요." : "실습한 차시에 완료를 표시하면 여기서 이어서 볼 수 있어요."}</p>
    {ready && next && <LabLink href={next.href} className="learn-button">{completed > 0 ? "이어서 읽기" : "첫 차시 읽기"}<span>{next.number} {next.title} →</span></LabLink>}
    <p className="learn-fine-print" role="status">{storageError ? "이 브라우저에 기록을 저장할 수 없어요. 새로고침하면 이번 기록이 사라질 수 있어요." : "완료 표시는 직접 남긴 학습 기록이에요. 이 브라우저에만 저장돼요."}</p>
  </section>;
}

export function CompletionMark({ id }: { id: string }) {
  const { records, ready } = useProgress();
  return <span className={ready && records[id]?.completed ? "learn-completion is-done" : "learn-completion"}>{!ready ? "—" : records[id]?.completed ? "✓ 완료" : "미완료"}</span>;
}

export function LessonNotebook({ id }: { id: string }) {
  const { records, ready, storageError, update } = useProgress();
  const record = records[id] ?? EMPTY_RECORD;
  const [draft, setDraft] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const note = draft ?? record.note;
  const dirty = draft !== null && draft !== record.note;

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return <section className="learn-notebook" aria-labelledby="notebook-title">
    <h2 id="notebook-title">기억할 내용 남기기</h2>
    <label htmlFor="lesson-note" className="learn-muted">새로 알게 된 점이나 아직 헷갈리는 부분을 적어보세요. 메모는 비워둬도 괜찮아요.</label>
    <textarea id="lesson-note" className="learn-field" rows={5} value={note} disabled={!ready} onChange={event => { setDraft(event.target.value); setMessage("아직 저장하지 않은 메모가 있어요."); }} placeholder="예상과 달랐던 점은 무엇인가요?" />
    <div className="learn-actions">
      <button type="button" className="learn-button-secondary" disabled={!ready} onClick={() => {
        const saved = update(id, { note });
        setDraft(null);
        setMessage(saved ? "메모를 이 브라우저에 저장했어요." : "메모를 저장하지 못했어요. 화면에는 남아 있으니 다른 곳에 복사해 두세요.");
      }}>메모 저장</button>
      <button type="button" className={record.completed ? "learn-button-secondary" : "learn-button"} disabled={!ready} onClick={() => {
        const saved = update(id, { completed: !record.completed, note });
        setDraft(null);
        setMessage(saved ? (record.completed ? "메모를 저장하고 완료 표시를 해제했어요." : "한 차시를 마쳤네요. 메모와 완료 표시를 저장했어요.") : "메모와 완료 표시를 저장하지 못했어요. 새로고침하기 전에 메모를 복사해 두세요.");
      }}>{record.completed ? "메모 저장하고 완료 해제" : "메모 저장하고 완료 표시"}</button>
    </div>
    <p role="status" className="learn-fine-print">{message || (storageError ? "기록을 저장할 수 없어요. 새로고침하면 사라질 수 있으니 메모를 복사해 두세요." : "저장 버튼을 눌러야 메모가 남아요. 다른 기기와는 공유되지 않아요.")}</p>
  </section>;
}
