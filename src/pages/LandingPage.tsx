import {
  ArrowRight,
  ClipboardPaste,
  GitBranch,
  PhoneCall,
  ScanSearch,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { WindowFrame } from "../components/WindowFrame";
import { PRESETS } from "../data/presets";

interface LandingPageProps {
  onLaunchAnalyzer: (presetText?: string) => void;
  onOpenPlaybooks: () => void;
}

const SAMPLE_CHAIN = [
  { idx: "01", title: "Claimed Identity", text: "merchant.refund@okaxis" },
  { idx: "02", title: "Psychological Pressure", text: "₹4,500 cashback expires" },
  { idx: "03", title: "Requested Action", text: "Enter UPI PIN to receive" },
  { idx: "04", title: "Attack Objective", text: "Unauthorized UPI debit" },
];

const GETTING_STARTED_STEPS = [
  {
    num: "01",
    title: "Paste or pick",
    detail:
      "Paste an SMS, WhatsApp text, email, UPI request or call script, or tap a preset. Never paste real OTPs, PINs or card numbers.",
    Icon: ClipboardPaste,
  },
  {
    num: "02",
    title: "Analyze",
    detail:
      "Press Analyze (or ⌘/Ctrl+Enter). The deterministic engine scores it; Gemini adds a bounded explanation, and offline mode still works.",
    Icon: ScanSearch,
  },
  {
    num: "03",
    title: "Read the Trust Chain",
    detail:
      "Check the 4-step chain: Claimed Identity → Psychological Pressure → Requested Action → Attack Objective (OBSERVED vs INFERRED).",
    Icon: GitBranch,
  },
  {
    num: "04",
    title: "Act & report",
    detail:
      "Select what you already did (10 states), follow the playbook, call 1930, report at cybercrime.gov.in, and download the PII-redacted Incident Brief.",
    Icon: ShieldAlert,
  },
];

const QUICK_SAFETY_RULES = [
  "UPI PIN is only for paying, never receiving",
  "Banks never ask for OTP/PIN/CVV",
  "Real police do not do 'digital arrest'",
  "Report fast: 1930",
];

export function LandingPage({
  onLaunchAnalyzer,
  onOpenPlaybooks,
}: LandingPageProps) {
  const scrollToGettingStarted = () => {
    const el = document.getElementById("getting-started");
    if (!el) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className="space-y-6 py-4 hero-radial">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-6 space-y-4 min-w-0">
          <div className="flex items-center gap-3">
            <img
              src="/logo-mark-512.png"
              alt="VajrAstra Kernel shield logo"
              width={76}
              height={76}
              className="w-[76px] h-[76px] rounded-xl shrink-0"
            />
            <div>
              <div className="text-2xl sm:text-4xl font-bold tracking-tight leading-none">
                <span style={{ color: "var(--text)" }}>Vajr</span>
                <span style={{ color: "var(--accent)" }}>Astra</span>{" "}
                <span
                  className="mono text-lg sm:text-2xl uppercase tracking-wider"
                  style={{ color: "var(--text-muted)" }}
                >
                  Kernel
                </span>
              </div>
              <div
                className="mono text-xs mt-1"
                style={{ color: "var(--accent)" }}
              >
                AI Scam Shield — Detect. Explain. Prevent.
              </div>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
            Strike the scam before it strikes you.
          </h1>
          <p
            className="text-sm sm:text-base leading-relaxed"
            style={{ color: "var(--text-muted)" }}
          >
            VajrAstra Kernel decomposes suspicious SMS, WhatsApp messages,
            UPI requests, and call scripts into a 4-step Broken Trust Chain,
            pairs it with an instant 10-state recovery playbook, and generates a
            PII-redacted 1930 Incident Brief.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onLaunchAnalyzer()}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--bg)",
              }}
            >
              Launch Forensic Analyzer
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenPlaybooks}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border text-sm font-semibold"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--risk-critical)",
                color: "var(--risk-critical)",
              }}
            >
              <PhoneCall className="w-4 h-4" />
              Explore Threat Guide
            </button>
            <button
              type="button"
              onClick={scrollToGettingStarted}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border text-sm font-semibold"
              style={{
                backgroundColor: "var(--surface-2)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            >
              Getting Started
            </button>
          </div>

          <div className="pt-2">
            <div
              className="mono text-[11px] uppercase tracking-wider mb-2"
              style={{ color: "var(--text-muted)" }}
            >
              One-Click Preset Launch
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.slice(0, 4).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onLaunchAnalyzer(p.text)}
                  className="px-2.5 py-1.5 min-h-[44px] sm:min-h-0 rounded-md border text-[11px] mono"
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
        </div>

        <div className="lg:col-span-6 anim-float min-w-0">
          <WindowFrame path="vajrastra://preview/broken-trust-chain" urgent>
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span
                  className="mono text-xs font-bold"
                  style={{ color: "var(--risk-critical)" }}
                >
                  SAMPLE VERDICT: 75/100 CRITICAL
                </span>
                <span
                  className="mono text-[11px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  UPI Collect / Refund Scam
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SAMPLE_CHAIN.map((node, i) => (
                  <div
                    key={node.idx}
                    className="anim-stagger rounded-lg border p-2.5 min-w-0"
                    style={
                      {
                        "--i": i,
                        backgroundColor: "var(--surface-2)",
                        borderColor: "var(--border)",
                      } as React.CSSProperties
                    }
                  >
                    <div
                      className="mono text-[10px] font-semibold"
                      style={{ color: "var(--accent)" }}
                    >
                      {node.idx} // {node.title}
                    </div>
                    <div className="mono text-xs mt-1 break-words">{node.text}</div>
                  </div>
                ))}
              </div>
            </div>
          </WindowFrame>
        </div>
      </div>

      <div id="getting-started" className="scroll-mt-16">
        <WindowFrame path="vajrastra://guide/getting-started">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Getting Started</h2>
              <span
                className="mono text-[11px]"
                style={{ color: "var(--text-muted)" }}
              >
                4-STEP WORKFLOW
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {GETTING_STARTED_STEPS.map(({ num, title, detail, Icon }) => (
                <div
                  key={num}
                  className="rounded-lg border p-3 space-y-1.5 min-w-0"
                  style={{
                    backgroundColor: "var(--surface-2)",
                    borderColor: "var(--border)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="mono text-xs font-bold"
                      style={{ color: "var(--accent)" }}
                    >
                      {num}
                    </span>
                    <Icon
                      className="w-4 h-4"
                      style={{ color: "var(--accent)" }}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="text-xs font-semibold">{title}</div>
                  <p
                    className="text-xs leading-snug"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_SAFETY_RULES.map((rule) => (
                <span
                  key={rule}
                  className="mono text-[11px] px-2.5 py-1 rounded-md border"
                  style={{
                    backgroundColor: "var(--recess)",
                    borderColor: "var(--border)",
                    color: "var(--text-muted)",
                  }}
                >
                  {rule}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 justify-end pt-1">
              <button
                type="button"
                onClick={() => onLaunchAnalyzer(PRESETS[0].text)}
                className="px-3.5 py-2 min-h-[44px] rounded-lg text-xs mono font-semibold"
                style={{
                  backgroundColor: "var(--accent)",
                  color: "var(--bg)",
                }}
              >
                Try a sample scam
              </button>
              <button
                type="button"
                onClick={onOpenPlaybooks}
                className="px-3.5 py-2 min-h-[44px] rounded-lg border text-xs mono font-semibold"
                style={{
                  backgroundColor: "var(--surface-2)",
                  borderColor: "var(--border)",
                  color: "var(--text)",
                }}
              >
                Open Threat Guide
              </button>
            </div>
          </div>
        </WindowFrame>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <WindowFrame path="vajrastra://pillar/deterministic">
          <div className="space-y-1.5">
            <Shield className="w-4 h-4" style={{ color: "var(--accent)" }} />
            <h2 className="text-sm font-semibold">Deterministic Floor</h2>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              16+ Indian scam rules + tldts URL inspection own the 0–100
              deterministic score. AI can add up to +15 pts.
            </p>
          </div>
        </WindowFrame>

        <WindowFrame path="vajrastra://pillar/privacy">
          <div className="space-y-1.5">
            <ShieldCheck
              className="w-4 h-4"
              style={{ color: "var(--accent)" }}
            />
            <h2 className="text-sm font-semibold">Zero-SSRF & PII Masked</h2>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              URLs are never fetched server-side. Phones, emails, PAN, cards,
              and OTPs are masked before Gemini.
            </p>
          </div>
        </WindowFrame>

        <WindowFrame path="vajrastra://pillar/fallback">
          <div className="space-y-1.5">
            <Terminal className="w-4 h-4" style={{ color: "var(--accent)" }} />
            <h2 className="text-sm font-semibold">6s Offline Fallback</h2>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              If Gemini times out or is offline, the deterministic engine
              delivers full results in 200 OK.
            </p>
          </div>
        </WindowFrame>
      </div>
    </div>
  );
}
