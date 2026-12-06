import { useState } from "react";
import type { ActionState, AnalysisResult } from "./shared/types";
import { WindowFrame } from "./components/WindowFrame";
import { ThemeToggle } from "./components/ThemeToggle";
import { AnalyzerForm } from "./components/AnalyzerForm";
import { RiskBanner } from "./components/RiskBanner";
import { TrustChainView } from "./components/TrustChainView";
import { FileText } from "lucide-react";
import { EvidenceCards } from "./components/EvidenceCards";
import { ActionPlaybook } from "./components/ActionPlaybook";
import { IncidentBriefModal } from "./components/IncidentBriefModal";

export default function App() {
  const [text, setText] = useState("");
  const [actionState, setActionState] = useState<ActionState>("received");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [briefOpen, setBriefOpen] = useState(false);

  const handleAnalyze = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });
      if (!res.ok) {
        const errBody = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(errBody?.error || `Request failed (${res.status})`);
      }
      const data = (await res.json()) as AnalysisResult;
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Waybar-style status bar */}
      <header
        className="border-b px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] mono"
        style={{
          backgroundColor: "var(--recess)",
          borderColor: "var(--border)",
        }}
      >
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full led"
            style={{ backgroundColor: "var(--accent)" }}
            aria-hidden="true"
          />
          <span className="font-semibold">ENGINE: DETERMINISTIC+AI</span>
        </div>
        <div
          className="hidden sm:block"
          style={{ color: "var(--text-muted)" }}
        >
          PRIVACY: STATELESS
        </div>
        <div className="flex items-center gap-3">
          <span
            className="hidden md:inline"
            style={{ color: "var(--text-muted)" }}
          >
            KEYS: ⌘/Ctrl+Enter
          </span>
          <ThemeToggle />
        </div>
      </header>

      {/* Main tiling workspace */}
      <main className="flex-1 p-2 sm:p-3 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-start">
        <div className="lg:col-span-5">
          <WindowFrame path="vajrastra://kernel/analyzer">
            <AnalyzerForm
              text={text}
              onTextChange={setText}
              actionState={actionState}
              onActionStateChange={setActionState}
              loading={loading}
              error={error}
              onAnalyze={handleAnalyze}
            />
          </WindowFrame>
        </div>

        <div className="lg:col-span-7 space-y-2.5">
          {result ? (
            <>
              <WindowFrame
                path="vajrastra://inspector/risk-verdict"
                urgent={result.level === "critical"}
              >
                <RiskBanner result={result} />
              </WindowFrame>

              <WindowFrame path="vajrastra://inspector/trust-chain">
                <TrustChainView nodes={result.trustChain} />
              </WindowFrame>

              <ActionPlaybook actionState={actionState} result={result} />

              <WindowFrame path="vajrastra://inspector/evidence">
                <EvidenceCards result={result} />
              </WindowFrame>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setBriefOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-xs mono font-semibold"
                  style={{
                    backgroundColor: "var(--surface-2)",
                    borderColor: "var(--accent)",
                    color: "var(--accent)",
                  }}
                >
                  <FileText className="w-4 h-4" />
                  Generate Incident Brief
                </button>
              </div>

              <IncidentBriefModal
                open={briefOpen}
                onClose={() => setBriefOpen(false)}
                result={result}
                actionState={actionState}
              />
            </>
          ) : (
            <WindowFrame path="vajrastra://inspector/standby">
              <div className="py-10 text-center space-y-2">
                <div
                  className="mono text-xs uppercase tracking-wider"
                  style={{ color: "var(--accent)" }}
                >
                  VajrAstra Kernel Ready
                </div>
                <p
                  className="text-sm max-w-md mx-auto"
                  style={{ color: "var(--text-muted)" }}
                >
                  Paste a suspicious message, URL, or call script on the left
                  or pick a preset to inspect its Trust Chain and risk score.
                </p>
              </div>
            </WindowFrame>
          )}
        </div>
      </main>

      {/* Bottom status bar */}
      <footer
        className="border-t px-3 py-1 flex items-center justify-between text-[10px] mono"
        style={{
          backgroundColor: "var(--recess)",
          borderColor: "var(--border)",
          color: "var(--text-muted)",
        }}
      >
        <span>VAJRASTRA KERNEL // STRIKE THE SCAM BEFORE IT STRIKES YOU</span>
        <span>ZERO-SSRF · PII-MASKED</span>
      </footer>
    </div>
  );
}
