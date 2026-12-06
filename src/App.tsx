import { useEffect, useRef, useState } from "react";
import { FileText } from "lucide-react";
import type { ActionState, AnalysisResult } from "./shared/types";
import { runDeterministicAnalysis } from "./lib/analyzer/runLocal";
import { getPlaybook } from "./lib/analyzer/actions";
import { WindowFrame } from "./components/WindowFrame";
import { ThemeToggle } from "./components/ThemeToggle";
import { BrandMark } from "./components/BrandMark";
import { AnimatedCursor } from "./components/AnimatedCursor";
import { AnalyzerForm } from "./components/AnalyzerForm";
import { RiskBanner } from "./components/RiskBanner";
import { TrustChainView } from "./components/TrustChainView";
import { EvidenceCards } from "./components/EvidenceCards";
import { ActionPlaybook } from "./components/ActionPlaybook";
import { IncidentBriefModal } from "./components/IncidentBriefModal";
import { LandingPage } from "./pages/LandingPage";
import { ThreatGuidePage } from "./pages/ThreatGuidePage";
import { AboutPage } from "./pages/AboutPage";
import { OfflinePage } from "./pages/OfflinePage";
import { ErrorPage } from "./pages/ErrorPage";

const NAV_ITEMS = [
  { path: "/", label: "Home" },
  { path: "/analyzer", label: "Analyzer" },
  { path: "/guide", label: "Threat Guide" },
  { path: "/about", label: "About" },
];

