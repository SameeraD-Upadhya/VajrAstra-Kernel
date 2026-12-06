import { useState } from "react";
import { PhoneCall, WifiOff } from "lucide-react";
import { WindowFrame } from "../components/WindowFrame";
import { runDeterministicAnalysis } from "../lib/analyzer/runLocal";
import type { AnalysisResult } from "../shared/types";
import { RiskBanner } from "../components/RiskBanner";
import { TrustChainView } from "../components/TrustChainView";

export function OfflinePage() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleLocalScan = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setResult(runDeterministicAnalysis(trimmed));
  };

  return (
    <div className="space-y-4 py-4">
      <WindowFrame path="vajrastra://kernel/offline-mode" urgent>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <WifiOff
              className="w-5 h-5"
              style={{ color: "var(--risk-critical)" }}
            />
            <div>
              <h1 className="text-sm font-semibold">
                Network Offline — Local Deterministic Kernel Active
              </h1>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Zero internet required. All 16 scam rules and tldts URL checks
                run locally in your browser.
              </p>
            </div>
          </div>
          <a
            href="tel:1930"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs mono font-semibold"
            style={{
              backgroundColor: "var(--risk-critical)",
              color: "var(--bg)",
            }}
          >
            <PhoneCall className="w-3.5 h-3.5" />
            Emergency Call 1930
          </a>
        </div>
      </WindowFrame>

      <WindowFrame path="vajrastra://local/scanner">
        <div className="space-y-3">
          <textarea
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste suspicious message for offline deterministic scan..."
            className="w-full rounded-lg border p-3 mono text-xs"
            style={{
              backgroundColor: "var(--recess)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleLocalScan}
              disabled={!text.trim()}
              className="px-4 py-2 rounded-lg text-xs mono font-semibold disabled:opacity-50"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--bg)",
              }}
            >
              Run Local Scan
            </button>
          </div>
        </div>
      </WindowFrame>

      {result && (
        <div className="space-y-3">
          <WindowFrame
            path="vajrastra://local/verdict"
            urgent={result.level === "critical"}
          >
            <RiskBanner result={result} />
          </WindowFrame>
          <WindowFrame path="vajrastra://local/trust-chain">
            <TrustChainView nodes={result.trustChain} />
          </WindowFrame>
        </div>
      )}
    </div>
  );
}
