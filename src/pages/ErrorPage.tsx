import { WindowFrame } from "../components/WindowFrame";

export function ErrorPage({
  onGoHome,
  onGoAnalyzer,
}: {
  onGoHome: () => void;
  onGoAnalyzer: () => void;
}) {
  return (
    <div className="py-10 max-w-lg mx-auto">
      <WindowFrame path="vajrastra://kernel/error-404" urgent>
        <div className="space-y-3">
          <div
            className="mono text-2xl font-bold"
            style={{ color: "var(--risk-critical)" }}
          >
            404 // ROUTE NOT FOUND
          </div>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            The requested kernel path does not exist. Return to the main
            workspace or launch the Forensic Analyzer.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onGoAnalyzer}
              className="px-3.5 py-1.5 rounded-lg text-xs mono font-semibold"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--bg)",
              }}
            >
              Open Analyzer
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="px-3.5 py-1.5 rounded-lg border text-xs mono"
              style={{
                backgroundColor: "var(--surface-2)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            >
              Home
            </button>
          </div>
        </div>
      </WindowFrame>
    </div>
  );
}
