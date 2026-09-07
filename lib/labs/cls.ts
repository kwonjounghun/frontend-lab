export type LayoutShiftSample = {
  startTime: number;
  value: number;
  hadRecentInput: boolean;
};

/** CLS는 전체 합계가 아니라 최대 session window의 점수다. */
export function createClsAccumulator() {
  let first = 0;
  let last = 0;
  let session = 0;
  let value = 0;
  let shifts = 0;

  return {
    add(entry: LayoutShiftSample) {
      if (!entry.hadRecentInput) {
        if (shifts > 0 && entry.startTime - last < 1000 && entry.startTime - first < 5000) {
          session += entry.value;
        } else {
          first = entry.startTime;
          session = entry.value;
        }
        last = entry.startTime;
        shifts += 1;
        value = Math.max(value, session);
      }
      return { value, shifts };
    },
  };
}
