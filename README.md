<div align="center">

# PartLink — Find the part. Restart the line.

**Hyperlocal Emergency Industrial Spare-Parts Network for Vidarbha MIDC Clusters**

*Built for **Junction 2027** · Official Hackathon of **Advantage Vidarbha 2027** · **Team Anonymous Coders***

[![Live App](https://img.shields.io/badge/Live_Website-part--link--five.vercel.app-5A3BEF?style=for-the-badge&logo=vercel&logoColor=white)](https://part-link-five.vercel.app/)
[![Demo Video](https://img.shields.io/badge/Watch_Demo_Video-Google_Drive-0F9D58?style=for-the-badge&logo=googledrive&logoColor=white)](https://drive.google.com/drive/folders/1wkIIZAiMl23GpFOcPgceFNoFVmuMJhh4?usp=sharing)
[![Stack](https://img.shields.io/badge/Stack-React_18_%2B_Node_20_%2B_Prisma-0A0F1C?style=for-the-badge&logo=typescript&logoColor=5CE1FF)](#tech-stack--monorepo-structure)
[![Tests](https://img.shields.io/badge/Vitest-20%2F20_Passing-167A47?style=for-the-badge)](#how-to-run--verify)

<br />

<img src="docs/assets/banner-hook.jpg" alt="PartLink — Emergency 6205-2RS Bearing Rescue in MIDC Hingna" width="100%" />

<br />

> **Quick Links:**
> [Live Website](https://part-link-five.vercel.app/) ·
> [Demo Video (Google Drive)](https://drive.google.com/drive/folders/1wkIIZAiMl23GpFOcPgceFNoFVmuMJhh4?usp=sharing) ·
> [Architecture Docs](docs/ARCHITECTURE.md) ·
> [Pitch Script](docs/PITCH_SCRIPT.md)

</div>

---

## The Problem

In **MIDC Hingna**, a single **₹350 `6205-2RS` bearing** can halt an entire production line. Every hour of downtime costs **₹7,800+** in idle workers, missed dispatches, and machine restart overhead. Factories routinely wait **48 hours** for out-of-station distributors—when the exact part (or a cross-brand equivalent) is sitting unused **8 km away** in **Butibori**, a local dealer's rack, or a repair shop's spare bin.

**The buyer doesn't know it exists. The holder doesn't know anyone needs it.**

---

## The Solution & Pilot Snapshot

**PartLink** connects **factories**, **local dealers**, and **repair shops** across **MIDC Hingna, MIDC Butibori, MIHAN, and Kalmeshwar (Nagpur)**—cutting emergency downtime from **48 hours to under 2 hours**.

| Pilot Metric | Seeded / Live Benchmark |
| :--- | :--- |
| **MIDC Coverage** | **4 Clusters** — Hingna, Butibori, MIHAN & Kalmeshwar |
| **Active Suppliers** | **23 verified sellers** (Factories, Dealers & Repair Shops) |
| **Normalized Catalog** | **150 canonical parts** + cross-brand equivalence groups |
| **Messy Inventory Indexed** | **493 cleaned stock records** ingested from messy sources |
| **Downtime Reduction** | **48 hrs → < 2 hrs** average turnaround (`60+` matched requests) |
| **UI Modes & Languages** | **Light & Chrome Night (Dark)** themes · **English / हिन्दी (EN \| हिं)** |

<div align="center">
  <img src="docs/assets/screen-home-dark.png" alt="PartLink Overview Dashboard in Chrome Night Mode" width="100%" />
  <sub><i>PartLink Overview Dashboard in Chrome Night dark mode — featuring collapsible icon-rail sidebar, live cluster stats, and bilingual toggle.</i></sub>
</div>

---

## Core Capabilities

### 1. Messy-Data-Friendly Inventory Ingestion
Most SMEs in Vidarbha track stock on paper registers, unstructured Excel sheets, or WhatsApp messages—not ERPs. PartLink cleans noisy **English, Hinglish, and Devanagari** inputs automatically and indexes them instantly:
- **WhatsApp / Chat Parser**: Paste `"mere paas 6205 bearing 12 pieces hai"` or `"B-52 v belt 8 hai, 150 rs each"` → extracts part number, quantity, unit, and price.
- **CSV / Excel Auto-Mapper**: Handles missing columns, messy unit labels (`nos`, `dozen`, `box x 10`), and duplicates.
- **Photo Register OCR & Quick Add**: Rapidly digitizes handwritten store ledgers.

| Visual Pipeline | Live WhatsApp / Hinglish Parser |
| :---: | :---: |
| <img src="docs/assets/visual-ingest.jpg" alt="Messy Register & WhatsApp to Clean Inventory Cards" width="100%" /> | <img src="docs/assets/screen-inventory.png" alt="PartLink Inventory Chat Parser Screen" width="100%" /> |

---

### 2. Urgency-First Search & Cross-Brand Matching
On **Find a Part** (`/new-request`), buyers describe a broken part—or pick from **10 one-click example chips**—select urgency (`LINE_DOWN`, `WITHIN_24H`, `PLANNED`), and hit **Search the belt**.
- Searches across **23 sellers** and **493 messy stock items** within a 60 km radius.
- Matches exact part numbers, fuzzy text (`Fuse.js`), and **cross-brand equivalents** (e.g., `SKF 6205-2RS` ↔ `FAG 6205-2RSR` ↔ `NSK 6205DDU`).
- Protects factory privacy via `privateMode` (revealing exact identity only upon acceptance).

| Nagpur MIDC Radar Coverage | Ranked Search Results (`6205-2RS`) |
| :---: | :---: |
| <img src="docs/assets/visual-radar.jpg" alt="MIDC Nagpur Cluster Radar" width="100%" /> | <img src="docs/assets/screen-results.png" alt="Ranked Search Results for 6205-2RS" width="100%" /> |

---

### 3. Live Broadcast, First-to-Accept Lock & Tracking
To eliminate double-booking during urgent `LINE_DOWN` broadcasts:
- Alerts the **top 3 ranked suppliers** in waves with live countdown timers.
- **First seller to click `Accept` on Seller Desk (`/seller`) wins and atomically locks the part.**
- **Track (`/track`)** streams live Server-Sent Events (`SSE`) through a 7-step progress bar (`SEARCHING → BROADCAST → CONFIRMED → PICKED_UP → IN_TRANSIT → DELIVERED → LINE_RESTARTED`) with **Local Rider**, **Self Pickup**, or **Milk-Run** dispatch.

| Seller Desk — Incoming `LINE_DOWN` Alert | Live Track Stepper & Dispatch |
| :---: | :---: |
| <img src="docs/assets/screen-seller.png" alt="Seller Desk Accept Screen" width="100%" /> | <img src="docs/assets/screen-track.png" alt="Live Request Tracking Stepper" width="100%" /> |

<div align="center">
  <img src="docs/assets/visual-dispatch.jpg" alt="Express Local Rider Dispatch & Line Restart" width="85%" />
  <sub><i>Express local courier dispatch connecting supplier warehouses to halted assembly lines.</i></sub>
</div>

---

### 4. Impact Analytics & 4-Phase Scale Plan
- **Impact Dashboard (`/impact`)**: Tracks parts matched, average match time, downtime hours saved, total `₹` production loss prevented, and weekly demand-vs-supply charts powered by Recharts.
- **Scale Plan (`/scale`)**: 4-phase rollout starting with 10 anchor factories in MIDC Hingna, onboarding dealers/repair shops, and expanding across Butibori, MIHAN, and Kalmeshwar.

<div align="center">
  <img src="docs/assets/screen-impact.png" alt="PartLink Impact Dashboard & Weekly Growth Chart" width="90%" />
</div>

---

## Architecture & Real-Time Flow

```mermaid
flowchart LR
  Client["React 18 + Vite + Tailwind\n(Junction 2027 Design System)"] -->|REST + SSE| API["Node 20 + Express\nMatching, Auth & Broadcast Engine"]
  API --> DB[("SQLite via Prisma\n23 Sellers · 150 Parts · 493 Stock Items")]
  API --> Bus["In-Memory EventBus\nReal-Time SSE Updates"]
  API --> Integrations["Pluggable Integrations\n(WhatsApp · Vision OCR · Courier · GST)"]
```

```mermaid
sequenceDiagram
  participant Buyer as Buyer Factory (/new-request)
  participant Engine as Matching & Broadcast Engine
  participant Seller as Top 3 Sellers (/seller)
  participant Track as Live Tracker (/track)

  Buyer->>Engine: Submit LINE_DOWN request (6205-2RS, qty 2)
  Engine-->>Buyer: Ranked matches + auto-broadcast to Top 3
  Engine->>Seller: Alert Wave 1 offers
  Seller->>Engine: First seller clicks Accept
  Engine-->>Track: Atomic lock + SSE event (CONFIRMED)
  Buyer->>Track: Dispatch Local Rider -> Confirm Line Restarted
```

---

## Matching Engine Scoring

Every candidate gets a composite score (`0–100`) dynamically weighted by the buyer's urgency level:

$$\text{score} = 100 \times (w_M \cdot \text{match} + w_S \cdot \text{speed} + w_T \cdot \text{trust} + w_F \cdot \text{fresh} + w_P \cdot \text{price})$$

| Urgency Mode | `wM` (Match) | `wS` (Speed/ETA) | `wT` (Trust) | `wF` (Freshness) | `wP` (Price) | Optimization Goal |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **`LINE_DOWN` (SOS)** | `0.35` | **`0.35`** | `0.15` | `0.13` | `0.02` | Fastest possible restart |
| **`WITHIN_24H`** | `0.35` | `0.25` | `0.18` | `0.12` | `0.10` | Balanced speed, trust & match |
| **`PLANNED`** | `0.30` | `0.10` | `0.20` | `0.10` | **`0.30`** | Lowest cost & verified stock |

---

## Authentication, UX & Demo Credentials

- **Working Sign In & Registration (`/login`)**: Salted `scrypt` password hashing, timing-safe comparison, and 7-day DB-backed sessions (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`), with automatic `localStorage` fallback when deployed as a static frontend.
- **Collapsible Sidebar**: Persistent top-left minimize/expand toggle (`320px` ↔ `84px` icon rail) across desktop screens.
- **One-Click Demo Accounts** (password: `PartLink@2027`):
  - **Buyer (Sharma Auto Components)**: `sharma@partlink.demo`
  - **Seller (Butibori Precision Gears)**: `butibori@partlink.demo`

---

## Tech Stack & Monorepo Structure

```text
-PartLink/
├── client/          # React 18, Vite, Tailwind CSS, Zustand, React Query, Recharts, Leaflet
├── server/          # Node 20, Express, Prisma ORM (SQLite), Fuse.js, Zod, Vitest
├── shared/          # Shared TypeScript DTOs, Zod validation schemas, MIDC cluster constants
├── scripts/         # Dev runner (dev.mjs) and DB health diagnostic (doctor.mjs)
└── docs/            # Architecture, design system, coverage, pitch script & visual assets
```

---

## How to Run & Verify

### Prerequisites
- **Node.js** `>= 20` and **npm**

### Local Setup
```bash
# 1. Install workspace dependencies
npm install

# 2. Generate Prisma client, push SQLite schema & seed 493 sample items + demo users
$env:DATABASE_URL="file:./dev.db"   # Linux/macOS: export DATABASE_URL="file:./dev.db"
npm --workspace=@partlink/server run prisma:generate
npm --workspace=@partlink/server run prisma:push
npm run seed

# 3. Start full-stack dev servers (Client :5173 + API :4000)
npm run dev
```

### Run Verification Suite
```bash
npm run typecheck   # TypeScript check across shared, server & client
npm test            # Vitest suite (20/20 tests across normalize, matching, chatParser, seedSanity, auth)
npm run build       # Production Vite bundle + server compilation
npm run doctor      # Verify SQLite connectivity and seed counts
```

### Environment Variables
| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `4000` | Express API port |
| `DATABASE_URL` | `file:./dev.db` | SQLite connection string for Prisma |
| `TIME_SCALE` | `1` | Set to `60` for accelerated 2-minute demo mode |
| `VITE_API_URL` | `/api` | Optional external API base URL when hosting frontend separately |

---

## Demo Video & Documentation

- **Demo Video (Google Drive)**: [Watch Full Walkthrough & Visual Pitch](https://drive.google.com/drive/folders/1wkIIZAiMl23GpFOcPgceFNoFVmuMJhh4?usp=sharing)
- **Live Website**: [https://part-link-five.vercel.app/](https://part-link-five.vercel.app/)
- **In-App Guided Demo**: Click **Run 2-Min Demo** in the sidebar to replay the `6205-2RS` bearing rescue flow (`Sharma Auto Components` → `Butibori Precision Gears` → `41 hours / ₹3.2 lakh` saved).
- **Additional Docs**: [Architecture](docs/ARCHITECTURE.md) · [Solution](docs/SOLUTION.md) · [Design System](docs/DESIGN.md) · [Feature Audit](docs/FEATURE_AUDIT.md) · [Pitch Script](docs/PITCH_SCRIPT.md)

## Limitations & Future Work
- WhatsApp, Vision OCR, Courier dispatch, and GST verification are mocked behind clean interfaces in `server/src/services/integrations/` with `// TODO` markers for production APIs.
- Production deployment of `server/` with persistent Postgres/SQLite storage will enable live multi-user sync on `https://part-link-five.vercel.app/` via `VITE_API_URL`.

---

<div align="center">
  <strong>Team Anonymous Coders · Junction 2027 · Advantage Vidarbha 2027</strong>
</div>
