import { useState, type CSSProperties } from "react";
import { ExternalLink, PhoneCall } from "lucide-react";
import { getPlaybook } from "../lib/analyzer/actions";
import type { ActionState, AnalysisResult } from "../shared/types";
import { WindowFrame } from "./WindowFrame";

const STATE_LABELS: Record<ActionState, string> = {
  received: "Received Only",
  opened_link: "Opened Link",
  shared_personal_info: "Shared Personal Info",
  shared_id_docs: "Shared ID Docs",
  suspicious_call: "Suspicious Call",
  downloaded_file: "Downloaded File",
  granted_permissions: "Granted Permissions",
  shared_creds: "Shared Credentials",
  approved_upi: "Approved UPI",
  transferred_money: "Transferred Money",
};

export function ActionPlaybook({
  actionState,
  result,
}: {
  actionState: ActionState;
  result: AnalysisResult;
}) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const playbook = getPlaybook(actionState, result);
  const isUrgent =
    actionState === "shared_creds" ||
    actionState === "approved_upi" ||
    actionState === "transferred_money" ||
    actionState === "downloaded_file" ||
    actionState === "granted_permissions";

  const toggle = (idx: number) => {
    const key = `${actionState}-${idx}`;
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const helplineBlock = (
    <div
      className="rounded-lg border p-2.5 flex flex-wrap items-center justify-between gap-2"
      style={{
        backgroundColor: "var(--recess)",
        borderColor: isUrgent ? "var(--risk-critical)" : "var(--border)",
      }}
    >
      <div className="flex flex-wrap items-center gap-3 mono text-xs">
        <a
          href="tel:1930"
          className="inline-flex items-center gap-1.5 font-semibold underline"
          style={{ color: isUrgent ? "var(--risk-critical)" : "var(--accent)" }}
        >
          <PhoneCall className="w-3.5 h-3.5" />
          Helpline: 1930
        </a>
        <a
          href="https://cybercrime.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 underline"
          style={{ color: "var(--accent)" }}
        >
          cybercrime.gov.in
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
      <span
        className="mono text-[10px]"
        style={{ color: "var(--text-muted)" }}
      >
        UPI PIN = DEBIT ONLY · P2P COLLECT DISCONTINUED OCT 2025
      </span>
    </div>
  );

  return (
    <WindowFrame path="vajrastra://playbook/response" urgent={isUrgent}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">
            What to do now{" "}
            <span
              className="mono text-xs font-normal"
              style={{ color: "var(--text-muted)" }}
            >
              (state: {STATE_LABELS[actionState]})
            </span>
          </h2>
          {isUrgent && (
            <span
              className="mono text-[11px] font-bold px-2 py-0.5 rounded border"
              style={{
                borderColor: "var(--risk-critical)",
                color: "var(--risk-critical)",
                backgroundColor: "var(--recess)",
              }}
            >
              ACT NOW
            </span>
          )}
        </div>

        {isUrgent && helplineBlock}

        <ol className="space-y-2">
          {playbook.steps.map((step, idx) => {
            const key = `${actionState}-${idx}`;
            const isDone = Boolean(checked[key]);
            return (
              <li
                key={key}
                style={
                  {
                    "--i": idx,
                    backgroundColor: "var(--surface-2)",
                    borderColor: step.urgent
                      ? "var(--risk-critical)"
                      : "var(--border)",
                  } as CSSProperties
                }
                className="anim-stagger rounded-lg border p-2.5 flex items-start gap-2.5"
              >
                <input
                  id={`step-${key}`}
                  type="checkbox"
                  checked={isDone}
                  onChange={() => toggle(idx)}
                  className="mt-0.5 h-4 w-4 cursor-pointer"
                />
                <label
                  htmlFor={`step-${key}`}
                  className="flex-1 cursor-pointer space-y-0.5"
                >
                  <div
                    className={`text-xs font-semibold ${
                      isDone ? "line-through opacity-60" : ""
                    }`}
                  >
                    <span
                      className="mono mr-1.5"
                      style={{ color: "var(--accent)" }}
                    >
                      0{idx + 1}.
                    </span>
                    {step.title}
                  </div>
                  <p
                    className="text-xs leading-snug"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {step.detail}
                  </p>
                </label>
              </li>
            );
          })}
        </ol>

        {playbook.doNotDo.length > 0 && (
          <div
            className="rounded-lg border p-2.5 space-y-1"
            style={{
              backgroundColor: "var(--recess)",
              borderColor: "var(--border)",
            }}
          >
            <div
              className="mono text-[11px] font-semibold uppercase"
              style={{ color: "var(--risk-high)" }}
            >
              What NOT to do
            </div>
            <ul className="space-y-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
              {playbook.doNotDo.map((item, i) => (
                <li key={i}>• {item}</li>
              ))}
            </ul>
          </div>
        )}

        {!isUrgent && helplineBlock}
      </div>
    </WindowFrame>
  );
}
