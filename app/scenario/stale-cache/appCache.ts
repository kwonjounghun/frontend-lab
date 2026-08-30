type Entry = { value: unknown; storedAt: number };

/**
 * 앱 레벨(메모리) 캐시.
 * 여기서 히트가 나면 요청 자체가 Network 탭에 나타나지 않는다.
 * 이것이 브라우저 HTTP 캐시, CDN 캐시와 구분되는 지점이다.
 */
const store = new Map<string, Entry>();

export function readAppCache(key: string, staleTimeMs: number) {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() - entry.storedAt > staleTimeMs) return null;
  return entry.value;
}

export function writeAppCache(key: string, value: unknown) {
  store.set(key, { value, storedAt: Date.now() });
}

export function clearAppCache() {
  store.clear();
}

export function appCacheSize() {
  return store.size;
}
