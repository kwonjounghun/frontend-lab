import assert from "node:assert/strict";
import test from "node:test";
import { advanceVersion, getResource } from "../app/api/cache/etag/resource.ts";

const resourceUrl = "http://localhost/api/cache/etag";
const mutationUrl = `${resourceUrl}/version`;

test("same URL revalidates 200 → 304 → updated 200 → 304", async () => {
  const first = getResource(new Request(resourceUrl));
  assert.equal(first.status, 200);
  const oldTag = first.headers.get("etag");

  const unchanged = getResource(new Request(resourceUrl, {
    headers: { "if-none-match": oldTag },
  }));
  assert.equal(unchanged.status, 304);
  assert.equal(await unchanged.text(), "");

  // Updating another URL preserves the original URL's cached representation.
  const mutation = advanceVersion(new Request(mutationUrl, { method: "POST" }));
  const cookie = mutation.headers.get("set-cookie").split(";")[0];
  assert.equal(mutation.headers.get("cache-control"), "no-store");
  assert.deepEqual(await mutation.json(), { version: 2 });

  const changed = getResource(new Request(resourceUrl, {
    headers: { cookie, "if-none-match": oldTag },
  }));
  assert.equal(changed.status, 200);
  assert.notEqual(changed.headers.get("etag"), oldTag);
  assert.equal((await changed.json()).version, 2);
  assert.equal(changed.headers.get("cache-control"), "private, no-cache");
  assert.equal(changed.headers.get("vary"), null);

  const revalidated = getResource(new Request(resourceUrl, {
    headers: { cookie, "if-none-match": changed.headers.get("etag") },
  }));
  assert.equal(revalidated.status, 304);
  assert.equal(await revalidated.text(), "");

  // Another browser has its own version and never relies on shared server state.
  assert.equal((await getResource(new Request(resourceUrl)).json()).version, 1);
});

test("If-None-Match accepts weak comparison, lists, and wildcard", () => {
  for (const validator of ['"etag-v1"', 'W/"other", W/"etag-v1"', "*"]) {
    const response = getResource(new Request(resourceUrl, {
      headers: { "if-none-match": validator },
    }));
    assert.equal(response.status, 304, validator);
  }
});
