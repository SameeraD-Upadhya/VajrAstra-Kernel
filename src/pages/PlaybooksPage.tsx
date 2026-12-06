import { useState } from "react";
import { ActionPlaybook } from "../components/ActionPlaybook";
import { WindowFrame } from "../components/WindowFrame";
import type { ActionState, AnalysisResult } from "../shared/types";

const STATES: { value: ActionState; label: string }[] = [
  { value: "received", label: "Received" },
  { value: "opened_link", label: "Opened Link" },
  { value: "shared_personal_info", label: "Shared Info" },
  { value: "shared_id_docs", label: "Shared ID Docs" },
  { value: "suspicious_call", label: "Suspicious Call" },
  { value: "downloaded_file", label: "Downloaded File" },
  { value: "granted_permissions", label: "Granted Perms" },
  { value: "shared_creds", label: "Shared OTP/PIN" },
  { value: "approved_upi", label: "Approved UPI" },
  { value: "transferred_money", label: "Sent Money" },
];

const PLACEHOLDER_RESULT: AnalysisResult = {
  deterministicScore: 75,
  aiScore: 0,
  totalScore: 75,
  level: "critical",
  criticalOverride: true,
  evidenceCoverage: "high",
  scamCategory: "General / Victim Response",
  actionState: "transferred_money",
  detectedLanguage: "english",
  contradictoryEvidence: [],
  uncertaintyNotes: [],
  playbook: {
    state: "transferred_money",
    headline: "",
    exposureLevel: "compromise",
    doNotDo: [],
    evidenceToPreserve: [],
    steps: [],
    helplines: [],
  },
  signals: [],
  urls: [],
  trustChain: [],
  explanation: "",
  aiStatus: "skipped",
  aiQuotes: [],
  aiReasons: [],
  redactedInput: "",
  extractedSummary: {
    urls: 0,
    phones: 0,
    emails: 0,
    upiIds: 0,
    amounts: 0,
    otpCodes: 0,
    remoteApps: 0,
  },
};

export function PlaybooksPage() {
  const [state, setState] = useState<ActionState>("transferred_money");

  return (
    <div className="space-y-4 py-4">
      <WindowFrame path="vajrastra://playbooks/victim-response-center">
        <div className="space-y-3">
          <div>
            <h1 className="text-base font-semibold">
              10-State Victim Response Center
            </h1>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Select what happened to get immediate, India-specific containment
              steps. Zero network calls.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STATES.map((s) => {
              const active = s.value === state;
              return (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setState(s.value)}
                  className="px-3 py-1.5 rounded-md border text-xs mono font-medium"
                  style={{
                    backgroundColor: active
                      ? "var(--accent)"
                      : "var(--surface-2)",
                    borderColor: active ? "var(--accent)" : "var(--border)",
                    color: active ? "var(--bg)" : "var(--text)",
                  }}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      </WindowFrame>

      <ActionPlaybook actionState={state} result={PLACEHOLDER_RESULT} />
    </div>
  );
}
