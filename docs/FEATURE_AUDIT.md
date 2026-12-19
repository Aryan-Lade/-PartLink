# PartLink — Feature & Interactive Element Audit

## Baseline Check Results (Phase 1)
- `tsc --noEmit` (`shared`, `server`, `client`): **PASS**
- `vitest`: **15/17 PASS** (`seedSanity.test.ts` failed without `DATABASE_URL` env var)
- `doctor.mjs`: **FAIL** (`DATABASE_URL` not loaded in `doctor.mjs`)

## Interactive Element Inventory

| # | Page/Component | Element Label | Expected Behaviour | Backend Endpoint | Status | Proof | Fix Commit |
|---|---|---|---|---|---|---|---|
| 1 | `AppShell` | `← All Clusters` | Open area-switcher modal | — | UNVERIFIED | — | — |
| 2 | `AppShell` | Sidebar Nav (7 links) | Navigate to each route | — | UNVERIFIED | — | — |
| 3 | `AppShell` | `Run 2-Min Demo` | Start scripted demo | `/api/demo/start` | FAIL | No demo route/driver yet | — |
| 4 | `AppShell` | `Bell` icon | Open notifications popover | — | FAIL | Dead button | — |
| 5 | `AppShell` | `Moon/Sun` icon | Toggle light/dark theme | — | UNVERIFIED | — | — |
| 6 | `AppShell` | `EN \| हिं` toggle | Switch language EN/HI + persist | — | FAIL | i18n not initialized | — |
| 7 | `AppShell` | Persona `<select>` | Replace with real Auth session | `/api/auth/me` | FAIL | No auth yet | — |
| 8 | `AppShell` | `HelpBubble` | Open FAQ drawer | — | UNVERIFIED | — | — |
| 9 | `AppShell` | Mobile Bottom Nav + SOS | Navigate / open `/new-request` | — | UNVERIFIED | — | — |
| 10 | `Home` | `Find the part` / `SOS` | Navigate to `/new-request` | — | UNVERIFIED | — | — |
| 11 | `Home` | 4 KPI Cards | Show real DB stats | `/api/stats/home` | FAIL | Hard-coded `23`, `331`, `38 MIN` | — |
| 12 | `Home` | `Upload stock list` | Navigate to `/inventory` | — | UNVERIFIED | — | — |
| 13 | `Home` | `Run Demo` | Start demo | `/api/demo/start` | FAIL | No demo driver | — |
| 14 | `NewRequest` | Form inputs + `Search the belt` | Validate & `POST /api/requests` | `POST /api/requests` | FAIL | Navigates to `/results` with query params only | — |
| 15 | `Results` | Filter tabs (`ALL`, `FACTORY`, etc.) | Filter results | — | UNVERIFIED | — | — |
| 16 | `Results` | `Request top 3 now` | Broadcast wave 1 | `POST /api/requests/:id/broadcast` | FAIL | Button has no `onClick` handler | — |
| 17 | `Track` | Delivery mode buttons | Dispatch rider/pickup | `POST /api/deliveries/dispatch` | UNVERIFIED | — | — |
| 18 | `Track` | `Confirm Line Restarted` | Mark `LINE_RESTARTED` | `POST /api/requests/:id/restart` | UNVERIFIED | — | — |
| 19 | `SellerDashboard` | `Accept` / `Call me` / `Don't have it` | Respond to offer | `POST /api/offers/:id/respond` | UNVERIFIED | — | — |
| 20 | `Inventory` | `Parse Message` / `Add to stock` | Parse & save chat | `POST /api/inventory/chat-*` | UNVERIFIED | — | — |
| 21 | `Inventory` | `Save to Stock` (Quick Add) | Save quick item | `POST /api/inventory/quick-add` | UNVERIFIED | — | — |
| 22 | `Inventory` | `Verify now` | Verify item | `POST /api/inventory/:id/verify` | UNVERIFIED | — | — |

## Findings Summary
1. **Dead handlers**: `AppShell` Bell icon, `Results` "Request top 3 now" CTA, `Styleguide` buttons.
2. **Hard-coded data**: `Home.tsx` KPIs (`23`, `331`, `38 MIN`, `00:38:00`) are hard-coded instead of fetched from DB.
3. **Missing features**: `i18n` (`en.json`/`hi.json` not wired), Authentication (`/login`, `/register`, `/profile`, `/api/auth/*`), `Demo` (`/api/demo/*`), `CSV Upload` UI.
