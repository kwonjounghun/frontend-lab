import type { MetricRow } from "./metric-store";

export const REGRESSION_ROUTE = "/observability/regression";
export const HISTORY_KEY = "frontend-lab:regression:history";
export const VERSIONS = {
  A: { label: "v1.0.0 (기준)", imageMs: 200 },
  B: { label: "v1.1.0 (악화)", imageMs: 2500 },
} as const;

export type VersionKey = keyof typeof VERSIONS;
export type Sample = {
  id?: string;
  version: string;
  route: string;
  metric: string;
  value: number;
};

export function parseVersion(value: unknown): VersionKey {
  const first = Array.isArray(value) ? value[0] : value;
  return first === "B" ? "B" : "A";
}

export function createRegressionSample(
  metric: MetricRow,
  version: VersionKey,
  route: string,
): Sample {
  return {
    id: metric.id,
    version: VERSIONS[version].label,
    route,
    metric: metric.name,
    value: Math.round(metric.value),
  };
}

export function parseHistory(value: string | null): Sample[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((sample): sample is Sample => {
      if (!sample || typeof sample !== "object") return false;
      return (
        typeof sample.version === "string" &&
        typeof sample.route === "string" &&
        typeof sample.metric === "string" &&
        typeof sample.value === "number" &&
        Number.isFinite(sample.value) &&
        (sample.id === undefined || typeof sample.id === "string")
      );
    }).slice(-20);
  } catch {
    return [];
  }
}

export function appendSample(history: Sample[], sample: Sample): Sample[] {
  const existing = sample.id
    ? history.findIndex((item) => item.id === sample.id)
    : -1;
  return (existing === -1
    ? [...history, sample]
    : history.map((item, index) => (index === existing ? sample : item))
  ).slice(-20);
}

type HistoryStorage = Pick<Storage, "getItem" | "setItem">;

export function readHistory(
  fallback: Sample[] = [],
  storage?: Pick<HistoryStorage, "getItem">,
): Sample[] {
  try {
    return parseHistory((storage ?? window.localStorage).getItem(HISTORY_KEY));
  } catch {
    return fallback;
  }
}

export function writeHistory(history: Sample[], storage?: HistoryStorage) {
  try {
    (storage ?? window.localStorage).setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    // Storage restrictions must not interrupt measurement or rendering.
  }
}

export function persistSample(
  sample: Sample,
  fallback: Sample[] = [],
  storage?: HistoryStorage,
): Sample[] {
  // Another document may have reported while this one was in BFCache or idle.
  const history = appendSample(readHistory(fallback, storage), sample);
  writeHistory(history, storage);
  return history;
}
