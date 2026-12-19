# PartLink v2 Coverage Checklist

| Requirement | File Path | Proof (Test / Manual) | Status |
|---|---|---|---|
| C1 messy data | `server/src/services/ingest/cleaner.ts` | `npm run seed` + `chatParser.test.ts` | ✅ |
| C2 urgency | `shared/src/constants.ts`, `server/src/services/matching/score.ts` | `matching.test.ts` | ✅ |
| C3 scale story | `client/src/pages/Scale.tsx` | Vite build | ⚠️ |
| 4 ingestion paths | `server/src/routes/inventory.ts` | `chatParser.test.ts` | ⚠️ |
| Cleaner report | `server/src/services/ingest/cleaner.ts` | `npm run seed` | ✅ |
| Catalog mapping | `server/src/services/ingest/cleaner.ts` | `npm run seed` | ✅ |
| Normalize rules | `server/src/services/matching/normalize.ts` | `normalize.test.ts` | ✅ |
| Synonyms >=120 | `server/src/services/matching/synonyms.ts` | `normalize.test.ts` | ⚠️ |
| Equivalents >=40 groups | `server/src/seed/catalog.ts` | `seedSanity.test.ts` | ✅ |
| 5 retrieval stages | `server/src/services/matching/retrieve.ts` | `matching.test.ts` | ⚠️ |
| Scoring + 3 weight sets | `server/src/services/matching/score.ts` | `matching.test.ts` | ✅ |
| Explain EN/HI | `server/src/services/matching/explain.ts` | `matching.test.ts` | ⚠️ |
| ETA modes | `server/src/services/eta.ts` | `npm run typecheck` | ⚠️ |
| Anonymisation | `server/src/services/matching/retrieve.ts` | `npm run typecheck` | ⚠️ |
| Broadcast waves | `server/src/services/broadcast.ts` | `npm run typecheck` | ⚠️ |
| Race-safe accept | `server/src/services/broadcast.ts` | `npm run typecheck` | ⚠️ |
| Call-me | `server/src/services/broadcast.ts` | `npm run typecheck` | ⚠️ |
| Reservation release | `server/src/services/broadcast.ts` | `npm run typecheck` | ⚠️ |
| SSE + polling fallback | `server/src/routes/events.ts`, `client/src/pages/Track.tsx` | `npm run typecheck` | ⚠️ |
| Delivery sim + moving marker | `server/src/routes/deliveries.ts` | `npm run typecheck` | ⚠️ |
| Rating + trust Bayesian | `server/src/services/trust.ts` | Pending Phase F | ❌ |
| GST mock | `server/src/services/integrations/gst.ts` | Pending Phase F | ❌ |
| Rate limit | `server/src/routes/requests.ts` | Pending Phase D | ❌ |
| Idle-stock | `server/src/routes/sellers.ts` | Pending Phase F | ❌ |
| Verification ping | `server/src/routes/inventory.ts` | `npm run typecheck` | ⚠️ |
| Impact dashboard + editable baseline | `server/src/routes/impact.ts`, `client/src/pages/Impact.tsx` | Pending Phase F | ❌ |
| Scale page | `client/src/pages/Scale.tsx` | Pending Phase G | ❌ |
| Demo mode (deterministic) | `server/src/routes/demo.ts` | Pending Phase G | ❌ |
| Every route in Section 4 | `client/src/App.tsx` | Pending Phase C/H | ⚠️ |
| Every endpoint in Section 6 | `server/src/index.ts` | Pending Phase D-G | ⚠️ |
| Every mock behind interface + TODO | `server/src/services/integrations/` | `whatsapp.ts`, `courier.ts`, `ocr.ts` | ⚠️ |
| Light/dark | `client/src/styles/theme.css` | Vite build | ✅ |
| Hindi | `client/src/i18n/hi.json` | Pending Phase H | ❌ |
| PWA | `client/vite.config.ts` | Pending Phase H | ❌ |
| A11y | `client/src/components/` | Pending Phase H | ❌ |
| 3 breakpoints | `client/src/` | Pending Phase C/H | ❌ |
| Seed sanity | `server/tests/seedSanity.test.ts` | `npm test` | ✅ |
| All tests | `server/tests/` | `npm test` | ✅ |
| npm run verify green | `package.json` | `npm run verify` | ❌ |
