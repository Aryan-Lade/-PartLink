# PartLink Architecture

```mermaid
flowchart TB
  UI["React 18 + Vite + Tailwind\n(Junction 2027 Design System)"] -->|REST + SSE| Express["Express API Server (:4000)"]
  Express --> Match["Matching Engine\n(normalize, equivalents, retrieve, score, explain)"]
  Express --> Broadcast["Broadcast & Escalation\n(waves, transactions, timers)"]
  Express --> Ingest["Ingestion Pipeline\n(cleaner, chatParser, ocr)"]
  Express --> Prisma["SQLite via Prisma"]
  Express --> SSE["EventBus -> /api/events"]
```

## Key Decisions
1. **SQLite via Prisma**: Zero-setup file DB (`dev.db`) for instant hackathon portability.
2. **In-memory EventBus + SSE**: Works cleanly over proxies without WebSocket upgrade issues.
3. **Mocked Integrations**: WhatsApp (`wa.me` deep links), OCR, Courier dispatch, and GSTIN validation live behind interfaces in `server/src/services/integrations/` with `// TODO` markers.
