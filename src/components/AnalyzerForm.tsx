import { useEffect, useRef, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { PRESETS } from "../data/presets";
import type { ActionState } from "../shared/types";

const ACTION_OPTIONS: { value: ActionState; label: string; critical?: boolean }[] = [
  { value: "received", label: "Received" },
  { value: "opened_link", label: "Opened Link" },
  { value: "shared_personal_info", label: "Shared Info" },
  { value: "shared_id_docs", label: "Shared ID Docs" },
  { value: "suspicious_call", label: "Suspicious Call" },
  { value: "downloaded_file", label: "Downloaded File", critical: true },
  { value: "granted_permissions", label: "Granted Perms", critical: true },
  { value: "shared_creds", label: "Shared OTP/PIN", critical: true },
  { value: "approved_upi", label: "Approved UPI", critical: true },
  { value: "transferred_money", label: "Sent Money", critical: true },
];

const STAGES = [
  "Extracting entities",
  "Inspecting URL structure",
  "Running rules",
  "Synthesizing Trust Chain",
];

interface AnalyzerFormProps {
  text: string;
  onTextChange: (val: string) => void;
  onSelectPreset?: (val: string) => void;
  actionState: ActionState;
  onActionStateChange: (state: ActionState) => void;
  loading: boolean;
  error: string | null;
  onAnalyze: () => void;
}

export function AnalyzerForm({
  text,
  onTextChange,
  onSelectPreset,
  actionState,
  onActionStateChange,
  loading,
  error,
  onAnalyze,
}: AnalyzerFormProps) {
  const [stageIndex, setStageIndex] = useState(0);
  const [pickingRandom, setPickingRandom] = useState(false);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleRandomSample = async () => {
    setPickingRandom(true);
    try {
      const res = await fetch("/datasets/test.json");
      if (!res.ok) return;
      const items = (await res.json()) as { text: string }[];
      if (items.length > 0) {
        const pick = items[Math.floor(Math.random() * items.length)];
        if (onSelectPreset) onSelectPreset(pick.text);
        else onTextChange(pick.text);
      }
    } finally {
      setPickingRandom(false);
    }
  };

  useEffect(() => {
    if (!loading) {
      setStageIndex(0);
      return;
    }
    setStageIndex(0);
    const t1 = setTimeout(() => setStageIndex(1), 180);
    const t2 = setTimeout(() => setStageIndex(2), 380);
    const t3 = setTimeout(() => setStageIndex(3), 620);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [loading]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (!loading && text.trim().length > 0) {
        onAnalyze();
      }
    }
  };

  const handleSegmentKey = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = (idx + 1) % ACTION_OPTIONS.length;
      onActionStateChange(ACTION_OPTIONS[next].value);
      btnRefs.current[next]?.focus();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev = (idx - 1 + ACTION_OPTIONS.length) % ACTION_OPTIONS.length;
      onActionStateChange(ACTION_OPTIONS[prev].value);
      btnRefs.current[prev]?.focus();
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="scam-input"
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            Suspicious Message / Script / URL
          </label>
          <span
            className="mono text-[11px]"
            style={{ color: "var(--text-muted)" }}
          >
            {text.length}/5000
          </span>
        </div>
        <textarea
          id="scam-input"
          rows={6}
          maxLength={5000}
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Paste SMS, WhatsApp message, email, call script, or suspicious URL..."
          className="w-full rounded-lg border p-3 mono text-xs leading-relaxed resize-y focus:outline-none focus-visible:ring-2"
          style={{
            backgroundColor: "var(--recess)",
            borderColor: "var(--border)",
            color: "var(--text)",
          }}
        />
      </div>

      <div>
        <div
          className="text-[11px] mono uppercase tracking-wider mb-1.5"
          style={{ color: "var(--text-muted)" }}
        >
          SYNTHETIC DEMO PRESETS (RUNS LIVE ENGINE)
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            disabled={pickingRandom}
            onClick={handleRandomSample}
            className="px-2.5 py-1 rounded-md border text-[11px] mono font-semibold transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
            style={{
              backgroundColor: "var(--recess)",
              borderColor: "var(--accent)",
              color: "var(--accent)",
            }}
          >
            {pickingRandom ? "Loading..." : "Random Dataset Sample"}
          </button>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() =>
                onSelectPreset ? onSelectPreset(p.text) : onTextChange(p.text)
              }
              className="px-2.5 py-1 rounded-md border text-[11px] mono transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
              style={{
                backgroundColor: "var(--surface-2)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div
          id="action-state-label"
          className="text-[11px] mono uppercase tracking-wider mb-1.5"
          style={{ color: "var(--text-muted)" }}
        >
          What have you already done?
        </div>
        <div
          role="radiogroup"
          aria-labelledby="action-state-label"
          className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-lg border p-1.5"
          style={{
            backgroundColor: "var(--recess)",
            borderColor: "var(--border)",
          }}
        >
          {ACTION_OPTIONS.map((opt, idx) => {
            const active = opt.value === actionState;
            const activeBg = opt.critical ? "var(--risk-critical)" : "var(--accent)";
            return (
              <button
                key={opt.value}
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                onClick={() => onActionStateChange(opt.value)}
                onKeyDown={(e) => handleSegmentKey(e, idx)}
                className="px-2 py-2 min-h-[44px] rounded-md border text-[11px] mono font-medium text-center transition-colors"
                style={{
                  backgroundColor: active ? activeBg : "var(--surface-2)",
                  borderColor: active
                    ? activeBg
                    : opt.critical
                    ? "var(--risk-critical)"
                    : "var(--border)",
                  color: active
                    ? "var(--bg)"
                    : opt.critical
                    ? "var(--risk-critical)"
                    : "var(--text-muted)",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <span
          className="mono text-[11px]"
          style={{ color: "var(--text-muted)" }}
        >
          ⌘/Ctrl + Enter
        </span>
        <button
          type="button"
          disabled={loading || text.trim().length === 0}
          onClick={onAnalyze}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-lg font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            backgroundColor: "var(--accent)",
            color: "var(--bg)",
          }}
        >
          <ShieldAlert className="w-4 h-4" />
          {loading ? "Analyzing..." : "Analyze"}
        </button>
      </div>

      {loading && (
        <div
          className="rounded-lg border p-2.5 space-y-1.5"
          style={{
            backgroundColor: "var(--recess)",
            borderColor: "var(--border)",
          }}
        >
          <div className="mono text-[11px]" style={{ color: "var(--accent)" }}>
            &gt; {STAGES[stageIndex]}...
          </div>
          <div
            className="h-1.5 w-full rounded-full overflow-hidden"
            style={{ backgroundColor: "var(--surface-2)" }}
          >
            <div
              className="h-full transition-all duration-200"
              style={{
                width: `${((stageIndex + 1) / STAGES.length) * 100}%`,
                backgroundColor: "var(--accent)",
              }}
            />
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg border px-3 py-2 mono text-xs"
          style={{
            backgroundColor: "var(--recess)",
            borderColor: "var(--risk-critical)",
            color: "var(--risk-critical)",
          }}
        >
          ERR: {error}
        </div>
      )}
    </div>
  );
}
