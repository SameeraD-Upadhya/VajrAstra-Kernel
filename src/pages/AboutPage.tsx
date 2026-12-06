import { ExternalLink, PhoneCall } from "lucide-react";
import { WindowFrame } from "../components/WindowFrame";

export function AboutPage() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 py-4">
      <WindowFrame path="vajrastra://about/overview" className="min-w-0">
        <div className="space-y-2">
          <h1 className="text-base font-semibold">About VajrAstra Kernel</h1>
          <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
            VajrAstra Kernel detects suspicious SMS, WhatsApp forwards, emails,
            UPI requests, and URLs, explains deception through a 4-step{" "}
            <strong style={{ color: "var(--text)" }}>Broken Trust Chain</strong>
            , and gives action-aware protection steps based on what you have
            already done.
          </p>
          <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Analysis combines deterministic India-first rules, zero-SSRF lexical
            URL checks, and optional bounded AI explanation with automatic
            offline/deterministic fallback.
          </p>
        </div>
      </WindowFrame>

      <WindowFrame
        path="vajrastra://about/disclaimer"
        urgent
        className="min-w-0"
      >
        <div className="space-y-2">
          <h2
            className="text-base font-semibold"
            style={{ color: "var(--risk-critical)" }}
          >
            Important Disclaimer & Limitations
          </h2>
          <ul
            className="space-y-1.5 text-xs leading-relaxed"
            style={{ color: "var(--text-muted)" }}
          >
            <li>
              <strong style={{ color: "var(--text)" }}>
                Not a Guarantee of Safety:
              </strong>{" "}
              Risk scores are heuristic evidence indicators, NOT statistically
              calibrated probabilities or proof that a message or website is
              safe.
            </li>
            <li>
              <strong style={{ color: "var(--text)" }}>
                Lexical URL Checks Only:
              </strong>{" "}
              Submitted URLs are never fetched or opened by our server
              (zero-SSRF). VajrAstra cannot inspect live webpage content or
              detect a newly compromised legitimate website.
            </li>
            <li>
              <strong style={{ color: "var(--text)" }}>
                Not Legal or Financial Advice:
              </strong>{" "}
              Guidance is informational decision-support only. Reporting to{" "}
              <span className="mono">1930</span> or{" "}
              <span className="mono">cybercrime.gov.in</span> initiates
              tracing/lien procedures but does not guarantee fund recovery.
            </li>
          </ul>
        </div>
      </WindowFrame>

      <WindowFrame path="vajrastra://about/privacy" className="min-w-0">
        <div className="space-y-2">
          <h2 className="text-base font-semibold">Privacy & Data Handling</h2>
          <ul
            className="space-y-1.5 text-xs leading-relaxed"
            style={{ color: "var(--text-muted)" }}
          >
            <li>
              <strong style={{ color: "var(--text)" }}>
                Stateless by Design:
              </strong>{" "}
              No accounts, no database, no message history storage, and{" "}
              <span className="mono">Cache-Control: no-store</span> on analysis
              responses.
            </li>
            <li>
              <strong style={{ color: "var(--text)" }}>PII Redaction:</strong>{" "}
              Emails, UPI IDs, PAN numbers, Indian phone numbers, 12–16 digit
              card/ID numbers, and OTP digits are masked (
              <span className="mono">[PHONE]</span>,{" "}
              <span className="mono">[EMAIL]</span>,{" "}
              <span className="mono">[UPI_ID]</span>,{" "}
              <span className="mono">[PAN]</span>,{" "}
              <span className="mono">[ID/CARD]</span>,{" "}
              <span className="mono">[OTP]</span>) before optional Gemini AI
              processing and inside exported Incident Briefs.
            </li>
            <li>
              <strong style={{ color: "var(--text)" }}>
                Free-Tier AI Notice:
              </strong>{" "}
              When optional AI enrichment is active on a free Gemini API tier,
              redacted snippets are processed externally; never paste raw
              passwords, CVVs, or full private conversations.
            </li>
          </ul>
        </div>
      </WindowFrame>

      <WindowFrame
        path="vajrastra://about/official-helplines"
        className="min-w-0"
      >
        <div className="space-y-2.5">
          <h2 className="text-base font-semibold">
            Verified India Reporting Channels & Safety Rules
          </h2>
          <div className="flex flex-wrap gap-2">
            <a
              href="tel:1930"
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg border text-xs mono font-semibold"
              style={{
                backgroundColor: "var(--recess)",
                borderColor: "var(--risk-critical)",
                color: "var(--risk-critical)",
              }}
            >
              <PhoneCall className="w-3.5 h-3.5" />
              Helpline: 1930
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg border text-xs mono font-semibold"
              style={{
                backgroundColor: "var(--recess)",
                borderColor: "var(--border)",
                color: "var(--accent)",
              }}
            >
              cybercrime.gov.in
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://sancharsaathi.gov.in/sfc"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg border text-xs mono font-semibold"
              style={{
                backgroundColor: "var(--recess)",
                borderColor: "var(--border)",
                color: "var(--accent)",
              }}
            >
              Chakshu (sancharsaathi.gov.in/sfc)
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div
            className="rounded-lg border p-2.5 space-y-1.5 text-xs"
            style={{
              backgroundColor: "var(--surface-2)",
              borderColor: "var(--border)",
              color: "var(--text-muted)",
            }}
          >
            <div>
              <strong style={{ color: "var(--text)" }}>UPI PIN Rule:</strong>{" "}
              Entering a UPI PIN only authorizes outgoing debits—never receiving
              money or refunds (NPCI discontinued P2P UPI collect requests in
              Oct 2025).
            </div>
            <div>
              <strong style={{ color: "var(--text)" }}>
                Digital Arrest Warning:
              </strong>{" "}
              Indian Police, CBI, ED, RBI, and courts never conduct arrests over
              video calls or demand money transfers for verification.
            </div>
          </div>
        </div>
      </WindowFrame>
    </div>
  );
}
