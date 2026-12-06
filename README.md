<img src="public/logo-full-768.png" width="320" alt="VajrAstra Kernel — AI Scam Shield" />

# VajrAstra Kernel (AI Scam Shield)

**Getting Started:** Open `/` and click **Getting Started** (or launch `/analyzer` directly).

**Strike the scam before it strikes you.** VajrAstra Kernel is a stateless, zero-SSRF AI scam analyzer built for Indian digital payments and messaging threats (UPI collect scams, KYC expiry SMS, digital arrest scripts, fake courier customs, and WFH task lures). Instead of a black-box "risky" label, it decomposes every message into a 4-step **Broken Trust Chain** and gives an instant, action-aware **Response Playbook** plus a **PII-redacted Incident Brief** ready for `1930` / `cybercrime.gov.in`.

## Architecture

```text
Browser (React + Vite + Tailwind)
   │
   │  POST /api/analyze  { text }
   ▼
Vercel Node.js Serverless Function (api/analyze.ts)
   ├──► Deterministic Engine (0–75 pts + Critical Overrides >= 75)
   │      ├── extract.ts      (URLs, phones, emails, UPI IDs, amounts, OTPs, APKs)
   │      ├── urlInspector.ts (tldts + native URL; zero fetch/SSRF)
   │      ├── patterns.ts     (12 India-specific scam rule categories)
   │      ├── score.ts        (bounded floor + benign OTP dampener)
   │      └── trustChain.ts   (01 Identity -> 02 Pressure -> 03 Action -> 04 Objective)
   │
   ├──► PII Redaction (phones -> [PHONE], emails -> [EMAIL], cards -> [ID/CARD], OTP -> [OTP])
   │
   └──► Gemini Bounded Semantic Layer (0–25 pts, 6s AbortController timeout)
          └── Verified verbatim quotes only; automatic 200 OK fallback if offline/timeout
```

## Why Stateless & Zero-SSRF

- **Stateless:** No database, no user accounts, no message storage, and `Cache-Control: no-store` on `/api/analyze`.
- **Zero-SSRF:** User-submitted URLs are never fetched or resolved server-side; inspection is purely lexical via `tldts` and `new URL()`.
- **PII Masking:** 10-digit Indian phone numbers, emails, 12–16 digit card/ID numbers, and explicit OTP digits are masked before any Gemini API call and again inside the Incident Brief.

## Scoring Model

- **Deterministic Floor (`0–75` pts):** Rule hits + URL inspection flags.
- **Critical Overrides (`>= 75` pts):** Triggered automatically for OTP/PIN/CVV requests, remote-access app installs (`AnyDesk`, `TeamViewer`, `.apk`), digital-arrest + payment, UPI collect/"enter PIN to receive", or payment + secrecy.
- **Bounded AI (`0–25` pts):** Gemini adds `0–25` points only when justified by verbatim quotes present in the redacted message.

## India-Specific Rules Encoded

- **UPI PIN is debit-only:** You never enter a UPI PIN to receive money.
- **P2P UPI Collect Discontinued (Oct 2025):** NPCI discontinued peer-to-peer UPI collect requests; any individual collect request is flagged.
- **Helplines:** National Cyber Crime Helpline `1930` and `cybercrime.gov.in`.

## Local Development & Deploy

```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY (optional; works in deterministic fallback without it)
npm run test:engine          # 11/11 deterministic engine tests
npm run build                # tsc + vite build
npx vercel dev               # local full-stack dev (frontend + /api/analyze)
npx vercel --prod            # production deploy
```

## Limitations

VajrAstra Kernel uses deterministic heuristics and bounded AI analysis; it is a decision-support tool, not a guarantee of safety or legal advice. Always verify financial or legal claims through official bank or government channels.
