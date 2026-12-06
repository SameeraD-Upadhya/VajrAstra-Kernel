# Hackathon Requirement Matrix

| Requirement | Implementation | Status |
| --- | --- | --- |
| Stateless, zero-DB | No DB, no auth, `Cache-Control: no-store` | Verified |
| Zero-SSRF URL inspection | `tldts` + `new URL()` in `src/lib/analyzer/urlInspector.ts` | Verified |
| Deterministic floor + critical overrides | `0–75` pts + overrides `>=75` in `src/lib/analyzer/score.ts` | Verified |
| Bounded Gemini AI (`0–25` pts) | `src/lib/ai/explain.ts` + verbatim quote verification + 6s timeout | Verified |
| PII redaction | `redactPII()` in `src/lib/analyzer/extract.ts` | Verified |
| 4-step Broken Trust Chain | `src/lib/analyzer/trustChain.ts` + `TrustChainView.tsx` | Verified |
| 7-state Victim Playbook | `src/lib/analyzer/actions.ts` + `ActionPlaybook.tsx` | Verified |
| PII-redacted Incident Brief | `src/components/IncidentBriefModal.tsx` (Copy + `.txt`) | Verified |
| Offline local mode | `src/lib/analyzer/runLocal.ts` + `src/pages/OfflinePage.tsx` | Verified |
