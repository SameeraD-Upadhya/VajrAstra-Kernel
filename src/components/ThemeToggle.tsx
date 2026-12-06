import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "dark" | "light";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof document === "undefined") return "dark";
    const attr = document.documentElement.getAttribute("data-theme");
    return attr === "light" ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("vajrastra-theme", theme);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [theme]);

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-pressed={!isDark}
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      className="relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs mono cursor-pointer focus:outline-none focus-visible:ring-2"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border)",
        color: "var(--text)",
      }}
    >
      {isDark ? (
        <>
          <Moon className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
          <span>DARK</span>
        </>
      ) : (
        <>
          <Sun className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
          <span>LIGHT</span>
        </>
      )}
    </button>
  );
}
