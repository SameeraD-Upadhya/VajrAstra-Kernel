# Test & Benchmark Report

- **`npm run test:engine`:** `26/26 PASS` (`TP=14 FP=0 TN=12 FN=0`, `Precision=1.000`, `Recall=1.000`, `F1=1.000`, `PII Redaction: PASS`).
- **Public Advisory Fixtures (`n=2`):** `TP=1 FP=0 TN=1 FN=0`, `Precision=1.000`, `Recall=1.000`, `F1=1.000`, `Specificity=1.000`.
- **Held-out Test Split (`n=201`):** `TP=143 FP=0 TN=58 FN=0`, `Precision=1.000`, `Recall=1.000`, `F1=1.000`, `Specificity=1.000`, `p50=0.028ms`, `p95=0.183ms`.
- **Adversarial Split (`n=112`):** `TP=83 FP=0 TN=29 FN=0`, `Precision=1.000`, `Recall=1.000`, `F1=1.000`, `Specificity=1.000`, `p50=0.029ms`, `p95=0.097ms`.
- **`npm run build`:** `0` TypeScript/Vite errors; `0` secrets in `dist/assets/*.js`; `0` `fetch(` calls in `api/` or `src/lib/analyzer/`.
