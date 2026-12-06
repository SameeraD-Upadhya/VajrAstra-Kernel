import { useEffect } from "react";
import { WindowFrame } from "./WindowFrame";

const BOOT_LINES = [
  "[ OK ] Mounting deterministic rule engine (16 Indian scam vectors)...",
  "[ OK ] Initializing tldts lexical URL inspector (zero-SSRF)...",
  "[ OK ] Loading PII redaction pipeline ([EMAIL], [UPI_ID], [PAN], [PHONE], [OTP])...",
  "[ OK ] Binding Gemini bounded semantic layer (6s fallback)...",
];

export function LoadingScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      onDone();
      return;
    }
    const timer = setTimeout(onDone, 1000);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 cyber-grid"
      style={{ backgroundColor: "var(--bg)" }}
    >
      <div className="w-full max-w-xl">
        <WindowFrame path="vajrastra://kernel/boot">
          <div className="space-y-3">
            <div className="space-y-1 mono text-xs">
              {BOOT_LINES.map((line, i) => (
                <div
                  key={i}
                  className="anim-stagger"
                  style={
                    {
                      "--i": i,
                      color: "var(--text-muted)",
                    } as React.CSSProperties
                  }
                >
                  <span style={{ color: "var(--accent)" }}>
                    {line.slice(0, 6)}
                  </span>
                  {line.slice(6)}
                </div>
              ))}
            </div>
            <div
              className="h-1.5 w-full rounded-full overflow-hidden"
              style={{ backgroundColor: "var(--recess)" }}
            >
              <div
                className="h-full boot-bar-fill"
                style={{ backgroundColor: "var(--accent)" }}
              />
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onDone}
                className="mono text-[11px] px-2.5 py-1 rounded border"
                style={{
                  borderColor: "var(--border)",
                  color: "var(--text-muted)",
                }}
              >
                Skip boot sequence
              </button>
            </div>
          </div>
        </WindowFrame>
      </div>
    </div>
  );
}
