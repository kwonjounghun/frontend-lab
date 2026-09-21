type Log = (message: string) => void;

export const EVENT_LOOP_CODE = `log("A: 동기 시작");
const timer = setTimeout(() => log("B: 타이머"), 0);
Promise.resolve().then(() => log("C: Promise.then"));
(async () => {
  log("D: async 시작");
  await Promise.resolve();
  log("E: await 이후");
})();
queueMicrotask(() => log("F: queueMicrotask"));
log("G: 동기 끝");`;

/** The displayed snippet above, executed directly rather than through eval. */
export function runEventLoopSnippet(log: Log) {
  log("A: 동기 시작");
  const timer = setTimeout(() => log("B: 타이머"), 0);
  Promise.resolve().then(() => log("C: Promise.then"));
  (async () => {
    log("D: async 시작");
    await Promise.resolve();
    log("E: await 이후");
  })();
  queueMicrotask(() => log("F: queueMicrotask"));
  log("G: 동기 끝");
  return timer;
}

/** Both fulfillment and rejection clear the reference, without an unhandled finally promise. */
export function createSharedTask<T>(start: () => Promise<T>): () => Promise<T> {
  let pending: Promise<T> | null = null;
  return function getSharedTask() {
    if (pending) return pending;
    const task = Promise.resolve().then(start);
    pending = task;
    const clear = () => {
      if (pending === task) pending = null;
    };
    void task.then(clear, clear);
    return task;
  };
}

export function waitForExperiment(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const abortError = () => {
      const error = new Error("실험을 종료했습니다.");
      error.name = "AbortError";
      return error;
    };
    if (signal.aborted) {
      reject(abortError());
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal.addEventListener("abort", onAbort, { once: true });
  });
}
