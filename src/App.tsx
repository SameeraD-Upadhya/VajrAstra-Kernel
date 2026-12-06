export default function App() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div
        className="w-full max-w-lg rounded-lg border p-6"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <div className="flex items-center gap-2 mb-3">
          <span
            className="inline-block w-2.5 h-2.5 rounded-full led"
            style={{ backgroundColor: "var(--accent)" }}
          />
          <span className="mono text-xs uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
            VajrAstra Kernel
          </span>
        </div>
        <h1 className="text-xl font-semibold mb-2">
          Strike the scam before it strikes you.
        </h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Theme tokens active. Scaffold ready.
        </p>
      </div>
    </main>
  );
}
