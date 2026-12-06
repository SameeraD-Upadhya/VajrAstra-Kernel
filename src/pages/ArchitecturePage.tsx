import { WindowFrame } from "../components/WindowFrame";

export function ArchitecturePage() {
  return (
    <div className="space-y-4 py-4">
      <WindowFrame path="vajrastra://kernel/architecture">
        <div className="space-y-3">
          <h1 className="text-base font-semibold">
            System Architecture & Security Guarantees
          </h1>
          <pre
            className="mono text-[11px] leading-relaxed p-3 rounded-lg border overflow-x-auto"
            style={{
              backgroundColor: "var(--recess)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
          >{`Browser (React + Vite + Tailwind)
  └─► POST /api/analyze { text }
        ├─► Deterministic Engine (0–75 pts + Critical Overrides >= 75)
        │     ├─ extract.ts      (URLs, phones, emails, UPI, PAN, OTP, APKs)
        │     ├─ urlInspector.ts (tldts + official allowlist; zero fetch/SSRF)
        │     ├─ patterns.ts     (16 Indian scam rules, bucketed caps)
        │     └─ trustChain.ts   (01 Identity -> 02 Pressure -> 03 Action -> 04 Objective)
        ├─► PII Redaction ([EMAIL], [UPI_ID], [PAN], [PHONE], [ID/CARD], [OTP])
        └─► Gemini Bounded Semantic Layer (0–25 pts, 6s AbortController fallback)`}</pre>
        </div>
      </WindowFrame>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <WindowFrame path="vajrastra://security/zero-ssrf">
          <h2 className="text-sm font-semibold mb-1">Zero-SSRF & Stateless</h2>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            User-submitted URLs are never fetched or resolved server-side. No
            database, no user accounts, and Cache-Control: no-store on every
            analysis response.
          </p>
        </WindowFrame>
        <WindowFrame path="vajrastra://security/bounded-ai">
          <h2 className="text-sm font-semibold mb-1">
            Bounded AI + Quote Verification
          </h2>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Gemini can only add 0–25 points, and every point requires a verbatim
            quote present in the redacted input. Prompt injections cannot lower
            the deterministic floor.
          </p>
        </WindowFrame>
      </div>
    </div>
  );
}
