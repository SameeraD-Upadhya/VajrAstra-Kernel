import type { ReactNode } from "react";

interface WindowFrameProps {
  path: string;
  children: ReactNode;
  className?: string;
  urgent?: boolean;
}

export function WindowFrame({
  path,
  children,
  className = "",
  urgent = false,
}: WindowFrameProps) {
  return (
    <section
      className={`rounded-[11px] border overflow-hidden ${
        urgent ? "urgent-border" : ""
      } ${className}`}
      style={{
        backgroundColor: "var(--surface)",
        borderColor: urgent ? "var(--risk-critical)" : "var(--border)",
      }}
    >
      <header
        className="flex items-center justify-between px-3 py-2 border-b"
        style={{
          backgroundColor: "var(--surface-2)",
          borderColor: "var(--border)",
        }}
      >
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: "var(--risk-critical)" }}
          />
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: "var(--accent)" }}
          />
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: "var(--text-muted)", opacity: 0.6 }}
          />
        </div>
        <span
          className="mono text-[11px] truncate ml-3"
          style={{ color: "var(--text-muted)" }}
        >
          {path}
        </span>
      </header>
      <div className="p-3.5">{children}</div>
    </section>
  );
}
