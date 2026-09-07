import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

// Load the real TSX components using the project's existing TypeScript dependency.
// These tests exercise server-rendered HTML without adding a browser/DOM dependency.
const projectRoot = new URL("../", import.meta.url);
const modules = new Map();

function loadComponent(relativePath) {
  const filename = fileURLToPath(new URL(relativePath, projectRoot));
  if (modules.has(filename)) return modules.get(filename).exports;
  const module = { exports: {} };
  modules.set(filename, module);
  const require = createRequire(filename);
  const compiled = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: filename,
  }).outputText;
  const localRequire = (specifier) =>
    specifier.startsWith("@/")
      ? loadComponent(`${specifier.slice(2)}.tsx`)
      : require(specifier);
  new Function("require", "module", "exports", compiled)(
    localRequire,
    module,
    module.exports,
  );
  return module.exports;
}

test("render counters produce identical initial HTML for server and Strict Mode counts", () => {
  const { RenderBadge, RenderCountValue } = loadComponent(
    "components/RenderCount.tsx",
  );
  const badgeHtml = (count) =>
    renderToStaticMarkup(createElement(RenderBadge, { label: "Probe", count }));
  assert.equal(badgeHtml(1), badgeHtml(2));
  assert.equal(badgeHtml(1), badgeHtml(99));
  assert.match(
    renderToStaticMarkup(createElement(RenderCountValue, { count: 42 })),
    />—<\/span>/,
  );
});

test("useMemo's enabled path runs only one expensive calculation on initial render", () => {
  const { Runner } = loadComponent(
    "app/react-render/use-memo-callback/Runner.tsx",
  );
  const originalSqrt = Math.sqrt;
  let calculations = 0;
  Math.sqrt = (value) => {
    calculations += 1;
    return originalSqrt(value);
  };
  try {
    renderToStaticMarkup(createElement(Runner));
  } finally {
    Math.sqrt = originalSqrt;
  }
  assert.equal(calculations, 4_000_000);
});

test("calculation timings do not change server-rendered HTML", () => {
  const { Runner } = loadComponent(
    "app/react-render/use-memo-callback/Runner.tsx",
  );
  const first = renderToStaticMarkup(createElement(Runner));
  const second = renderToStaticMarkup(createElement(Runner));
  assert.equal(first, second);
  assert.match(first, /계산 구간 소요<\/dt><dd[^>]*><span>—<\/span>/);
});

test("the production-only experiment never serializes a private server environment value", () => {
  const previous = process.env.LAB_SECRET;
  const sentinel = "private-server-value-must-stay-on-server";
  process.env.LAB_SECRET = sentinel;
  try {
    const { Runner } = loadComponent("app/scenario/prod-only-error/Runner.tsx");
    const html = renderToStaticMarkup(createElement(Runner));
    assert.equal(html.includes(sentinel), false);
    assert.match(
      html,
      /LAB_SECRET \(클라이언트에서 읽기\)<\/dt><dd[^>]*>—<\/dd>/,
    );
  } finally {
    if (previous === undefined) delete process.env.LAB_SECRET;
    else process.env.LAB_SECRET = previous;
  }
});
