"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  createSharedTask,
  EVENT_LOOP_CODE,
  runEventLoopSnippet,
  waitForExperiment,
} from "@/lib/foundations/async-experiments";

type Run = {
  signal: AbortSignal;
  alive: () => boolean;
  finish: () => void;
};

function useExperimentRun() {
  const [running, setRunning] = useState(false);
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => {
    active.current?.abort();
    active.current = null;
  }, []);

  function begin(): Run | null {
    if (active.current) return null;
    const controller = new AbortController();
    active.current = controller;
    setRunning(true);
    const alive = () => active.current === controller && !controller.signal.aborted;
    return {
      signal: controller.signal,
      alive,
      finish() {
        if (!alive()) return;
        active.current = null;
        controller.abort();
        setRunning(false);
      },
    };
  }
  return { running, begin };
}

function ExperimentLog({ lines, label = "실행 기록" }: { lines: string[]; label?: string }) {
  return (
    <div className="mt-5">
      <p className="learn-label mb-2">{label}</p>
      <pre className="learn-log max-h-80 overflow-auto whitespace-pre-wrap" aria-label={label}>
        {lines.length ? lines.join("\n") : "실행하면 처리 순서가 여기에 남아요."}
      </pre>
    </div>
  );
}

const orderChoices = [
  "A → D → G → B → C → E → F",
  "A → D → G → C → E → F → B",
  "A → D → C → E → F → G → B",
];

function EventLoopPlayground() {
  const id = useId();
  const [prediction, setPrediction] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [logs, setLogs] = useState<string[]>([]);
  const [result, setResult] = useState<string | null>(null);
  const { running, begin } = useExperimentRun();

  function execute() {
    const run = begin();
    if (!run) return;
    setSubmitted(prediction);
    setResult(null);
    setLogs([]);
    const observed: string[] = [];
    const timer = runEventLoopSnippet((message) => {
      if (!run.alive()) return;
      observed.push(message);
      setLogs([...observed]);
      if (message.startsWith("B:")) {
        setResult(observed.map((line) => line[0]).join(" → "));
        run.finish();
      }
    });
    run.signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
  }

  return (
    <section className="learn-panel" aria-labelledby={`${id}-title`}>
      <p className="learn-label">브라우저 실습 · 이벤트 루프</p>
      <h3 id={`${id}-title`} className="mt-2 text-xl font-semibold">출력 순서 예측하기</h3>
      <p className="learn-muted mt-3">아래 코드는 브라우저에서 실행돼요. log는 이 화면에 기록하는 함수예요.</p>
      <pre className="learn-code my-5 overflow-x-auto"><code>{EVENT_LOOP_CODE}</code></pre>
      <fieldset disabled={running} className="space-y-2">
        <legend className="mb-3 font-medium">어떤 순서로 출력될까요?</legend>
        {orderChoices.map((order) => (
          <label key={order} className="learn-choice flex cursor-pointer items-center gap-3">
            <input type="radio" name={`${id}-prediction`} value={order} checked={prediction === order} onChange={() => setPrediction(order)} />
            <span className="font-mono text-sm">{order}</span>
          </label>
        ))}
      </fieldset>
      <div className="learn-actions mt-5">
        <button type="button" className="learn-button" disabled={!prediction || running} onClick={execute}>
          {running ? "코드 실행 중…" : result ? "코드 다시 실행하기" : "코드 실행하기"}
        </button>
      </div>
      <ExperimentLog lines={logs} />
      <div aria-live="polite">
        {result && (
          <div className="learn-notice mt-4 space-y-3">
            <p className="font-semibold">{submitted === result ? "예상과 같은 순서로 실행됐어요." : "예상과 다른 부분은 아래 설명과 비교해 봐요."}</p>
            <p className="font-mono text-sm">실제 순서: {result}</p>
            <p>A·D·G는 동기 구간에서 실행돼요. async 함수 안의 D도 첫 await보다 앞에 있어요. 이후 등록된 순서대로 마이크로태스크 C·E·F를 처리해요. B는 타이머 태스크에서 실행돼요.</p>
            <p className="learn-muted">이 기록으로 콜백 순서를 확인할 수 있어요. 로그 사이에 화면이 그려졌는지, 페인트가 언제 일어났는지는 따로 관찰해야 해요.</p>
          </div>
        )}
      </div>
    </section>
  );
}

