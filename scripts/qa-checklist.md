# VajrAstra Kernel — QA Audit Checklist

| # | Check | Status | Notes |
| --- | --- | --- | --- |
| 1 | Prompt injection | PASS | Deterministic score owns floor; `<message>` delimiters + `AiResponseSchema` + verbatim quote verification drop unverified quotes; markup stripped |
| 2 | AI-offline fallback | PASS | Missing key -> `aiStatus: "skipped"`; 6s `AbortController` timeout / error -> `aiStatus: "fallback"`, HTTP 200 |
| 3 | Benign false positives | PASS | `npm run test:engine` 11/11 PASS (5 scam >=50, 6 legit <25) |
| 4 | Contrast (dark & light) | PASS | Uses exact palette tokens via semantic aliases (`--bg`, `--surface`, `--text`, `--accent`, `--risk-*`) |
| 5 | Reduced motion & mobile | PASS | `@media (prefers-reduced-motion: reduce)` in `theme.css`; responsive grid stacks cleanly |
| 6 | Secret leak (`dist/`) | PASS | Zero matches for `GEMINI`, `AIza`, `process.env` in `dist/assets/*.js` |
| 7 | SSRF & privacy | PASS | Zero `fetch(` or `console.log(` in `api/` and `src/lib/analyzer/`; PII masked before Gemini & in brief |
| 8 | Keyboard & a11y | PASS | `⌘/Ctrl+Enter` submit, `role="radiogroup"` arrow keys, modal `Esc` + focus return, `DEBUG_` empty |