export default function App() {
  const [route, setRoute] = useState<string>(() =>
    typeof window !== "undefined" ? window.location.pathname : "/"
  );
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  const [text, setText] = useState("");
  const [inputProvenance, setInputProvenance] = useState<
    "user_submitted" | "synthetic_demo"
  >("user_submitted");
  const [actionState, setActionState] = useState<ActionState>("received");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [briefOpen, setBriefOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const navigate = (path: string) => {
    if (typeof window !== "undefined" && window.location.pathname !== path) {
      window.history.pushState({}, "", path);
    }
    setRoute(path);
  };

  useEffect(() => {
    const onPop = () => setRoute(window.location.pathname);
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);

    window.addEventListener("popstate", onPop);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const handleActionStateChange = (nextState: ActionState) => {
    setActionState(nextState);
    setResult((prev) =>
      prev
        ? {
            ...prev,
            actionState: nextState,
            playbook: getPlaybook(nextState, prev),
          }
        : prev
    );
  };

  const handleAnalyze = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const reqId = ++requestIdRef.current;

    setLoading(true);
    setError(null);

    if (!online) {
      setResult({
        ...runDeterministicAnalysis(trimmed, actionState),
        inputProvenance,
      });
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: trimmed, actionState }),
        signal: controller.signal,
      });
      if (res.status === 400 || res.status === 405) {
        const errBody = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        if (reqId === requestIdRef.current) {
          setError(errBody?.error || `Invalid request (${res.status})`);
        }
        return;
      }
      if (res.status === 429 || !res.ok) {
        throw new Error(`Fallback (${res.status})`);
      }
      const data = (await res.json()) as AnalysisResult;
      if (reqId === requestIdRef.current) {
        setResult({ ...data, inputProvenance });
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (reqId === requestIdRef.current) {
        setResult({
          ...runDeterministicAnalysis(trimmed, actionState),
          inputProvenance,
        });
      }
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  };

  const launchAnalyzer = (presetText?: string) => {
    if (presetText) {
      setText(presetText);
      setInputProvenance("synthetic_demo");
    }
    navigate("/analyzer");
  };

  const effectiveRoute = !online && route !== "/offline" ? "/offline" : route;

  useEffect(() => {
    const titles: Record<string, string> = {
      "/": "VajrAstra Kernel — AI Scam Shield | Detect. Explain. Prevent.",
      "/analyzer": "Analyzer · VajrAstra Kernel",
      "/guide": "Threat Guide · VajrAstra Kernel",
      "/playbooks": "Threat Guide · VajrAstra Kernel",
      "/drill": "Threat Guide · VajrAstra Kernel",
      "/about": "About · VajrAstra Kernel",
      "/architecture": "About · VajrAstra Kernel",
      "/offline": "Offline · VajrAstra Kernel",
    };
    document.title = titles[effectiveRoute] ?? "Page not found · VajrAstra Kernel";
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }
  }, [effectiveRoute]);

  return (
    <div className="min-h-[100dvh] flex flex-col overflow-x-hidden">
      <AnimatedCursor />
      {/* Sticky Waybar-style status bar */}
      <header
        className="sticky top-0 z-40 border-b px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] mono"
        style={{
          backgroundColor: "var(--recess)",
          borderColor: "var(--border)",
          paddingTop: "max(0.375rem, env(safe-area-inset-top))",
          paddingLeft: "max(0.75rem, env(safe-area-inset-left))",
          paddingRight: "max(0.75rem, env(safe-area-inset-right))",
        }}
      >
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <BrandMark onClick={() => navigate("/")} />
          <div className="hidden md:flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full led"
              style={{
                backgroundColor: online
                  ? "var(--accent)"
                  : "var(--risk-critical)",
              }}
              aria-hidden="true"
            />
            <span className="font-semibold">
              {!online
                ? "ENGINE: LOCAL OFFLINE"
                : result && result.aiStatus !== "ok"
                ? "ENGINE: DETERMINISTIC"
                : "ENGINE: DETERMINISTIC+AI"}
            </span>
          </div>
          <nav className="flex items-center gap-1" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const active = effectiveRoute === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className="px-2 py-1 min-h-[44px] sm:min-h-0 rounded border text-[11px]"
                  style={{
                    backgroundColor: active ? "var(--accent)" : "transparent",
                    borderColor: active ? "var(--accent)" : "transparent",
                    color: active ? "var(--bg)" : "var(--text-muted)",
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <span
            className="hidden md:inline"
            style={{ color: "var(--text-muted)" }}
          >
            PRIVACY: STATELESS
          </span>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 p-2 sm:p-3 max-w-[1440px] w-full mx-auto">
        {effectiveRoute === "/" && (
          <LandingPage
            onLaunchAnalyzer={launchAnalyzer}
            onOpenPlaybooks={() => navigate("/guide")}
          />
        )}

        {(effectiveRoute === "/guide" ||
          effectiveRoute === "/playbooks" ||
          effectiveRoute === "/drill") && <ThreatGuidePage />}

        {(effectiveRoute === "/about" || effectiveRoute === "/architecture") && (
          <AboutPage />
        )}

        {effectiveRoute === "/offline" && <OfflinePage />}

        {effectiveRoute === "/analyzer" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-start">
            <div className="lg:col-span-5 min-w-0">
              <WindowFrame path="vajrastra://kernel/analyzer">
                <AnalyzerForm
                  text={text}
                  onTextChange={(val) => {
                    setText(val);
                    setInputProvenance("user_submitted");
                  }}
                  onSelectPreset={(val) => {
                    setText(val);
                    setInputProvenance("synthetic_demo");
                  }}
                  actionState={actionState}
                  onActionStateChange={handleActionStateChange}
                  loading={loading}
                  error={error}
                  onAnalyze={handleAnalyze}
                />
              </WindowFrame>
            </div>

            <div className="lg:col-span-7 min-w-0 space-y-2.5">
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
                      Paste a suspicious message, URL, or call script on the
                      left or pick a preset to inspect its Trust Chain and risk
                      score.
                    </p>
                  </div>
                </WindowFrame>
              )}
            </div>
          </div>
        )}

        {effectiveRoute !== "/" &&
          effectiveRoute !== "/analyzer" &&
          effectiveRoute !== "/guide" &&
          effectiveRoute !== "/drill" &&
          effectiveRoute !== "/playbooks" &&
          effectiveRoute !== "/about" &&
          effectiveRoute !== "/architecture" &&
          effectiveRoute !== "/offline" && (
            <ErrorPage
              onGoHome={() => navigate("/")}
              onGoAnalyzer={() => navigate("/analyzer")}
            />
          )}
      </main>

      <footer
        className="border-t px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] mono"
        style={{
          backgroundColor: "var(--recess)",
          borderColor: "var(--border)",
          color: "var(--text-muted)",
          paddingBottom: "max(0.375rem, env(safe-area-inset-bottom))",
          paddingLeft: "max(0.75rem, env(safe-area-inset-left))",
          paddingRight: "max(0.75rem, env(safe-area-inset-right))",
        }}
      >
        <span className="inline-flex items-center gap-1.5">
          <img
            src="/logo-mark-64.png"
            alt="VajrAstra Kernel"
            width={16}
            height={16}
            className="w-4 h-4 rounded-sm"
          />
          VAJRASTRA KERNEL // STRIKE THE SCAM BEFORE IT STRIKES YOU
        </span>
        <span>ZERO-SSRF · PII-MASKED</span>
      </footer>
    </div>
  );
}