type RequestView = { result: string | null; error: string | null; loading: boolean };
const emptyRequest: RequestView = { result: null, error: null, loading: false };
type RaceScenario = "stale-success" | "stale-error" | "loading";

function RequestCard({ title, view, guarded }: { title: string; view: RequestView; guarded: boolean }) {
  return (
    <div className="rounded-xl border border-[var(--line)] p-4">
      <p className="learn-label">{guarded ? "요청 번호 검사" : "요청 번호 검사 없음"}</p>
      <p className="mt-1 font-semibold">{title}</p>
      <dl className="mt-4 grid grid-cols-[4.5rem_1fr] gap-x-3 gap-y-2 text-sm">
        <dt className="learn-muted">결과</dt><dd>{view.result ?? "없음"}</dd>
        <dt className="learn-muted">오류</dt><dd className={view.error ? "text-[var(--warn)]" : ""}>{view.error ?? "없음"}</dd>
        <dt className="learn-muted">로딩</dt><dd>{view.loading ? "진행 중" : "대기"}</dd>
      </dl>
    </div>
  );
}

const RACE_CODE = `let latestId = 0;
async function search(query) {
  const id = ++latestId;
  setState({ result: null, error: null, loading: true });
  try {
    const result = await request(query);
    if (id === latestId) setResult(result);
  } catch (error) {
    if (id === latestId) setError(error);
  } finally {
    if (id === latestId) setLoading(false);
  }
}`;

