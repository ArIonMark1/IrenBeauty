# Iren Beauty booking API

Node.js API for online booking on the Iren Beauty landing page. It is a separate package: the site on GitHub Pages stays static and calls this API over HTTPS.

Stack: Node.js ≥ 22.12, TypeScript, Express 5, Mongoose 9 (MongoDB Atlas), Zod 4, Luxon (Europe/Rome), Helmet, cors, express-rate-limit, Pino, node-cron. Tests: Vitest, Supertest, mongodb-memory-server. Already installed for later phases: grammy (Telegram), googleapis (Google Calendar), resend (email), ical-generator (`.ics`).

## Status

| Phase | What | State |
|---|---|---|
| 1 | Models, availability, pending requests, `services` / `availability` / `bookings` API, tests | done |
| 2 | Telegram bot: new-booking card, confirm / reject / reschedule / assign a procedure / cancel (only `MASTER_TELEGRAM_CHAT_ID`, signed callback data) | done |
| 3 | Google Calendar: busy time from the artist's calendar, one event per confirmed booking | done |
| 4 | Client emails (received, confirmed + `.ics`, rejected, rescheduled, procedure) in the client's language | done |
| 5 | Telegram reminder 24 h before a confirmed visit (`reminderSentAt`) | todo |
| 6 | Site form: service-aware calendar from the API, required date and time, consent checkbox, Privacy texts | done |
| 7 | Deployment (Atlas, Render or Railway, Telegram webhook) and a full test booking | deployed 2026-12-25, test booking pending |

## Commands

