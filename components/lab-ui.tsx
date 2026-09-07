"use client";

import { useCallback, useState } from "react";

export function Button({
  children,
  onClick,
  disabled,
  tone = "default",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "default" | "danger";
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="mono rounded border px-3 py-1.5 text-[13px] transition disabled:cursor-not-allowed disabled:opacity-40"
      style={{
        borderColor: tone === "danger" ? "var(--bad)" : "var(--line)",
        color: tone === "danger" ? "var(--bad)" : "var(--fg)",
        background: "var(--panel)",
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="mono flex items-center gap-2 text-[12px] text-[var(--muted)]">
      {label}
      {children}
    </label>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="mono flex cursor-pointer items-center gap-2 text-[13px]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

export type LogLine = { t: string; msg: string };

/** 실험 로그. 값 자체만 남기고 해석은 넣지 않는다. */
export function useLog() {
  const [lines, setLines] = useState<LogLine[]>([]);
  const log = useCallback((msg: string) => {
    const t = new Date().toLocaleTimeString("ko-KR", { hour12: false });
    const ms = String(Date.now() % 1000).padStart(3, "0");
    setLines((prev) => [...prev, { t: `${t}.${ms}`, msg }].slice(-200));
  }, []);
  const clear = useCallback(() => setLines([]), []);
  return { lines, log, clear };
}

export function LogPanel({
  lines,
  onClear,
}: {
  lines: LogLine[];
  onClear?: () => void;
}) {
  return (
    <div className="mt-4">
      <div className="mb-1 flex items-center justify-between">
        <span className="mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
          log
        </span>
        {onClear && (
          <button
            onClick={onClear}
            className="mono text-[11px] text-[var(--muted)] hover:text-[var(--fg)]"
          >
            clear
          </button>
        )}
      </div>
      <pre className="mono max-h-64 overflow-auto rounded border border-[var(--line)] bg-[#0e1114] p-3 text-[12px] leading-relaxed text-[var(--fg)]/85">
        {lines.length === 0
          ? "—"
          : lines.map((l) => `${l.t}  ${l.msg}`).join("\n")}
      </pre>
    </div>
  );
}

export function KV({ items }: { items: [string, React.ReactNode][] }) {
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
