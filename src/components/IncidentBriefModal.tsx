import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, X } from "lucide-react";
import { getPlaybook } from "../lib/analyzer/actions";
import { redactPII } from "../lib/analyzer/extract";
import type { ActionState, AnalysisResult } from "../shared/types";

function defangUrl(raw: string): string {
  return raw
    .replace(/^https?:\/\//i, (m) => m.toLowerCase().replace("http", "hxxp"))
    .replace(/\./g, "[.]");
}

function buildBriefText(result: AnalysisResult, actionState: ActionState): string {
  const now = new Date();
  const playbook = getPlaybook(actionState, result);
  const byKey = new Map(result.trustChain.map((n) => [n.key, n]));

  const urlsSection =
    result.urls.length > 0
      ? result.urls
          .map(
            (u) =>
              `- ${defangUrl(u.raw)} (flags: ${u.flags.join(", ") || "none"})`
          )
          .join("\n")
      : "- None";

  const stepsSection = playbook.steps
    .map((s, i) => `${i + 1}. ${s.title} — ${s.detail}`)
    .join("\n");

  const ruleIds =
    result.signals.filter((s) => s.source === "rule").map((s) => s.id).join(", ") ||
    "none";

  const nodeLine = (key: "claimedIdentity" | "psychologicalPressure" | "requestedAction" | "attackObjective") => {
    const n = byKey.get(key);
    if (!n) return "[UNCONFIRMED] No clear signal";
    return `[${n.basis.toUpperCase()}] ${n.summary}`;
  };

  const rawBrief = `VAJRASTRA KERNEL — INCIDENT BRIEF
Timestamp (ISO): ${now.toISOString()}
Verdict: ${result.level.toUpperCase()} (${result.totalScore}/100)${
    result.criticalOverride ? " [CRITICAL OVERRIDE]" : ""
  }
Scam Category: ${result.scamCategory}
Detected Language: ${result.detectedLanguage}
Evidence Coverage: ${result.evidenceCoverage.toUpperCase()}
Triggered Rule IDs: ${ruleIds}
Action Taken by User: ${actionState}
Mitigating Evidence: ${result.contradictoryEvidence.join("; ") || "None"}
Uncertainty Notes: ${result.uncertaintyNotes.join("; ") || "None"}

1. CLAIMED IDENTITY
${nodeLine("claimedIdentity")}

2. PSYCHOLOGICAL PRESSURE
${nodeLine("psychologicalPressure")}

3. REQUESTED ACTION
${nodeLine("requestedAction")}

4. ATTACK OBJECTIVE
${nodeLine("attackObjective")}

URLS (DEFANGED)
${urlsSection}

RECOMMENDED NEXT STEPS
${stepsSection}

NOTE: Early reporting to 1930 / cybercrime.gov.in improves account-freeze chances but does not guarantee fund recovery.

REDACTED MESSAGE BODY
${result.redactedInput}`;

  return redactPII(rawBrief);
}

export function IncidentBriefModal({
  open,
  onClose,
  result,
  actionState,
}: {
  open: boolean;
  onClose: () => void;
  result: AnalysisResult;
  actionState: ActionState;
}) {
  const [copied, setCopied] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      lastFocusedRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const brief = buildBriefText(result, actionState);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(brief);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = brief;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const filename = `vajrastra-incident-${d.getFullYear()}${pad(
      d.getMonth() + 1
    )}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.txt`;

    const blob = new Blob([brief], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="brief-modal-title"
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-10 backdrop-blur-sm"
      style={{ backgroundColor: "rgba(0, 8, 20, 0.72)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-[11px] border overflow-hidden anim-stagger"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <header
          className="flex items-center justify-between px-3.5 py-2.5 border-b"
          style={{
            backgroundColor: "var(--surface-2)",
            borderColor: "var(--border)",
          }}
        >
          <h2 id="brief-modal-title" className="mono text-xs font-semibold">
            vajrastra://incident-brief (PII-REDACTED)
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close incident brief"
            className="p-1 rounded border"
            style={{
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="p-3.5 space-y-3">
          <pre
            className="mono text-[11px] leading-relaxed p-3 rounded-lg border max-h-[60vh] overflow-auto whitespace-pre-wrap"
            style={{
              backgroundColor: "var(--recess)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
          >
            {brief}
          </pre>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs mono font-medium"
              style={{
                backgroundColor: "var(--surface-2)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy brief
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs mono font-semibold"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--bg)",
              }}
            >
              <Download className="w-3.5 h-3.5" />
              Download .txt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