```powershell
npm install
npm run dev:memory   # API on http://localhost:3000 with a throwaway in-memory MongoDB, services seeded; no .env needed; prints a mongodb:// line for Compass / mongosh (port changes on every start)
npm run dev          # API against MONGODB_URI from .env, restarts on changes
npm run seed         # insert or update the six services in the database from .env
npm run google:auth  # one-time: get GOOGLE_REFRESH_TOKEN for the artist's calendar
npm run telegram:webhook              # point the bot at API_PUBLIC_URL/api/telegram/webhook (after deploy)
npm run telegram:webhook -- --delete  # remove the webhook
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
- Busy time: confirmed bookings, requests waiting for the artist, `BlockedPeriod` documents, and the artist's Google Calendar.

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
| `201 { ok, bookingId, status: "pending", startsAt }` | the time is held until the artist answers |
| `200 { ok: true }` | honeypot `website` filled in; nothing is stored |
| `400 invalid` / `invalid_json` | validation failed |
| `404 service_not_found` | unknown or inactive service |
| `409 slot_unavailable` | the schedule does not allow this date/time |
| `409 slot_taken` | someone else holds or booked any part of that time |
| `429 rate_limited` | more than 5 booking requests per 10 minutes from one IP |
| `502 notify_failed` | Telegram did not accept the card for the artist; the booking is dropped and the time released |

`POST /api/telegram/webhook`: Telegram updates for the bot. Requests without the right `X-Telegram-Bot-Api-Secret-Token` header get 401. Mounted only when the bot is configured.

## Telegram bot (phase 2)

Every new booking arrives in the artist's chat as a card: number, service, date and time, duration, name, phone, email, comment, site language. The buttons depend on the status:

| Status | Buttons |
|---|---|
| pending | Підтвердити · Відхилити · Перенести · Призначити процедуру |
| confirmed | Перенести · Скасувати · Призначити процедуру |
| rejected, expired, cancelled | none |

- **Confirm** claims the booking for 60 s (`processingUntil`, so a double tap runs once), checks the requested time is still ahead, then in one transaction sets `confirmed` and turns the locks permanent. A repeated tap answers "Уже підтверджено".
- **Reject** and **Cancel** ask "Відхилити заявку?" / "Скасувати запис?" first; then the status changes and the time is freed.
- **Reschedule** shows days with free time (9 per page, "Далі →"), then free start times for that day; the booking's own current time counts as free. The move happens in one transaction (old locks out, new locks in), so a taken time changes nothing. A pending booking that is moved becomes confirmed: the artist agreed the time with the client.
- **Assign a procedure** ("Призначити процедуру"; "Змінити процедуру" once it is one): treatment, duration (60 to 180 min, the usual one ticked), free day, free time. The same booking becomes that treatment, confirmed: the consultation time is freed, the calendar event moves and is renamed, the client gets an email. Nothing changes until the time is tapped.
- Requests never expire: a card stays active until the artist answers, and its time stays closed on the site. If the requested time has already passed, Confirm refuses and the artist can move the request, assign a procedure or reject it.
- Only `MASTER_TELEGRAM_CHAT_ID` may press buttons. Button data is `action:bookingId:extra:signature`, signed with HMAC-SHA256 using a key derived from `TELEGRAM_WEBHOOK_SECRET`; forged or edited data is refused.

### Setup

1. Create a bot with [@BotFather](https://t.me/BotFather) (`/newbot`) and put its token into `TELEGRAM_BOT_TOKEN`.
2. Generate `TELEGRAM_WEBHOOK_SECRET`: 32 or more characters from `A-Z a-z 0-9 _ -`, for example `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`.
3. Find the artist's chat id: run the bot (step 4), have the artist send `/id` to it, and put the number it answers into `MASTER_TELEGRAM_CHAT_ID`.
4. Locally: `npm run dev:memory` with these three variables in `.env` runs the bot with long polling, no HTTPS needed (this removes any webhook). In production: deploy, set `API_PUBLIC_URL`, then run `npm run telegram:webhook`.

## Google Calendar (phase 3)

The artist's calendar is the source of outside busy time (spec §8):

- An event she creates by hand blocks that time on the site. Events marked "Free", cancelled events and the event of the booking being moved are ignored; all-day events block the whole day.
- When she confirms a booking, the server checks the calendar once more, then creates one event: title `Client — Service`, description with phone, email, comment and the booking number, from the start of the visit to the end of the service **plus the 30-minute buffer**. The booking id is both the event id and a private property of the event, so a repeated tap or a retry cannot create a second event.
- Reschedule moves that event (or creates it for a pending booking); cancel deletes it. If the database then refuses the change, the calendar change is undone.
- If Google fails during confirm, reschedule or cancel, nothing is changed and the artist sees "Не вдалося звернутися до Google Calendar", so she can tap again. For clients, a Google failure only means the lists fall back to the database (confirm re-checks).
- Changing an event by hand in Google does not update the booking (spec §8): move bookings through the bot.

### Setup (once)

1. [Google Cloud Console](https://console.cloud.google.com/) → create a project → **APIs & Services → Library** → enable **Google Calendar API**.
2. **OAuth consent screen** (Google Auth platform): user type **External**; add the artist's Google account as a test user; then **Publish app** (status "In production"). An app left in "Testing" makes the refresh token expire after 7 days. Because only the artist uses it, Google's verification is not needed; she clicks "Advanced → continue" once.
3. **Credentials → Create credentials → OAuth client ID**, type **Desktop app**. Copy the client id and secret into `server/.env` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
4. Run `npm run google:auth`. Open the link it prints (the artist signs in with her Google account and allows access to her calendar events). The script prints `GOOGLE_REFRESH_TOKEN=…`; add it to `.env`.
5. Set `GOOGLE_CALENDAR_ID=primary` (her main calendar), or the id of another calendar of hers (Google Calendar → calendar settings → "Calendar ID").
6. Start the server: the log says `Google Calendar connected`. If it says the check failed, the token was revoked or expired: repeat step 4.

The four `GOOGLE_*` variables go together; with none of them the server runs without the calendar.

## Client emails (phase 4)

Clients get an email in the language they used on the site (spec §9), sent through Resend (`src/email/`):

| Email | When | Attachment |
|---|---|---|
| Request received (status: waiting for the artist) | the booking is created and the artist has the Telegram card | none |
| Booking confirmed (with duration and the artist's contacts) | the artist confirms | `.ics` |
| The time you chose is not available (link back to the site) | the artist rejects | none |
| Your booking has moved | the artist reschedules | updated `.ics` |
| Treatment booked | the artist assigns or changes a procedure | updated `.ics` |

- The `.ics` holds the procedure only, without the 30-minute buffer. Its UID is the booking id and SEQUENCE grows with each reschedule or assigned procedure, so calendar apps update the visit instead of adding a second one.
- No duplicates: each email is claimed in `booking.emails` under a key (kind + visit start, plus the number of the change for moves and procedures) before it is sent, and Resend gets the same key as its idempotency key. A repeated tap finds the email already claimed.
- Emails go out in the background, so Telegram buttons and the form do not wait for Resend. A failed email is retried every 5 minutes (node-cron), up to 5 attempts within 24 hours, and only while it still matches the booking: a "confirmed" email that failed before a reschedule is dropped, not sent late.
- Cancel sends no email (not in the spec).
- Service names come from `SERVICE_TITLES` and the contacts from `STUDIO` in `src/config/studio.ts`; keep both in step with the site's translations.

### Setup

1. Create an account at [resend.com](https://resend.com) and an API key (**API Keys → Create**, permission "Sending access"). Put it into `.env` as `EMAIL_PROVIDER_API_KEY`.
2. Set `EMAIL_FROM`, e.g. `IrenBeauty <booking@your-domain.it>`. The domain must be verified in Resend (**Domains → Add**, then the SPF and DKIM DNS records). Until there is a domain, `IrenBeauty <onboarding@resend.dev>` works, but Resend then delivers only to the address of the Resend account itself, which is enough for testing.
3. Start the server: the log says `Client emails via Resend enabled`. Both variables go together; without them clients get no emails and booking works as before.

## Handover to the artist

During development the Telegram bot, the Google Cloud project, the Google consent and the Resend account belong to the developer. Before go-live each one must end up under the artist's own account, so she can rotate keys and keep working without the developer. The code does not change; only the values and the account owners do. Never pass secrets in chat or commit them.

| Service | Where it lives | Handover |
|---|---|---|
| Telegram bot | @BotFather of whoever ran `/newbot` | The artist creates her own bot (or the developer creates it and she takes over the BotFather account), sends it `/start` and `/id`; the answer is her `MASTER_TELEGRAM_CHAT_ID`. Set a new `TELEGRAM_WEBHOOK_SECRET` (old card buttons stop working, so check that no booking is pending) and run `npm run telegram:webhook`. The old token is revoked with `/revoke`. |
| Google Calendar | Cloud project and OAuth client of the developer; the refresh token belongs to the account that consented | Run `npm run google:auth` while signed in **as the artist** (the refresh token is tied to her primary calendar, `GOOGLE_CALENDAR_ID=primary`). Make her an Owner of the Cloud project and rotate the client secret, then the developer leaves the project and removes the old grant at myaccount.google.com/permissions. |
| Resend | Account and API key of whoever registered | The artist takes the account over (her email, password, 2FA) and creates her own API key; the developer's key is deleted. A sender domain must belong to her (SPF and DKIM at her registrar). |
| API host and MongoDB Atlas | Created at deploy | Created under the artist's account before go-live; all variables above are entered in the host's settings. |

Until she has a domain, `EMAIL_FROM=IrenBeauty <onboarding@resend.dev>` delivers only to the email of the Resend account owner, so clients receive no mail. After the switch check the log lines `Google Calendar connected` and `Client emails via Resend enabled`, make one test booking (card in her Telegram, one event in her calendar, email at the test address), and confirm that an old card button answers with an error.

## How double booking is prevented

A booking occupies its service time plus the buffer. That time is cut into 30-minute chunks, and each chunk gets a `SlotLock` document. `SlotLock` has a unique index on `(calendarId, slotStartsAt)`. The booking and its locks are written in one transaction, so of two requests that touch the same chunk only one can commit; the other gets `409 slot_taken`.

A request holds its locks until the artist answers. Earlier versions expired them after 30 minutes; `removeLegacyHolds` clears those fields and the TTL index at every start.

## Logging and privacy

Pino logs never include the client's name, phone, email or comment (redacted paths, and request bodies are never logged). Secrets live only in environment variables.
