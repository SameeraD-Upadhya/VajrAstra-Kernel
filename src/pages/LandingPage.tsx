import { ArrowRight, PhoneCall, Shield, ShieldCheck, Terminal } from "lucide-react";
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

export function LandingPage({
  onLaunchAnalyzer,
  onOpenPlaybooks,
}: LandingPageProps) {
  return (
    <div className="space-y-6 py-4 hero-radial">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-6 space-y-4">
          <div
            className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border mono text-[11px]"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--accent)",
            }}
          >
            <span
              className="w-2 h-2 rounded-full led"
              style={{ backgroundColor: "var(--accent)" }}
            />
            STATELESS · ZERO-SSRF · INDIA-FIRST
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
            Strike the scam before it strikes you.
          </h1>
          <p
            className="text-sm sm:text-base leading-relaxed"
            style={{ color: "var(--text-muted)" }}
          >
            VajrAstra Kernel decomposes suspicious SMS, WhatsApp messages,
            UPI requests, and call scripts into a 4-step Broken Trust Chain,
            pairs it with an instant 7-state recovery playbook, and generates a
            PII-redacted 1930 Incident Brief.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onLaunchAnalyzer()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold"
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
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-semibold"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--risk-critical)",
                color: "var(--risk-critical)",
              }}
            >
              <PhoneCall className="w-4 h-4" />
              Explore Threat Guide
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
                  className="px-2.5 py-1 rounded-md border text-[11px] mono"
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

        <div className="lg:col-span-6 anim-float">
          <WindowFrame path="vajrastra://preview/broken-trust-chain" urgent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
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
                    className="anim-stagger rounded-lg border p-2.5"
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
                    <div className="mono text-xs mt-1">{node.text}</div>
                  </div>
                ))}
              </div>
            </div>
          </WindowFrame>
        </div>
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
