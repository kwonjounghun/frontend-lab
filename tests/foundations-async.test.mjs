import assert from "node:assert/strict";
import test from "node:test";
import { createSharedTask, runEventLoopSnippet, waitForExperiment } from "../lib/foundations/async-experiments.ts";

test("the actual event-loop snippet drains its queued microtasks before the timer", async () => {
  const logs = [];
  await new Promise((resolve) => {
    runEventLoopSnippet((message) => {
      logs.push(message[0]);
      if (message.startsWith("B:")) resolve();
    });
  });
  assert.deepEqual(logs, ["A", "D", "G", "C", "E", "F", "B"]);
});

test("concurrent consumers share one pending promise, then can start fresh work", async () => {
  let starts = 0;
  let resolveWork;
  const getShared = createSharedTask(() => {
    starts++;
    return new Promise((resolve) => { resolveWork = resolve; });
  });
  const first = getShared();
  const second = getShared();
  assert.equal(first, second);
  await Promise.resolve();
  assert.equal(starts, 1);
  resolveWork("shared");
  assert.deepEqual(await Promise.all([first, second]), ["shared", "shared"]);
  const retry = getShared();
  assert.notEqual(retry, first);
  await Promise.resolve();
  assert.equal(starts, 2);
  resolveWork("fresh");
  assert.equal(await retry, "fresh");
});

test("a rejected shared promise is cleared so both consumers can retry", async () => {
  let starts = 0;
  const getShared = createSharedTask(async () => {
    if (++starts === 1) throw new Error("simulated failure");
    return "recovered";
  });
  const first = getShared();
  const second = getShared();
  assert.equal(first, second);
  const results = await Promise.allSettled([first, second]);
  assert.deepEqual(results.map((result) => result.status), ["rejected", "rejected"]);
  const retry = getShared();
  assert.notEqual(retry, first);
  assert.equal(await retry, "recovered");
  assert.equal(starts, 2);
});

test("disposing a scheduled experiment rejects its wait immediately", async () => {
  const controller = new AbortController();
  const wait = waitForExperiment(60_000, controller.signal);
  controller.abort();
  await assert.rejects(wait, { name: "AbortError" });
  await assert.rejects(waitForExperiment(60_000, controller.signal), { name: "AbortError" });
});
