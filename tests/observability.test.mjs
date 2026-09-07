import assert from "node:assert/strict";
import test from "node:test";
import { createMetricStore } from "../lib/observability/metric-store.ts";
import {
  appendSample,
  createRegressionSample,
  parseHistory,
  parseVersion,
  persistSample,
  readHistory,
} from "../lib/observability/regression.ts";
import { collect } from "../lib/observability/collect.ts";

function metric(value = 800, id = "lcp-1") {
  return {
    name: "LCP", value, rating: "good", id,
    navigationType: "navigate", delta: value, entries: [],
  };
}

test("document observers and sends stay single across Strict Mode and remounts", () => {
  let registrations = 0;
  let emit;
  const sent = [];
  const store = createMetricStore((report) => {
    registrations += 1;
    emit = report;
  }, (row) => sent.push(row));

  let firstUpdates = 0;
  const firstUnmount = store.subscribe(() => firstUpdates++);
  store.start();
  firstUnmount();
  let secondUpdates = 0;
  const secondUnmount = store.subscribe(() => secondUpdates++);
  store.start();
  emit(metric());

  assert.equal(registrations, 1);
  assert.equal(sent.length, 1);
  assert.equal(firstUpdates, 0);
  assert.equal(secondUpdates, 1);

  secondUnmount();
  emit(metric(1600));
  assert.equal(sent.length, 2, "document reporting continues after the UI leaves");
  assert.equal(secondUpdates, 1, "unmounted screens receive no updates");
  store.start();
  assert.equal(registrations, 1);
  assert.equal(store.getSnapshot()[0].value, 1600);
});

test("metric snapshots resist mutable library objects and deduplicate by metric id/value", () => {
  let emit;
  const sent = [];
  const store = createMetricStore((report) => { emit = report; }, (row) => sent.push(row));
  store.start();
  const live = metric();
  emit(live);
  const oldSnapshot = store.getSnapshot();
  live.value = 1200;
  assert.equal(oldSnapshot[0].value, 800);
  emit(live);
  emit(live);
  assert.equal(sent.length, 2);
  assert.equal(store.getSnapshot().length, 1);
  assert.equal(store.getSnapshot()[0].count, 2);
  emit(metric(1200, "lcp-bfcache"));
  assert.equal(store.getSnapshot().length, 2, "a bfcache visit has its own id");
});

test("regression tags are fixed to the measured document version and route", () => {
  const documentVersion = parseVersion("A");
  const nextVersion = parseVersion("B");
  const sample = createRegressionSample(metric(), documentVersion, "/observability/regression");
  assert.equal(nextVersion, "B");
  assert.equal(sample.version, "v1.0.0 (기준)");
  assert.equal(sample.route, "/observability/regression");
  assert.equal(sample.id, "lcp-1");
  assert.equal(parseVersion(["B", "A"]), "B");
  assert.equal(parseVersion("invalid"), "A");
});

test("regression history keeps legacy samples, rejects invalid data, and stores one sample per id", () => {
  const legacy = { version: "v1", route: "/example", metric: "LCP", value: 900 };
  assert.deepEqual(parseHistory(JSON.stringify([legacy, null, { value: "900" }])), [legacy]);
  assert.deepEqual(parseHistory("{}"), []);
  assert.deepEqual(parseHistory("corrupt"), []);
  const sample = createRegressionSample(metric(), "A", "/observability/regression");
  let history = appendSample([legacy], sample);
  history = appendSample(history, { ...sample, value: 1000 });
  assert.equal(history.length, 2);
  assert.equal(history[1].value, 1000);
  for (let index = 0; index < 25; index++) {
    history = appendSample(history, { ...sample, id: `metric-${index}` });
  }
  assert.equal(history.length, 20);
  assert.equal(history[0].id, "metric-5");
});

test("a resumed document merges its sample into the latest persisted history", () => {
  let stored = null;
  const storage = {
    getItem: () => stored,
    setItem: (_key, value) => { stored = value; },
  };
  const sampleA = createRegressionSample(metric(800, "a-1"), "A", "/observability/regression");
  const sampleB = createRegressionSample(metric(2800, "b-1"), "B", "/observability/regression");
  const restoredA = createRegressionSample(metric(900, "a-restored"), "A", "/observability/regression");
  const staleDocumentHistory = persistSample(sampleA, [], storage);
  persistSample(sampleB, [], storage);

  assert.deepEqual(readHistory(staleDocumentHistory, storage), [sampleA, sampleB]);
  const history = persistSample(restoredA, staleDocumentHistory, storage);
  assert.deepEqual(history, [sampleA, sampleB, restoredA]);
  assert.deepEqual(parseHistory(stored), history);
});

test("blocked storage preserves current document samples in memory", () => {
  const storage = {
    getItem: () => { throw new Error("Storage blocked"); },
    setItem: () => { throw new Error("Storage blocked"); },
  };
  const first = createRegressionSample(metric(800, "a-1"), "A", "/observability/regression");
  const second = createRegressionSample(metric(900, "a-restored"), "A", "/observability/regression");
  const history = persistSample(second, [first], storage);
  assert.deepEqual(history, [first, second]);
  assert.deepEqual(readHistory(history, storage), history);
});

test("collect preserves the measured URL and falls back when beacon refuses the payload", (t) => {
  const calls = [];
  for (const [key, value] of Object.entries({
    location: { pathname: "/new-spa-route" },
    navigator: { sendBeacon: () => false },
  })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else delete globalThis[key];
    });
  }
  t.mock.method(globalThis, "fetch", async (url, options) => { calls.push({ url, options }); });
  collect({ type: "web-vital", route: "/measured-route", url: "/measured-route" }, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].options.keepalive, true);
  assert.equal(JSON.parse(calls[0].options.body).url, "/measured-route");
});
