import type { CSSProperties } from "react";
import type { TrustChainNode } from "../shared/types";

function basisLabel(basis: TrustChainNode["basis"]): string {
  if (basis === "observed") return "OBSERVED";
  if (basis === "inferred") return "INFERRED";
  return "UNCONFIRMED";
}

export function TrustChainView({ nodes }: { nodes: TrustChainNode[] }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-2.5">
      {nodes.map((node, idx) => {
        const isEmpty = node.evidence.length === 0;
        return (
          <div
            key={node.key}
            style={
              {
                "--i": idx,
                backgroundColor: "var(--surface-2)",
                borderColor: "var(--border)",
              } as CSSProperties
            }
            className="anim-stagger rounded-lg border p-2.5 flex flex-col justify-between min-w-0 break-words"
          >
            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <span
                  className="mono text-[11px] font-semibold"
                  style={{ color: "var(--accent)" }}
                >
                  0{node.index}
                </span>
                <span
                  className="mono text-[9px] px-1.5 py-0.5 rounded border"
                  style={{
                    backgroundColor: "var(--recess)",
                    borderColor: "var(--border)",
                    color:
                      node.basis === "observed"
                        ? "var(--accent)"
                        : "var(--text-muted)",
                  }}
                >
                  {basisLabel(node.basis)}
                </span>
              </div>
              <h3 className="text-xs font-semibold mb-1">{node.title}</h3>
              <p
                className="text-xs leading-snug mb-2"
                style={{
                  color: isEmpty ? "var(--text-muted)" : "var(--text)",
                  opacity: isEmpty ? 0.7 : 1,
                }}
              >
                {node.summary}
              </p>
            </div>
            {node.evidence.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {node.evidence.slice(0, 3).map((ev, i) => (
                  <span
                    key={i}
                    className="mono text-[10px] px-1.5 py-0.5 rounded border truncate max-w-full"
                    style={{
                      backgroundColor: "var(--recess)",
                      borderColor: "var(--border)",
                      color: "var(--text-muted)",
                    }}
                    title={ev}
                  >
                    {ev}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
