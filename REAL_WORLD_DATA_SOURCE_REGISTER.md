# Real-World Data Source Register

- **Indian Scam & Advisory Patterns:** Modeled on public CERT-In advisory on digital arrest (27 October 2024), RBI, NPCI (UPI PIN debit-only, Oct 2025 P2P collect discontinuation), and Chakshu / `1930` / `cybercrime.gov.in` guidance.
- **Official Domain Allowlist:** `BRAND_OFFICIAL_DOMAINS` covering SBI, HDFC, ICICI, Axis, Kotak, Paytm, PhonePe, India Post, UIDAI, Income Tax, EPFO, Parivahan, BESCOM, RBI, NPCI, Amazon, Flipkart, IRCTC, PayPal, Netflix, Microsoft, Google, Apple, USPS, FedEx, DHL, UPS, WhatsApp, Instagram, Facebook, plus `.gov.in`, `.nic.in`, `.edu.in`.
- **Synthetic Benchmark Corpus (`datasets/`):** 1,500 template-generated samples (`SEED=20261206`) across 15 categories and 8 languages (`dev`, `val`, `test`, `adversarial`). `public/datasets/test.json` is served for the Random Dataset Sample demo button.
