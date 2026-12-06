import { Component, type ErrorInfo, type ReactNode } from "react";
import { WindowFrame } from "./WindowFrame";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || "Unexpected kernel error" };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Keep error handling local without leaking stack traces
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen flex items-center justify-center p-4"
          style={{ backgroundColor: "var(--bg)" }}
        >
          <div className="w-full max-w-lg">
            <WindowFrame path="vajrastra://kernel/panic" urgent>
              <div className="space-y-3">
                <div
                  className="mono text-xs font-bold uppercase"
                  style={{ color: "var(--risk-critical)" }}
                >
                  KERNEL PANIC — RECOVERABLE STATE
                </div>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                  {this.state.message}
                </p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="px-3.5 py-1.5 rounded-lg text-xs mono font-semibold"
                  style={{
                    backgroundColor: "var(--accent)",
                    color: "var(--bg)",
                  }}
                >
                  Reboot Kernel
                </button>
              </div>
            </WindowFrame>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
