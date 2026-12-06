# Deployment Guide — Vercel

## 1. Environment Variables
Set in Vercel Project Settings (or via CLI):
- `GEMINI_API_KEY`: Your Google AI Studio API key (server-side only, never `VITE_`-prefixed)
- `GEMINI_MODEL`: `gemini-3.5-flash-lite`

## 2. CLI Deployment
```bash
npx vercel env add GEMINI_API_KEY
npx vercel env add GEMINI_MODEL
npx vercel --prod
```

## 3. `vercel.json`
- `api/analyze.ts` configured with `maxDuration: 10`.
- SPA rewrite `/((?!api/).*)` -> `/index.html`.
