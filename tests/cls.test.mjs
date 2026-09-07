import assert from 'node:assert/strict';
import test from 'node:test';
import { createClsAccumulator } from '../lib/labs/cls.ts';

const shift = (startTime, value, hadRecentInput = false) => ({ startTime, value, hadRecentInput });

test('separate image loads do not accumulate across session windows', () => {
  const cls = createClsAccumulator();
  cls.add(shift(1500, 0.2));
  assert.deepEqual(cls.add(shift(3100, 0.15)), { value: 0.2, shifts: 2 });
  assert.deepEqual(cls.add(shift(3500, 0.15)), { value: 0.3, shifts: 3 });
});

test('a one-second gap starts a new window', () => {
  const cls = createClsAccumulator();
  cls.add(shift(1000, 0.2));
  assert.equal(cls.add(shift(2000, 0.3)).value, 0.3);
});

test('continuous shifts start a new window at five seconds', () => {
  const cls = createClsAccumulator();
  for (let at = 0; at < 5000; at += 500) cls.add(shift(at, 1));
  assert.equal(cls.add(shift(5000, 1)).value, 10);
});

test('recent input is excluded without extending the window', () => {
  const cls = createClsAccumulator();
  cls.add(shift(1000, 0.2));
  assert.deepEqual(cls.add(shift(1800, 1, true)), { value: 0.2, shifts: 1 });
  assert.deepEqual(cls.add(shift(2100, 0.3)), { value: 0.3, shifts: 2 });
});
