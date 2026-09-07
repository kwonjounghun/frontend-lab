"use client";

import { Component, type ReactNode } from "react";

type Props = { children: ReactNode; label: string; onReset?: () => void };
type State = { error: Error | null };

/**
 * 직접 만든 Error Boundary.
 * 무엇을 잡고 무엇을 못 잡는지가 이 실험의 관찰 대상이다.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.log("[ErrorBoundary] componentDidCatch:", error.message);
  }

  render() {
    if (this.state.error) {
      return (
        <div
          className="rounded border p-3"
          style={{ borderColor: "var(--bad)", background: "rgba(248,113,113,0.06)" }}
        >
          <div className="mono text-[12px]" style={{ color: "var(--bad)" }}>
            fallback UI — {this.props.label}
          </div>
          <div className="mono mt-1 text-[12px] text-[var(--fg)]/70">
            {this.state.error.message}
          </div>
          <button
            onClick={() => {
              this.props.onReset?.();
              this.setState({ error: null });
            }}
            className="mono mt-2 text-[11px] text-[var(--muted)] underline"
          >
            초기화
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
