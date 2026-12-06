# Deployment Guide — Vercel

## 1. Environment Variables
Set in Vercel Project Settings (or via CLI):
- `GEMINI_API_KEY`: Your Google AI Studio API key (server-side only, never `VITE_`-prefixed)
- `GEMINI_MODEL`: `gemini-3.5-flash-lite`

## 2. CLI Deployment
```powershell
git push origin main
npx vercel env add GEMINI_API_KEY
npx vercel env add GEMINI_MODEL   # enter: gemini-3.5-flash-lite
npx vercel --prod
```

## 3. `vercel.json`
- `api/analyze.ts` configured with `maxDuration: 10`.
- SPA rewrite `/((?!api/).*)` -> `/index.html`.

## 4. 6-Step Production Smoke Test Checklist
1. Open `/` — immediate first paint in Dark & Light themes, zero horizontal scroll at `375px` & `1440px`.
2. Click **UPI Collect Refund** preset -> `Analyze` -> `>= 75` `CRITICAL`, 4-step Trust Chain (`OBSERVED` / `INFERRED`).
3. Switch victim state (`Received` -> `Shared OTP/PIN` -> `Sent Money`) -> instant `ActionPlaybook` update with `ACT NOW`, `What NOT to do`, and `tel:1930`.
4. Click **Generate Incident Brief** -> verify `VA-YYYYMMDD-XXXX` Report ID, masked PII, defanged URLs (`hxxp` / `[.]`), Copy, `.txt` download, and Print.
5. Test **Legit Bank OTP** (`<= 24` `LOW`) and **Official HDFC URL** (`0` `LOW`, `RECOGNIZED OFFICIAL DOMAIN`).
6. Test `/offline` -> local deterministic scanner + `tel:1930` dialer.
