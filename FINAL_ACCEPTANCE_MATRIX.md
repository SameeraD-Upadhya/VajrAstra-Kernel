# Final Acceptance Matrix — VajrAstra Kernel

| Check | Measured Result | Status |
| --- | --- | --- |
| `npm run test:engine` | `29/29 PASS` (`TP=16 FP=0 TN=13 FN=0`, `Precision=1.000`, `Recall=1.000`, `F1=1.000`) | PASS |
| `npm run test:independent` | `>=25: TP=30 FP=0 TN=20 FN=0`, `>=50: TP=29 FP=0 TN=20 FN=1`, `Failing (0): none` | PASS |
| PII Redaction (`redactPII`) | `[PHONE]`, `[EMAIL]`, `[UPI_ID]`, `[PAN]`, `[ID/CARD]`, `[OTP]` verified | PASS |
| `npm run build` (`tsc && vite build`) | `0` TypeScript/Vite errors | PASS |
| `npm run verify:bundle` | `PASS: function loads and returns 200 -> {"status":200,"totalScore":78}` | PASS |
| Secret Scan (`dist/assets/*.js`) | `0` matches for `GEMINI_API_KEY` or `AIza` | PASS |
| Zero-SSRF (`api/` & `src/lib/analyzer/`) | `0` `fetch(` calls | PASS |
