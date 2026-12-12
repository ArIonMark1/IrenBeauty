# Iren Beauty booking API

Node.js API for online booking on the Iren Beauty landing page. It is a separate package: the site on GitHub Pages stays static and calls this API over HTTPS.

Stack: Node.js ≥ 22.12, TypeScript, Express 5, Mongoose 9 (MongoDB Atlas), Zod 4, Luxon (Europe/Rome), Helmet, cors, express-rate-limit, Pino, node-cron. Tests: Vitest, Supertest, mongodb-memory-server. Already installed for later phases: grammy (Telegram), googleapis (Google Calendar), resend (email), ical-generator (`.ics`).

## Status

| Phase | What | State |
|---|---|---|
| 1 | Models, availability, pending holds, `services` / `availability` / `bookings` API, tests | done |
| 2 | Telegram bot: new-booking card, confirm / reject / reschedule (only `MASTER_TELEGRAM_CHAT_ID`, signed callback data) | todo |
| 3 | Google Calendar: busy time from the artist's calendar, one event per confirmed booking | todo |
| 4 | Client emails (received, confirmed + `.ics`, rejected, rescheduled) in the client's language | todo |
| 5 | Telegram reminder 24 h before a confirmed visit (`reminderSentAt`) | todo |
| 6 | Site form: service-aware calendar from the API, required date and time, consent checkbox, Privacy texts | todo |
| 7 | Deployment (Atlas, Render or Railway, Telegram webhook) and a full test booking | todo |

## Commands

```powershell
npm install
npm run dev:memory   # API on http://localhost:3000 with a throwaway in-memory MongoDB, services seeded; no .env needed
npm run dev          # API against MONGODB_URI from .env, restarts on changes
npm run seed         # insert or update the six services in the database from .env
npm test             # Vitest (starts an in-memory MongoDB replica set; the first run downloads mongod)
npm run typecheck    # tsc --noEmit
npm run build        # compile to dist/
npm start            # run dist/index.js (production)
```

Copy `.env.example` to `.env` and fill it in. `.env` is git-ignored; on the host, set the same variables in its settings. Phase 1 needs `MONGODB_URI`, `MONGODB_DB` and `CLIENT_PUBLIC_URL` (site origins for CORS, comma-separated; `http://localhost:5173` is always allowed).

MongoDB must support transactions (any Atlas cluster does; a standalone local `mongod` does not, use `npm run dev:memory` locally).

## Scheduling rules (`src/config/schedule.ts`)

- Monday to Saturday; Sunday is closed. Europe/Rome, including the DST changes.
- Start times from 08:00 every 30 minutes. The service plus its 30-minute buffer must end by 18:00, so the last start is 16:00 for permanent makeup (90 + 30) and 16:30 for 60-minute services.
- Bookable from tomorrow up to 90 days ahead (same as the site's date picker).
- Busy time: confirmed bookings, live pending holds, `BlockedPeriod` documents, and (from phase 3) Google Calendar.

## API

All errors are `{ "ok": false, "error": "<code>" }`, without messages or stack traces.

`GET /api/health` → `{ ok, db }` (503 when the database is not connected).

`GET /api/services` → `{ ok, services: [{ id, key, name, durationMinutes, bufferMinutes }] }`. `key` is stable: `pmu`, `skincare`, `microneedling`, `body`, `acne`, `removal`, in the order of `services.items` on the site.

`GET /api/availability?serviceId=<id>&month=YYYY-MM` → `{ ok, timezone, serviceId, month, days: [{ date: "YYYY-MM-DD", slots: ["08:00", …] }] }`. Only days with at least one free start are listed.

`POST /api/bookings` with JSON:

```json
{ "serviceId": "…", "date": "2027-03-15", "time": "10:00", "clientName": "…", "phone": "+39 …",
  "email": "…", "comment": "optional", "consent": true, "locale": "uk | en | it", "website": "" }
```

| Answer | When |
|---|---|
| `201 { ok, bookingId, status: "pending", startsAt, holdExpiresAt }` | the time is held for `BOOKING_HOLD_MINUTES` (30) |
| `200 { ok: true }` | honeypot `website` filled in; nothing is stored |
| `400 invalid` / `invalid_json` | validation failed |
| `404 service_not_found` | unknown or inactive service |
| `409 slot_unavailable` | the schedule does not allow this date/time |
| `409 slot_taken` | someone else holds or booked any part of that time |
| `429 rate_limited` | more than 5 booking requests per 10 minutes from one IP |

## How double booking is prevented

A booking occupies its service time plus the buffer. That time is cut into 30-minute chunks, and each chunk gets a `SlotLock` document. `SlotLock` has a unique index on `(calendarId, slotStartsAt)`. The booking and its locks are written in one transaction, so of two requests that touch the same chunk only one can commit; the other gets `409 slot_taken`.

Pending locks carry `expiresAt`. An expired hold counts as free right away: availability ignores it, and a new booking for the same time expires the old one inside its transaction. A node-cron job (every minute) and MongoDB's TTL index only tidy up, so a sleeping host does not keep slots blocked.

## Logging and privacy

Pino logs never include the client's name, phone, email or comment (redacted paths, and request bodies are never logged). Secrets live only in environment variables.
