# Scoring Model Design — Continuous Noisy-OR

- **Evidence Fusion:** `rawScore = Math.round(100 * (1 - weights.reduce((acc, w) => acc * (1 - w), 1)))` across rule weights (`0.12`–`0.78`), `brand_domain_mismatch` (`0.55`), and lexical URL weights (`min(0.85, points / 55)`).
- **Mitigating / Contradictory Evidence:** Official recognized domain (`0` flags), anti-sharing OTP warning, and standard bank alert format (`A/c XX1234`) apply multiplicative dampening (`×0.5` or `×0.35`) when no active compromise demand is present.
- **Bounded AI Adjustment:** Gemini adds `+0` to `+15` only when justified by verified verbatim quotes in `redactedInput`.
- **Measured Spread:** Legit OTP `0` (`low`), Weak single-cue `35` (`medium`), Bare phishing URL `92` (`critical`), Single OTP request `78` (`critical`), Multi-vector SBI + URL + OTP `99` (`critical`).
