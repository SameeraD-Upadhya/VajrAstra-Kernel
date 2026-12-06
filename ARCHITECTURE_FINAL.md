# Architecture Final — VajrAstra Kernel

```text
Browser (React + Vite + Tailwind)
  ├── / (LandingPage), /analyzer, /playbooks, /architecture, /offline
  └── POST /api/analyze { text }
        │
        ▼
Vercel Node.js Serverless Function (api/analyze.ts, maxDuration: 10)
  ├── Deterministic Engine (0–75 pts + Critical Overrides >= 75)
  │     ├── extract.ts      (URLs, phones, emails, UPI, PAN, OTP, APKs)
  │     ├── urlInspector.ts (tldts + OFFICIAL_DOMAINS; zero fetch/SSRF)
  │     ├── patterns.ts     (16 Indian scam rules, bucketed caps)
  │     ├── score.ts        (benign OTP/bank-alert dampeners)
  │     └── trustChain.ts   (01 Identity -> 02 Pressure -> 03 Action -> 04 Objective)
  ├── redactPII()           ([EMAIL], [UPI_ID], [PAN], [PHONE], [ID/CARD], [OTP])
  └── Gemini Semantic Layer (0–25 pts, 6s AbortController -> 200 OK fallback)
```
