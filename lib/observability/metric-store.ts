import type { Metric } from "web-vitals";

export type MetricRow = Pick<
  Metric,
  "name" | "value" | "rating" | "id" | "navigationType"
> & { count: number };

/** Observers belong to the document; React mounts only subscribe to its snapshot. */
export function createMetricStore(
  register: (report: (metric: Metric) => void) => void,
  send: (metric: MetricRow) => void,
) {
  let started = false;
  let rows: MetricRow[] = [];
  const listeners = new Set<() => void>();

  function report(metric: Metric) {
    const existing = rows.find((row) => row.id === metric.id);
    if (existing?.value === metric.value) return;

    // web-vitals mutates its Metric object between callbacks. Keep a value copy.
    const next: MetricRow = {
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
      id: metric.id,
      navigationType: metric.navigationType,
      count: (existing?.count ?? 0) + 1,
    };
    rows = existing
      ? rows.map((row) => (row.id === next.id ? next : row))
      : [...rows, next];

    // Send exactly once, independently of React's replayable state updaters.
    send(next);
    listeners.forEach((listener) => listener());
  }

  return {
    start() {
      if (started) return;
      started = true;
      register(report);
    },
    getSnapshot: () => rows,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
