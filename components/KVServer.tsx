/** 서버에서만 알 수 있는 값을 그대로 보여주는 표. */
export function KVServer({ items }: { items: [string, string][] }) {
  return (
    <dl className="mono grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-[12px]">
      {items.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-[var(--muted)]">{k}</dt>
          <dd className="break-all text-[var(--fg)]/85">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
