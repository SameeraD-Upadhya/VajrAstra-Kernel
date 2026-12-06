# Real-World Data Source Register

- **Indian Scam & Advisory Patterns:** Modeled on public CERT-In (`CIAD-2024-0050` Digital Arrest / Escrow), RBI, NPCI (UPI PIN debit-only, Oct 2025 P2P collect discontinuation), and Chakshu / `1930` / `cybercrime.gov.in` guidance.
- **Official Domain Allowlist:** `BRAND_OFFICIAL_DOMAINS` covering SBI, HDFC, ICICI, Axis, Kotak, Paytm, PhonePe, India Post, UIDAI, Income Tax, EPFO, Parivahan, BESCOM, RBI, NPCI, Amazon, Flipkart, IRCTC, plus `.gov.in`, `.nic.in`, `.edu.in`.
- **Synthetic Benchmark Corpus (`datasets/`):** 1,000 seeded samples (`SEED=20261206`) across 10 categories and 8 languages (`dev`, `val`, `test`, `adversarial`), never imported by `src/`.