function RacePlayground() {
  const id = useId();
  const [scenario, setScenario] = useState<RaceScenario>("stale-success");
  const [naive, setNaive] = useState<RequestView>(emptyRequest);
  const [guarded, setGuarded] = useState<RequestView>(emptyRequest);
  const [logs, setLogs] = useState<string[]>([]);
  const [completed, setCompleted] = useState(false);
  const { running, begin } = useExperimentRun();

  async function execute() {
    const run = begin();
    if (!run) return;
    setNaive(emptyRequest);
    setGuarded(emptyRequest);
    setLogs([]);
    setCompleted(false);
    const started = performance.now();
    let latestId = 0;
    const log = (message: string) => {
      if (run.alive()) setLogs((previous) => [...previous, `${Math.round(performance.now() - started).toString().padStart(4)} ms  ${message}`]);
    };
    const request = async (name: "A" | "B", delay: number, fail: boolean) => {
      if (!run.alive()) return;
      const requestId = ++latestId;
      setNaive({ result: null, error: null, loading: true });
      setGuarded({ result: null, error: null, loading: true });
      log(`${name} 시작 · id=${requestId}, 모의 지연 ${delay}ms`);
      try {
        await waitForExperiment(delay, run.signal);
        if (!run.alive()) return;
        if (fail) throw new Error(`${name} 요청 실패`);
        const result = `${name}의 검색 결과`;
        setNaive((previous) => ({ ...previous, result, error: null }));
        if (requestId === latestId) {
          setGuarded((previous) => ({ ...previous, result, error: null }));
          log(`${name} 성공 · 두 화면에 결과 반영`);
        } else {
          log(`${name} 성공 · 검사 없는 화면만 결과 변경 / 최신 요청 화면은 유지`);
        }
      } catch (error) {
        if (!run.alive()) return;
        const message = error instanceof Error ? error.message : String(error);
        setNaive((previous) => ({ ...previous, result: null, error: message }));
        if (requestId === latestId) {
          setGuarded((previous) => ({ ...previous, result: null, error: message }));
          log(`${name} 오류 · 두 화면에 오류 반영`);
        } else {
          log(`${name} 오류 · 검사 없는 화면만 오류 반영 / 최신 요청 화면은 유지`);
        }
      } finally {
        if (run.alive()) {
          setNaive((previous) => ({ ...previous, loading: false }));
          if (requestId === latestId) {
            setGuarded((previous) => ({ ...previous, loading: false }));
            log(`${name} finally · 현재 요청의 로딩 종료`);
          } else {
            log(`${name} finally · 검사 없는 화면만 로딩 종료 / 최신 요청 화면은 상태 유지`);
          }
        }
      }
    };
    const first = request("A", scenario === "loading" ? 500 : 1400, scenario === "stale-error");
    const second = (async () => {
      try {
        await waitForExperiment(150, run.signal);
        await request("B", scenario === "loading" ? 1250 : 450, false);
      } catch {
        // Disposing the experiment aborts its scheduled start, without changing UI state.
      }
    })();
    await Promise.all([first, second]);
    if (!run.alive()) return;
    setCompleted(true);
    run.finish();
  }

  return (
    <section className="learn-panel" aria-labelledby={`${id}-title`}>
      <p className="learn-label">브라우저 실습 · 모의 검색 요청</p>
      <h3 id={`${id}-title`} className="mt-2 text-xl font-semibold">어떤 응답이 화면을 바꿀까요?</h3>
      <p className="learn-muted mt-3">A 뒤에 시작할 B를 150ms 타이머로 예약해요. 응답도 타이머로 모의해요. 실제 대기 시간과 완료 순서는 실행 환경에 따라 달라질 수 있어요.</p>
      <label className="learn-field mt-5 block" htmlFor={`${id}-scenario`}>
        <span className="mb-2 block font-medium">설정할 상황</span>
        <select id={`${id}-scenario`} className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel)] p-3" value={scenario} disabled={running} onChange={(event) => { setScenario(event.target.value as RaceScenario); setCompleted(false); setNaive(emptyRequest); setGuarded(emptyRequest); setLogs([]); }}>
          <option value="stale-success">A는 느리게 성공하고 B는 빠르게 성공</option>
          <option value="stale-error">A는 느리게 실패하고 B는 빠르게 성공</option>
          <option value="loading">A가 먼저 끝나지만 최신 B는 아직 진행 중</option>
        </select>
      </label>
      <div className="learn-actions my-5">
        <button type="button" className="learn-button" disabled={running} onClick={() => void execute()}>{running ? "모의 요청 처리 중…" : "A·B 모의 요청 시작"}</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2" aria-busy={running}>
        <RequestCard title="도착한 응답 모두 반영" view={naive} guarded={false} />
        <RequestCard title="최신 요청만 반영" view={guarded} guarded />
      </div>
      <ExperimentLog lines={logs} />
      <div aria-live="polite">
        {completed && <p className="learn-notice mt-4">{scenario === "stale-success" ? "A가 B보다 늦게 끝나면 검사 없는 화면은 A의 결과로 바뀌어요. 최신 요청을 검사한 화면에는 B가 남아요. 로그의 완료 순서와 두 화면의 결과를 비교해 봐요." : scenario === "stale-error" ? "A가 B보다 늦게 실패하면 검사 없는 화면의 결과가 오류로 바뀔 수 있어요. catch에서도 최신 요청인지 확인해요." : "A가 끝났을 때 B가 진행 중이면 검사 없는 화면의 로딩이 너무 일찍 꺼져요. B의 로딩을 유지하려면 finally에서도 최신 요청인지 확인해요."}</p>}
      </div>
      <details className="mt-5">
        <summary className="cursor-pointer font-medium">결과·오류·로딩을 검사하는 코드 보기</summary>
        <pre className="learn-code mt-3 overflow-x-auto"><code>{RACE_CODE}</code></pre>
        <p className="learn-muted mt-3">이 코드는 화면에 반영할 결과를 골라요. 실제 요청에 적용해도 서버 취소나 롤백을 대신하지는 않아요. 컴포넌트가 사라질 때 진행 중인 작업을 정리하는 코드도 필요해요.</p>
      </details>
    </section>
  );
}

