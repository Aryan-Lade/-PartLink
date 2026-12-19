# PartLink — Find the part. Restart the line.

Built for Junction 2027 · Official Hackathon of Advantage Vidarbha 2027 · Team Anonymous Coders

## Problem
A factory production line can stop completely because of one small part (bearing, sensor, belt, valve). Every hour of downtime costs money, delays orders, and idles workers. Very often the same part is sitting unused in a nearby factory's stores, with a local dealer, or in a repair shop a few km away—the buyer does not know it exists, and the holder does not know anyone needs it.

## Solution
PartLink connects factories, local dealers, and repair shops across MIDC Hingna, MIDC Butibori, MIHAN, and Kalmeshwar (Nagpur) so downtime is cut from days to hours:
- **Works with messy stock records**: CSV/Excel auto-column mapping, WhatsApp-style Hinglish chat parser, photo register OCR, and quick-add forms.
- **Urgency-first matching**: Ranks results by part match, estimated delivery time (ETA), seller trust score, stock freshness, and price.
- **Broadcast & escalation**: Alerts top sellers in waves with countdown timers; first to accept wins and reserves the part.
- **Live tracking & impact**: Real-time SSE updates, simulated rider dispatch, and downtime/rupee savings dashboard.

## Architecture
```mermaid
flowchart LR
  Client["React 18 + Vite + Tailwind\n(Junction 2027 Theme)"] -->|REST + SSE| API["Node 20 + Express\nMatching & Broadcast Engine"]
  API --> DB[("SQLite via Prisma")]
  API --> Bus["In-Memory EventBus (SSE)"]
  API --> Integrations["Mock Integrations\n(WhatsApp, Vision, Courier, GST)"]
```

## Matching Engine
Composite score (`0–100`) weighted by urgency (`LINE_DOWN`, `WITHIN_24H`, `PLANNED`):

```
score = 100 * (wM * match + wS * speed + wT * trust + wF * fresh + wP * price)
```

- **LINE_DOWN**: `match 0.35`, `speed 0.35`, `trust 0.15`, `fresh 0.13`, `price 0.02`
- **WITHIN_24H**: `match 0.35`, `speed 0.25`, `trust 0.18`, `fresh 0.12`, `price 0.10`
- **PLANNED**: `match 0.30`, `speed 0.10`, `trust 0.20`, `fresh 0.10`, `price 0.30`

## How to Run
```bash
npm install
npm run seed     # creates SQLite DB + demo data
npm run dev      # client on :5173, server on :4000
npm test         # runs Vitest unit tests
```

## Environment Variables
- `PORT` (default `4000`)
- `DATABASE_URL` (default `file:./dev.db`)
- `TIME_SCALE` (default `1`; set to `60` for 2-minute demo mode)

## Demo Script
Click **Run Demo** in the app to play the 2-minute scripted scenario: Sharma Auto Components (MIDC Hingna) has a `6205-2RS` bearing failure, PartLink searches 25 sellers, broadcasts to the top 3, Butibori factory accepts, a rider dispatches, and the line restarts—saving 41 hours (₹3.2 lakh).

## Limitations & Future Work
- WhatsApp, Vision OCR, Courier dispatch, and GST verification are mocked behind clean interfaces in `server/src/services/integrations/` with `// TODO` markers for production APIs.
- Persona switching is used in place of OTP authentication for the hackathon demo.

---
*Team Anonymous Coders · Advantage Vidarbha 2027*
