# Test & Validation Report

## Deterministic Engine Corpus (`npm run test:engine`)
- **Total Cases:** 26 (14 scams, 12 benign/edge)
- **Result:** `26/26 PASS`
- **Confusion Matrix:** `TP=14`, `FP=0`, `TN=12`, `FN=0`
- **Metrics:** `Precision=1.000`, `Recall=1.000`, `F1=1.000`
- **PII Redaction:** `PASS` (`[PHONE]`, `[EMAIL]`, `[UPI_ID]`, `[PAN]`, `[ID/CARD]`, `[OTP]`)

## Production Build (`npm run build`)
- `tsc && vite build`: **0 errors**
- Output: `dist/index.html`, `dist/assets/*.css`, `dist/assets/*.js`
- Secret scan on `dist/assets/*.js`: 0 matches for `GEMINI_API_KEY` or `AIza`.
