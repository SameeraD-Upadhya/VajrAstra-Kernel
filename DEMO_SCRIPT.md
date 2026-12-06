# VajrAstra Kernel — 3-Minute Judge Demo Script

**Total time:** 3:00

## 0:00–0:20 — The Problem
"Every day, Indians lose money to UPI collect scams, fake KYC expiry SMS, and digital-arrest calls. Existing tools just say 'this looks risky'—they don't explain *why* the scam works or *what to do* based on what the user already clicked."

## 0:20–1:10 — Live Demo A: Broken Trust Chain
- Click the **UPI Collect Refund** preset and hit **Analyze** (`⌘/Ctrl+Enter`).
- Point out the **Risk Banner** (`CRITICAL`, Critical Override active) and the **4-step Broken Trust Chain** revealing in sequence:
  - `01 Claimed Identity` -> merchant/refund lure
  - `02 Psychological Pressure` -> cashback urgency
  - `03 Requested Action` -> accept UPI collect & enter PIN
  - `04 Attack Objective` -> fund theft

## 1:10–1:50 — Action-Aware Playbook
- Toggle **"What have you already done?"** from `Received` -> `Shared Creds` -> `Sent Money`.
- Highlight: **zero network calls** (instant client-side state), urgent border pulse, `ACT NOW` banner, `1930` golden-hour helpline, and `cybercrime.gov.in`.
- Call out the India-specific rule: *UPI PIN is only for debiting, and NPCI discontinued P2P collect requests in Oct 2025.*

## 1:50–2:20 — One-Click PII-Redacted Incident Brief
- Click **Generate Incident Brief**.
- Show that phone numbers, emails, card/IDs, and OTPs are masked (`[PHONE]`, `[EMAIL]`, `[ID/CARD]`, `[OTP]`) and URLs are defanged (`hxxp` / `[.]`).
- Click **Copy brief** and **Download .txt**.

## 2:20–2:45 — Trust, Safety & Dual Theme
- Explain the architecture: **0–75 deterministic floor** + **0–25 bounded AI** (every AI point requires a verbatim quote), **6-second timeout fallback** (`AI OFFLINE — DETERMINISTIC RESULT`), **zero-SSRF** (URLs never fetched), and **stateless**.
- Toggle the **Dark / Light** theme pill in the top bar.

## 2:45–3:00 — Close & Roadmap
"VajrAstra Kernel strikes the scam before it strikes you. Next up: regional Indian languages, Android/WhatsApp share-target integration, and bank API partnerships."

---

## Backup Plan (If Wi-Fi / Gemini Fails)
- The deterministic engine runs with zero external dependencies; `/api/analyze` automatically returns `200 OK` with `aiStatus: "fallback"` and the full Trust Chain, Evidence Cards, Action Playbook, and Incident Brief still work.

## 5 Likely Judge Q&As
1. **Why not an LLM-only approach?**
   LLMs can be prompt-injected or hallucinate scores. Our deterministic engine owns the `0–75` floor and critical overrides; Gemini can only add `0–25` backed by verbatim quotes.
2. **How do you handle false positives?**
   We include a benign-context dampener (e.g., genuine bank OTPs with no link/request stay `<25`) and verify against legitimate `.edu.in`, Amazon, and calendar messages.
3. **What about user privacy?**
   Zero database, `Cache-Control: no-store`, and all PII (phones, emails, 12–16 digit IDs, OTPs) is masked before calling Gemini and inside the Incident Brief.
4. **How does it scale and what does it cost?**
   Stateless Vercel serverless functions + `gemini-3.5-flash-lite` with a 6s timeout; deterministic fallback ensures 100% uptime even under quota limits.
5. **What's next?**
   Regional language support (Hindi, Tamil, Telugu, Marathi), WhatsApp/SMS share-target, and bank/NPCI reporting integrations.
