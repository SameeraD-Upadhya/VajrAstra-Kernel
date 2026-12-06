# Scoring Model Design — Continuous Noisy-OR

- **Evidence Fusion:** `rawScore = Math.round(100 * (1 - weights.reduce((acc, w) => acc * (1 - w), 1)))` (`0–100`) across rule weights (`0.12`–`0.78`), `brand_domain_mismatch` (`0.55`), and lexical URL weights (`min(0.82, points / 34)`).
- **Mitigating / Contradictory Evidence:** Official recognized domain (`0` flags), anti-sharing OTP warning, educational/awareness framing, and standard bank alert format (`A/c XX1234`) apply multiplicative dampening when no active compromise demand is present.
- **Bounded AI Adjustment:** Gemini adds `+0` to `+15` only when justified by verified verbatim quotes in `redactedInput`, with an escalation floor of `>=25` when `aiStatus === "ok"`, `semanticScore >= 10`, and `quotes.length >= 2`.
