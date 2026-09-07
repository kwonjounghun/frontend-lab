import { onCLS, onFCP, onINP, onLCP, onTTFB } from "web-vitals";
import { collect } from "./collect";
import { createMetricStore } from "./metric-store";
import {
  REGRESSION_ROUTE,
  createRegressionSample,
  parseVersion,
  persistSample,
  readHistory,
  writeHistory,
} from "./regression";

export const WEB_VITALS_ROUTE = "/observability/web-vitals";

function createDocumentVitals() {
  // Navigation Timing retains the original document URL after SPA transitions.
  const navigation = performance.getEntriesByType("navigation")[0];
  const url = new URL(navigation?.name ?? location.href);
  const context = Object.freeze({
    route: url.pathname,
    version: parseVersion(url.searchParams.get("version")),
  });
  let history = readHistory();

  const store = createMetricStore(
    (report) => {
      if (context.route === WEB_VITALS_ROUTE) {
        const opts = { reportAllChanges: true };
        onLCP(report, opts);
        onCLS(report, opts);
        onINP(report, opts);
        onFCP(report);
        onTTFB(report);
      } else if (context.route === REGRESSION_ROUTE) {
        onLCP(report);
      }
    },
    (metric) => {
      if (context.route === REGRESSION_ROUTE) {
        const sample = createRegressionSample(metric, context.version, context.route);
        history = persistSample(sample, history);
        collect({ type: "web-vital", ...sample, rating: metric.rating, url: context.route }, true);
      } else {
        collect({ type: "web-vital", ...metric, route: context.route, url: context.route }, true);
      }
    },
  );

  return {
    context,
    ...store,
    getHistory() {
      history = readHistory(history);
      return history;
    },
    clearHistory() {
      history = [];
      writeHistory(history);
    },
  };
}

type DocumentVitals = ReturnType<typeof createDocumentVitals>;

/** The browser document owns one collector, including across Strict Mode/HMR. */
export function getDocumentVitals(): DocumentVitals {
  const browser = window as Window & { __frontendLabDocumentVitals?: DocumentVitals };
  return (browser.__frontendLabDocumentVitals ??= createDocumentVitals());
}
