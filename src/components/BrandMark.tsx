import { useState } from "react";
import { ShieldCheck } from "lucide-react";

export function BrandMark({ onClick }: { onClick: () => void }) {
  const [imgError, setImgError] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="VajrAstra Kernel — go to Home"
      className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-0 px-1.5 py-0.5 rounded-md focus:outline-none focus-visible:ring-2"
    >
      {imgError ? (
        <ShieldCheck
          className="w-7 h-7 shrink-0"
          style={{ color: "var(--accent)" }}
          aria-hidden="true"
        />
      ) : (
        <img
          src="/logo-mark-64.png"
          alt="VajrAstra Kernel logo"
          width={28}
          height={28}
          decoding="async"
          onError={() => setImgError(true)}
          className="w-7 h-7 rounded-md shrink-0"
        />
      )}
      <span className="flex flex-col items-start leading-none">
        <span className="text-xs font-semibold tracking-tight">
          <span style={{ color: "var(--text)" }}>VajrAstra</span>{" "}
          <span className="hidden sm:inline" style={{ color: "var(--accent)" }}>
            Kernel
          </span>
        </span>
        <span
          className="hidden sm:inline mono text-[9px] tracking-wider"
          style={{ color: "var(--text-muted)" }}
        >
          AI SCAM SHIELD
        </span>
      </span>
    </button>
  );
}