type ConsumerState = "대기" | "자료 기다리는 중" | "메모 열기 완료" | "미리보기 열기 완료" | "자료 로딩 실패";
type SharedWork = { run: Run; fail: boolean; attempt: number; log: (message: string) => void };

const DEDUP_CODE = `let pending = null;
function getSharedData() {
  if (pending) return pending;
  const task = Promise.resolve().then(fetchData);
  pending = task;
  const clear = () => {
    if (pending === task) pending = null;
  };
  task.then(clear, clear); // 성공과 실패 모두 참조 정리
  return task;
}

// 자료 로딩만 공유하고, 사용자 동작은 각 호출자가 처리
getSharedData().then(openNotes, showNotesError);
getSharedData().then(openPreview, showPreviewError);`;

function DeduplicationPlayground() {
  const id = useId();
  const { running, begin } = useExperimentRun();
  const [failFirst, setFailFirst] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [starts, setStarts] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [outcome, setOutcome] = useState<"success" | "failure" | null>(null);
  const [identical, setIdentical] = useState<boolean | null>(null);
  const [consumers, setConsumers] = useState<[ConsumerState, ConsumerState]>(["대기", "대기"]);
  const attemptRef = useRef(0);
  const workRef = useRef<SharedWork | null>(null);
  const [getSharedData] = useState(() => createSharedTask(async () => {
    const work = workRef.current;
    if (!work || !work.run.alive()) throw new Error("진행 중인 실험이 없어요.");
    setStarts((count) => count + 1);
    work.log(`공통 자료 로딩 시작 · 시도 ${work.attempt}`);
    await waitForExperiment(800, work.run.signal);
    if (work.fail) throw new Error("설정에 따라 첫 공통 로딩을 실패로 끝냈어요.");
    work.log("공통 자료 로딩 완료");
    return { title: `학습 자료 #${work.attempt}` };
  }));

  function reset(nextFailFirst = failFirst) {
    if (running) return;
    setFailFirst(nextFailFirst);
    attemptRef.current = 0;
    setAttempt(0);
    setStarts(0);
    setLogs([]);
    setOutcome(null);
    setIdentical(null);
    setConsumers(["대기", "대기"]);
  }

  async function execute() {
    const run = begin();
    if (!run) return;
    const currentAttempt = ++attemptRef.current;
    setAttempt(currentAttempt);
    setOutcome(null);
    setConsumers(["자료 기다리는 중", "자료 기다리는 중"]);
    const log = (message: string) => {
      if (run.alive()) setLogs((previous) => [...previous, message]);
    };
    workRef.current = { run, attempt: currentAttempt, fail: failFirst && currentAttempt === 1, log };
    log(`── 시도 ${currentAttempt}: 메모와 미리보기에서 동시에 요청 ──`);
    const notes = getSharedData();
    const preview = getSharedData();
    setIdentical(notes === preview);
    log(`두 호출이 받은 Promise의 참조가 같음: ${notes === preview}`);
    let failed = false;
    const consume = async (promise: typeof notes, index: 0 | 1) => {
      try {
        const data = await promise;
        if (!run.alive()) return;
        const action = index === 0 ? "메모 열기 완료" : "미리보기 열기 완료";
        setConsumers((previous) => {
          const next: [ConsumerState, ConsumerState] = [...previous];
          next[index] = action;
          return next;
        });
        log(`${index === 0 ? "메모" : "미리보기"}: ${data.title} · ${action}`);
      } catch {
        if (!run.alive()) return;
        failed = true;
        setConsumers((previous) => {
          const next: [ConsumerState, ConsumerState] = [...previous];
          next[index] = "자료 로딩 실패";
          return next;
        });
        log(`화면 ${index + 1}: 오류 처리 · 후속 동작 실행 안 함`);
      }
    };
    await Promise.all([consume(notes, 0), consume(preview, 1)]);
    if (!run.alive()) return;
    log("공유 Promise 참조 정리 완료 · 다음 호출에서 새 로딩 시작 가능");
    setOutcome(failed ? "failure" : "success");
    run.finish();
  }

  return (
    <section className="learn-panel" aria-labelledby={`${id}-title`}>
      <p className="learn-label">브라우저 실습 · 모의 자료 로딩</p>
      <h3 id={`${id}-title`} className="mt-2 text-xl font-semibold">두 화면에서 같은 자료 요청하기</h3>
      <p className="learn-muted mt-3">자료 로딩을 800ms 타이머로 모의해요. 메모·미리보기의 후속 동작은 아래 상태와 로그로 표시해요. 실제 대기 시간은 더 길어질 수 있어요.</p>
      <label className="learn-choice mt-5 flex cursor-pointer items-center gap-3">
        <input type="checkbox" checked={failFirst} disabled={running} onChange={(event) => reset(event.target.checked)} />
        <span>첫 공통 로딩을 실패로 끝내기 <span className="learn-muted">(선택을 바꾸면 실습 기록이 초기화돼요)</span></span>
      </label>
      <div className="learn-actions my-5 flex flex-wrap gap-2">
        <button type="button" className="learn-button" disabled={running} onClick={() => void execute()}>{running ? "공통 자료 불러오는 중…" : outcome === "failure" ? "같은 자료 로딩 재시도" : "메모·미리보기 요청 시작"}</button>
        <button type="button" className="learn-button-secondary" disabled={running || attempt === 0} onClick={() => reset()}>실습 기록 초기화</button>
      </div>
      <dl className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--line)] p-4"><dt className="learn-muted text-sm">두 화면의 요청 합계</dt><dd className="mt-2 text-2xl font-semibold">{attempt * 2}</dd></div>
        <div className="rounded-xl border border-[var(--line)] p-4"><dt className="learn-muted text-sm">공통 작업 시작 수 · 누적</dt><dd className="mt-2 text-2xl font-semibold">{starts}</dd></div>
        <div className="rounded-xl border border-[var(--line)] p-4"><dt className="learn-muted text-sm">두 호출이 받은 Promise</dt><dd className="mt-2 text-lg font-semibold">{identical === null ? "실행 전" : identical ? "같은 참조 (===)" : "다른 참조"}</dd></div>
      </dl>
      <div className="mt-3 grid gap-3 sm:grid-cols-2" aria-busy={running}>
        {consumers.map((state, index) => <div key={index} className="rounded-xl border border-[var(--line)] p-4"><p className="learn-label">화면 {index + 1} · {index === 0 ? "메모" : "미리보기"}</p><p className="mt-2 font-medium">{state}</p></div>)}
      </div>
      <ExperimentLog lines={logs} />
      <div aria-live="polite">
        {outcome && <p className="learn-notice mt-4">{outcome === "failure" ? "두 화면이 같은 실패를 받았어요. 실패한 Promise는 정리했어요. ‘같은 자료 로딩 재시도’를 누르면 새 로딩을 시작해요." : "이번 공통 로딩은 한 번 실행됐어요. 메모·미리보기의 완료 처리는 각각 기록됐어요. 완료한 Promise를 보관하지 않으므로 다시 실행하면 새 로딩을 시작해요."}</p>}
      </div>
      <details className="mt-5">
        <summary className="cursor-pointer font-medium">진행 중인 Promise를 공유하는 코드 보기</summary>
        <pre className="learn-code mt-3 overflow-x-auto"><code>{DEDUP_CODE}</code></pre>
        <p className="learn-muted mt-3">이 예제는 자료 한 종류를 다뤄요. 다른 자료나 조건을 요청할 때는 키별로 Promise를 관리해요. 한 화면이 닫히면 그 화면의 결과만 무시할지, 공통 작업도 취소할지 따로 정해요.</p>
      </details>
    </section>
  );
}

export function AsyncPlayground({ kind }: { kind: "event-loop" | "race" | "deduplication" }) {
  if (kind === "event-loop") return <EventLoopPlayground />;
  if (kind === "race") return <RacePlayground />;
  return <DeduplicationPlayground />;
}
