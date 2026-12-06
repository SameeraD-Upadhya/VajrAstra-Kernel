# Judge Defense — Q&A

1. **Why not an LLM-only approach?**
   LLMs can be prompt-injected or hallucinate scores. Our deterministic engine owns the `0–75` floor and critical overrides; Gemini can only add `0–25` backed by verbatim quotes.
2. **How do you prevent false positives on legitimate bank messages?**
   We use an `OFFICIAL_DOMAINS` allowlist (`hdfcbank.com`, `rbi.org.in`, `incometax.gov.in`, `.gov.in`, `.edu.in`), `brand.length >= 4` Levenshtein thresholds, and benign OTP/bank-alert dampeners (`12/12` benign/edge cases `<25`).
3. **How is user privacy protected?**
   Stateless architecture (no DB, `Cache-Control: no-store`), zero-SSRF (URLs never fetched), and 6-step `redactPII()` masking before Gemini and inside the Incident Brief.
4. **What happens if Gemini is down or slow?**
   A `6000ms` `AbortController` triggers an automatic `200 OK` deterministic fallback (`aiStatus: "fallback"`), and offline browsers use `runDeterministicAnalysis()`.
