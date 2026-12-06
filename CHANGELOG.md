# Changelog

## Polish Round (2026-12-06)
- Added official VajrAstra Kernel brand assets (`public/favicon.ico`, `apple-touch-icon.png`, `logo-mark-*.png`, `og-image.png`, `site.webmanifest`, `robots.txt`).
- Added `BrandMark` in the sticky top bar and footer, per-route `document.title`, and scroll-to-top on route change.
- Added the `Getting Started` 4-step workflow and quick safety rules on `/` (`LandingPage.tsx`), and updated copy to `10-state`.
- Added `Retry-After: 60` on `429` in `api/analyze.ts` with automatic deterministic fallback in `App.tsx`, `AI_ENABLED=true` in `.env.example`, and tightened `vercel.json` SPA rewrite for static assets.
