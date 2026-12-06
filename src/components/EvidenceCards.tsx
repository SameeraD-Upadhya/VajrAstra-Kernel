import type { AnalysisResult } from "../shared/types";

export function EvidenceCards({ result }: { result: AnalysisResult }) {
  const ruleSignals = result.signals
    .filter((s) => s.source === "rule")
    .sort((a, b) => b.points - a.points);

  const urlFindings = [...result.urls].sort((a, b) => b.points - a.points);

  return (
    <div className="space-y-3">
      {/* Score breakdown strip */}
      <div
        className="rounded-lg border px-3 py-2 mono text-xs flex flex-wrap items-center justify-between gap-2"
        style={{
          backgroundColor: "var(--recess)",
          borderColor: "var(--border)",
        }}
      >
        <span>
          Noisy-OR Deterministic{" "}
          <strong style={{ color: "var(--accent)" }}>
            {result.deterministicScore}
          </strong>{" "}
          + Bounded AI Adjustment{" "}
          <strong style={{ color: "var(--accent)" }}>
            +{result.aiScore}
          </strong>{" "}
          ={" "}
          <strong style={{ color: "var(--text)" }}>
            {result.totalScore}/100
          </strong>
        </span>
        <span style={{ color: "var(--text-muted)" }}>
          {ruleSignals.length} rule(s) · {urlFindings.length} URL(s)
        </span>
      </div>

      {/* Rule signals */}
      <div className="space-y-1.5">
        <h3
          className="mono text-[11px] uppercase tracking-wider"
          style={{ color: "var(--text-muted)" }}
        >
          Rule Signals
        </h3>
        {ruleSignals.length === 0 ? (
          <p
            className="text-xs rounded-lg border p-2.5"
            style={{
              backgroundColor: "var(--surface-2)",
              borderColor: "var(--border)",
              color: "var(--text-muted)",
            }}
          >
            No deterministic scam rules triggered.
          </p>
        ) : (
          <div className="space-y-1.5">
            {ruleSignals.map((sig) => (
              <div
                key={sig.id}
                className="rounded-lg border p-2.5 flex flex-col gap-1.5"
                style={{
                  backgroundColor: "var(--surface-2)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="mono text-[10px] uppercase px-1.5 py-0.5 rounded border"
                      style={{
                        backgroundColor: "var(--recess)",
                        borderColor: "var(--border)",
                        color: "var(--accent)",
                      }}
                    >
                      {sig.category}
                    </span>
                    <span
                      className="mono text-[10px]"
                      style={{ color: "var(--text-muted)" }}
                    >
                      [{sig.id}]
                    </span>
                  </div>
                  <span
                    className="mono text-xs font-semibold"
                    style={{ color: "var(--risk-high)" }}
                  >
                    +{sig.points}
                  </span>
                </div>
                <p className="text-xs">{sig.label}</p>
                <code
                  className="mono text-[11px] px-2 py-1 rounded border break-all"
                  style={{
                    backgroundColor: "var(--recess)",
                    borderColor: "var(--border)",
                    color: "var(--text-muted)",
                  }}
                >
                  "{sig.evidence}"
                </code>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* URL findings (inert text, never clickable) */}
      <div className="space-y-1.5">
        <h3
          className="mono text-[11px] uppercase tracking-wider"
          style={{ color: "var(--text-muted)" }}
        >
          URL Inspection
        </h3>
        {urlFindings.length === 0 ? (
          <p
            className="text-xs rounded-lg border p-2.5"
            style={{
              backgroundColor: "var(--surface-2)",
              borderColor: "var(--border)",
              color: "var(--text-muted)",
            }}
          >
            No URLs detected in message.
          </p>
        ) : (
          <div className="space-y-1.5">
            {urlFindings.map((u, i) => (
              <div
                key={`${u.hostname}-${i}`}
                className="rounded-lg border p-2.5 space-y-1.5"
                style={{
                  backgroundColor: "var(--surface-2)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="mono text-xs font-semibold break-all">
                    {u.hostname}
                  </span>
                  <span
                    className="mono text-xs font-semibold"
                    style={{
                      color:
                        u.points > 0 ? "var(--risk-high)" : "var(--text-muted)",
                    }}
                  >
                    +{u.points}
                  </span>
                </div>
                <div
                  className="mono text-[11px] flex flex-wrap items-center gap-2"
                  style={{ color: "var(--text-muted)" }}
                >
                  <span>Registrable domain: {u.registrableDomain ?? "none"}</span>
                  {u.officialDomain && (
                    <span
                      className="mono text-[10px] px-1.5 py-0.5 rounded border"
                      style={{
                        backgroundColor: "var(--recess)",
                        borderColor: "var(--accent)",
                        color: "var(--accent)",
                      }}
                    >
                      RECOGNIZED OFFICIAL DOMAIN
                    </span>
                  )}
                </div>
                {u.flags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {u.flags.map((flag) => (
                      <span
                        key={flag}
                        className="mono text-[10px] px-1.5 py-0.5 rounded border"
                        style={{
                          backgroundColor: "var(--recess)",
                          borderColor: "var(--border)",
                          color: "var(--risk-high)",
                        }}
                      >
                        {flag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Contradictory / Mitigating Evidence */}
      {result.contradictoryEvidence.length > 0 && (
        <div className="space-y-1.5">
          <h3
            className="mono text-[11px] uppercase tracking-wider"
            style={{ color: "var(--accent)" }}
          >
            Mitigating / Contradictory Evidence
          </h3>
          <ul className="space-y-1">
            {result.contradictoryEvidence.map((item, i) => (
              <li
                key={i}
                className="text-xs px-2.5 py-1.5 rounded border"
                style={{
                  backgroundColor: "var(--surface-2)",
                  borderColor: "var(--accent)",
                }}
              >
                • {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Uncertainty Notes */}
      {result.uncertaintyNotes.length > 0 && (
        <div className="space-y-1.5">
          <h3
            className="mono text-[11px] uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            What could not be verified
          </h3>
          <ul className="space-y-1">
            {result.uncertaintyNotes.map((note, i) => (
              <li
                key={i}
                className="text-xs px-2.5 py-1.5 rounded border"
                style={{
                  backgroundColor: "var(--recess)",
                  borderColor: "var(--border)",
                  color: "var(--text-muted)",
                }}
              >
                • {note}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* AI semantic reasons & quotes */}
      {result.aiStatus === "ok" &&
        (result.aiReasons.length > 0 || result.aiQuotes.length > 0) && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <h3
                className="mono text-[11px] uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                AI Semantic Analysis
              </h3>
              <span
                className="mono text-[11px] font-semibold"
                style={{ color: "var(--accent)" }}
              >
                AI SEMANTIC +{result.aiScore}/15
              </span>
            </div>
            {result.aiReasons.length > 0 && (
              <ul className="space-y-1">
                {result.aiReasons.map((r, i) => (
                  <li
                    key={i}
                    className="text-xs px-2.5 py-1 rounded border"
                    style={{
                      backgroundColor: "var(--surface-2)",
                      borderColor: "var(--border)",
                    }}
                  >
                    • {r}
                  </li>
                ))}
              </ul>
            )}
            {result.aiQuotes.length > 0 && (
              <div className="space-y-1">
                {result.aiQuotes.map((q, i) => (
                  <div
                    key={i}
                    className="mono text-[11px] px-2.5 py-1.5 rounded border"
                    style={{
                      backgroundColor: "var(--recess)",
                      borderColor: "var(--border)",
                      color: "var(--text-muted)",
                    }}
                  >
                    "{q}"
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
    </div>
  );
}
