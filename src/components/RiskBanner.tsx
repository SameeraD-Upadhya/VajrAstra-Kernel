import { useEffect, useState } from "react";
import type { AnalysisResult, RiskLevel } from "../shared/types";

function riskColor(level: RiskLevel): string {
  switch (level) {
    case "critical":
      return "var(--risk-critical)";
    case "high":
      return "var(--risk-high)";
    case "medium":
      return "var(--risk-med)";
    case "low":
    default:
      return "var(--risk-low)";
  }
}

function aiBadgeLabel(status: AnalysisResult["aiStatus"]): string {
  if (status === "ok") return "AI VERIFIED";
  if (status === "fallback") return "AI OFFLINE — DETERMINISTIC FALLBACK";
  return "DETERMINISTIC MODE (NO AI KEY)";
}

export function RiskBanner({ result }: { result: AnalysisResult }) {
  const [displayScore, setDisplayScore] = useState(result.totalScore);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplayScore(result.totalScore);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const duration = 350;
    const target = result.totalScore;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setDisplayScore(Math.round(target * progress));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [result.totalScore]);

  const color = riskColor(result.level);

  return (
    <div className="space-y-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div
              className="mono text-4xl font-bold leading-none"
              style={{ color }}
            >
              {displayScore}
            </div>
            <div
              className="mono text-[10px] uppercase mt-1"
              style={{ color: "var(--text-muted)" }}
            >
              / 100 RISK
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="mono text-xs font-semibold uppercase px-2 py-0.5 rounded border"
                style={{
                  borderColor: color,
                  color,
                  backgroundColor: "var(--recess)",
                }}
              >
                {result.level}
              </span>
              {result.criticalOverride && (
                <span
                  className="mono text-[11px] px-2 py-0.5 rounded border"
                  style={{
                    borderColor: "var(--risk-critical)",
                    color: "var(--risk-critical)",
                  }}
                >
                  CRITICAL OVERRIDE
                </span>
              )}
              <span
                className="mono text-[11px] uppercase px-2 py-0.5 rounded border"
                style={{
                  borderColor: "var(--border)",
                  color: "var(--accent)",
                }}
              >
                COVERAGE: {result.evidenceCoverage}
              </span>
              <span
                className="mono text-[11px] uppercase px-2 py-0.5 rounded border"
                style={{
                  borderColor: "var(--border)",
                  color: "var(--text-muted)",
                }}
              >
                LANG: {result.detectedLanguage}
              </span>
              <span
                className="mono text-[11px] px-2 py-0.5 rounded border"
                style={{
                  borderColor: "var(--border)",
                  color: "var(--text-muted)",
                }}
              >
                {aiBadgeLabel(result.aiStatus)}
              </span>
            </div>
            <div
              className="mono text-[11px]"
              style={{ color: "var(--text-muted)" }}
            >
              Category: {result.scamCategory}
            </div>
            <p className="text-sm leading-snug">{result.explanation}</p>
          </div>
        </div>
      </div>
      <div
        className="mono text-[10px] pt-1 border-t"
        style={{
          borderColor: "var(--border)",
          color: "var(--text-muted)",
        }}
      >
        Heuristic risk score (not a statistical probability or legal guarantee).
      </div>
    </div>
  );
}
