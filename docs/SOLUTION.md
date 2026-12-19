# PartLink — Problem to Feature Mapping

| Problem Statement | PartLink Feature |
|---|---|
| No fast, trusted way to find parts | Multi-stage matching engine (`normalize.ts`, `equivalents.ts`, `score.ts`) + trust score + `VERIFIED` / `LIKELY` / `UNCONFIRMED` badges |
| Paper / spreadsheet stock records | Messy-data-friendly ingestion: WhatsApp/Hinglish chat parser (`chatParser.ts`), OCR mock (`ocr.ts`), quick-add, and `cleaner.ts` quality flags |
| Urgency matters when a line is down | `LINE_DOWN` urgency weights, wave-based broadcast & escalation (`broadcast.ts`), reservation timer, and rider dispatch |
| Start small in one industrial area, then grow | `Scale.tsx` roadmap from MIDC Hingna Pilot (10 factories) to Nagpur belt (Butibori, MIHAN, Kalmeshwar) |
| Sellers cannot see local demand | Seller Desk incoming request cards + Impact dashboard demand vs. supply |
