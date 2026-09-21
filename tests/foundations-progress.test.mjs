import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_RECORD, parseRecord } from "../lib/foundations/progress.ts";

test("corrupted or missing stored progress does not prevent other lessons from loading", () => {
  const saved = [
    '{"completed":true,"note":"await 뒤의 실행 시점을 확인함"}',
    '{"completed":true,"note":',
    null,
    "",
    "undefined",
    '{"completed":false,"note":"다음에 재시도 구현"}',
  ];
  const records = saved.map(parseRecord);
  assert.deepEqual(records[0], { completed: true, note: "await 뒤의 실행 시점을 확인함" });
  assert.deepEqual(records.slice(1, 5), Array.from({ length: 4 }, () => ({ completed: false, note: "" })));
  assert.deepEqual(records[5], { completed: false, note: "다음에 재시도 구현" });
});

test("legacy free-text experiment notes and unrelated JSON cannot claim learning progress", () => {
  for (const raw of [
    "Waiting 1.98s / Content Download 3ms / Size 412B",
    '"예전 실험 기록"',
    "true",
    "1",
    "null",
    '[{"completed":true,"note":"다른 기록"}]',
    '{"done":true,"memo":"구형 기록"}',
    '{"version":"v1","route":"/observability/regression","metric":"LCP","value":800}',
  ]) {
    assert.deepEqual(parseRecord(raw), { completed: false, note: "" }, raw);
  }
});

test("a malformed field is discarded while independently valid learning data survives", () => {
  const note = "  직접 설명하기\n→ 오래된 finally도 검사 📝  ";
  for (const completed of ["true", "false", 1, {}, [], null]) {
    assert.deepEqual(parseRecord(JSON.stringify({ completed, note })), { completed: false, note });
  }
  for (const invalidNote of [42, true, {}, ["메모"], null]) {
    assert.deepEqual(parseRecord(JSON.stringify({ completed: true, note: invalidNote })), { completed: true, note: "" });
  }
  assert.deepEqual(parseRecord(JSON.stringify({ completed: true, note })), { completed: true, note });
});

test("repairing one empty record cannot modify another lesson or the shared default", () => {
  const damaged = parseRecord("invalid JSON");
  const missing = parseRecord(null);
  damaged.completed = true;
  damaged.note = "이 차시만 복구함";
  assert.deepEqual(missing, { completed: false, note: "" });
  assert.deepEqual(EMPTY_RECORD, { completed: false, note: "" });
  assert.deepEqual(parseRecord("invalid JSON"), { completed: false, note: "" });
});

test("unknown payload fields are isolated from the returned progress record", () => {
  const record = parseRecord('{"__proto__":{"completed":true,"note":"외부 값"},"constructor":{"completed":true},"extra":{"secret":"ignore"}}');
  assert.deepEqual(record, { completed: false, note: "" });
  assert.equal(Object.getPrototypeOf(record), Object.prototype);
  assert.deepEqual(parseRecord('{"note":"정상 메모","extra":{"completed":true}}'), { completed: false, note: "정상 메모" });
});
