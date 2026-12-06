import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Printer, X } from "lucide-react";
import { getPlaybook } from "../lib/analyzer/actions";
import { redactPII } from "../lib/analyzer/extract";
import type { ActionState, AnalysisResult } from "../shared/types";

function defangUrl(raw: string): string {
  return raw
    .replace(/^https?:\/\//i, (m) => m.toLowerCase().replace("http", "hxxp"))
    .replace(/\./g, "[.]");
}

function computeReportId(result: AnalysisResult, actionState: ActionState): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const datePart = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const seed = `${result.totalScore}|${result.scamCategory}|${actionState}|${result.redactedInput}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const suffix = (hash >>> 0).toString(16).toUpperCase().padStart(4, "0").slice(0, 4);
  return `VA-${datePart}-${suffix}`;
}

function buildBriefText(result: AnalysisResult, actionState: ActionState): string {
  const now = new Date();
  const reportId = computeReportId(result, actionState);
  const playbook = getPlaybook(actionState, result);
  const byKey = new Map(result.trustChain.map((n) => [n.key, n]));

  const analysisMode =
    result.aiStatus === "ok"
      ? "AI-Assisted"
      : result.aiStatus === "fallback"
      ? "Deterministic Fallback"
      : "Deterministic Local";

  const provenance =
    result.inputProvenance === "synthetic_demo"
      ? "Synthetic Demo"
      : "User Submitted";

  const indicatorsSection =
    result.signals.length > 0
      ? result.signals
          .map((s) => `- [${s.id}] ${s.category}: ${s.label} ("${s.evidence}")`)
          .join("\n")
      : "- Not established";

  const urlsSection =
    result.urls.length > 0
      ? result.urls
          .map(
            (u) =>
              `- ${defangUrl(u.raw)} (official: ${u.officialDomain ? "yes" : "no"}, flags: ${
                u.flags.join(", ") || "none"
              })`
          )
          .join("\n")
      : "- None";

  const nodeLine = (
    key:
      | "claimedIdentity"
      | "psychologicalPressure"
      | "requestedAction"
      | "attackObjective"
  ) => {
    const n = byKey.get(key);
    if (!n || n.basis === "none") return "[UNCONFIRMED] Not established";
    return `[${n.basis.toUpperCase()}] ${n.summary}`;
  };

  const stepsSection = playbook.steps
    .map((s, i) => `${i + 1}. ${s.title} — ${s.detail}`)
    .join("\n");

  const doNotDoSection =
    playbook.doNotDo.length > 0
      ? playbook.doNotDo.map((d) => `- ${d}`).join("\n")
      : "- None";

  const rawBrief = `VAJRASTRA KERNEL — INCIDENT BRIEF
Report ID: ${reportId}
Timestamp (ISO): ${now.toISOString()}
Analysis Mode: ${analysisMode}
Input Provenance: ${provenance}
Risk Classification & Score: ${result.level.toUpperCase()} (${result.totalScore}/100)${
    result.criticalOverride ? " [CRITICAL OVERRIDE]" : ""
  }
Scam Category: ${result.scamCategory}
Detected Language: ${result.detectedLanguage}
Evidence Coverage: ${result.evidenceCoverage.toUpperCase()}

TRIGGERED INDICATORS
${indicatorsSection}

DEFANGED URL INSPECTION RESULTS
${urlsSection}

4-STEP TRUST CHAIN
1. Claimed Identity: ${nodeLine("claimedIdentity")}
2. Psychological Pressure: ${nodeLine("psychologicalPressure")}
3. Requested Action: ${nodeLine("requestedAction")}
4. Attack Objective: ${nodeLine("attackObjective")}

CONTRADICTORY / MITIGATING EVIDENCE
${result.contradictoryEvidence.length > 0 ? result.contradictoryEvidence.map((c) => `- ${c}`).join("\n") : "- None"}

UNCERTAINTY NOTES
${result.uncertaintyNotes.length > 0 ? result.uncertaintyNotes.map((u) => `- ${u}`).join("\n") : "- None"}

VICTIM EXPOSURE STATE
${actionState} (${playbook.exposureLevel.toUpperCase()})

RECOMMENDED IMMEDIATE & SECONDARY ACTIONS
${stepsSection}

WHAT NOT TO DO
${doNotDoSection}

OFFICIAL REPORTING CHANNELS
- National Cyber Crime Helpline: 1930
- Cyber Crime Portal: cybercrime.gov.in
- Chakshu (Suspected Fraud): sancharsaathi.gov.in

REDACTED MESSAGE BODY
${result.redactedInput}

TECHNICAL LIMITATIONS & NON-GUARANTEE DISCLAIMER
Heuristic risk score; not a statistical probability or legal advice. URLs were inspected lexically without live fetching. Early reporting to 1930 / cybercrime.gov.in improves account-freeze chances but does not guarantee fund recovery.`;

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

  const handlePrint = () => {
    const win = window.open("", "_blank", "width=800,height=900");
    if (!win) {
      window.print();
      return;
    }
    const escaped = brief
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    win.document.write(
      `<!doctype html><html><head><title>VajrAstra Incident Brief</title><style>body{margin:24px;background:#fff;color:#000;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;line-height:1.5;white-space:pre-wrap;word-break:break-word;}</style></head><body>${escaped}</body></html>`
    );
    win.document.close();
    win.focus();
    win.print();
    win.close();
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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-sm va-print-overlay"
      style={{ backgroundColor: "rgba(0, 8, 20, 0.72)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[calc(100dvh-1.5rem)] flex flex-col rounded-[11px] border overflow-hidden anim-stagger va-print-sheet"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <header
          className="flex items-center justify-between px-3.5 py-2.5 border-b va-no-print"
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

        <div className="p-3.5 space-y-3 flex-1 min-h-0 flex flex-col">
          <pre
            className="mono text-[11px] leading-relaxed p-3 rounded-lg border flex-1 min-h-0 overflow-y-auto whitespace-pre-wrap break-words va-print-pre"
            style={{
              backgroundColor: "var(--recess)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
          >
            {brief}
          </pre>

          <div className="flex flex-wrap items-center justify-end gap-2 va-no-print">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs mono font-medium"
              style={{
                backgroundColor: "var(--surface-2)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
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
