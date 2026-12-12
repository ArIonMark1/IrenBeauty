# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

One-page landing site for a beauty artist (Portogruaro, Italy): Vite 8 + React 19 (with the React Compiler) + TypeScript 6, no UI kit and no slider library. The site has three languages: `uk` / `en` / `it`. Repository: github.com/ArIonMark1/IrenBeauty (branch `main`). Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`): https://arionmark1.github.io/IrenBeauty/. That is why `base` in `vite.config.ts` is `/IrenBeauty/` for builds; reference files through Vite imports, never through absolute `/...` paths.

## Working rules

- Answer the owner in Ukrainian. Write long instructions in English: this file, plans, prompts for subagents, and new or touched code comments. Site texts in `translations.ts` stay in their uk/en/it languages.
- Extra libraries may be installed during development only with the project owner's consent. Ask first, name the library and why. Approved so far: `@daypicker/react` (booking calendar). For `server/`: express, mongoose, zod, helmet, express-rate-limit, cors, grammy, googleapis, resend, ical-generator, node-cron, pino, luxon; dev: typescript, tsx, vitest, supertest, mongodb-memory-server, `@types/*`.

## Commands

```powershell
npm run dev        # dev server http://localhost:5173 (in .claude/launch.json: irenbeauty-dev, --strictPort)
npm run build      # tsc -b + vite build into dist/
npm run lint       # ESLint
npx tsc -b         # type check only
npx eslint src/components/Hero.tsx   # lint single files
```

```powershell
npm test           # Playwright: layout, behaviour, performance (builds the site and starts preview on :4173 itself)
npm run test:perf  # performance only (tests/performance.spec.ts)
```

Tests live in `tests/` (config `playwright.config.ts`, own `tsconfig.tests.json`) and run against the production build in Chromium at three widths (desktop 1440, tablet 820, mobile 390) and in three languages. `layout.spec.ts`: all blocks present, console errors, horizontal scroll, elements overflowing the viewport, footer, images and alt, accessibility. `behaviour.spec.ts`: language, booking form (including the date picker), Privacy, Results autoplay. `performance.spec.ts`: file budgets in `dist/` (entry JS chunk ≤ 120 KB gzip, every lazy chunk ≤ 40 KB, CSS ≤ 30 KB, photos ≤ 250 KB), FCP/LCP/CLS, first-load size, third-party requests, video pausing. External requests (Instagram) are blocked in tests; videos are blocked everywhere except performance. Playwright uses the already installed Chromium (revision 1255); if a newer `@playwright/test` needs another one, run `npx playwright install chromium`. After layout or code changes also check in the browser and with `tsc -b` + ESLint.

Booking API (separate package, run from `server/`):

```powershell
npm run dev:memory   # API on :3000 with in-memory MongoDB + seeded services, no .env needed
npm test             # Vitest + Supertest on an in-memory replica set
npm run typecheck    # tsc --noEmit (root ESLint ignores server/)
```

A Vite dev server may already be running on :5173 (the owner's); `--strictPort` then fails with "Found another Vite dev process". Reuse that server instead of starting a second one. After a new dependency the first page load triggers Vite's dependency optimisation and a full reload.

## Architecture

- `src/App.tsx` builds the page from blocks in `src/components/` (Header, Hero, Highlights, Results, About, Process, Portfolio, Reviews, Contact, Footer) under `LanguageProvider` and `BookingProvider`. One shared `IntersectionObserver` adds `.is-visible` to every element with `data-reveal`.
- **All texts** live in `src/i18n/translations.ts`: the `Dict` type plus three dictionaries. Edit all three languages at once; the type will not let you skip a key. `CONTACTS` (phone, Instagram, Telegram, WhatsApp) is there too. New fields go into the type and into all three dictionaries. Components read text through `useI18n()`; `fill()` substitutes `{n}` placeholders.
- Language: `LanguageProvider` reads `localStorage` (`irenbeauty-lang`), otherwise Italian (the main language of the site; the browser language is ignored); it sets `<html lang>`, `title` and `meta description`. The switcher (`LANGS` in `translations.ts`) reads IT / EN / UA left to right; the sliding thumb uses the index in `LANGS`.
- Multi-line texts are encoded as `\n` (line) and `\n\n` (paragraph); `Hero.tsx` splits `hero.text` into `<p>` and `<br />`.
- Section headings are built with `Accent` (`lead` in the regular font + `em` in Pinyon Script calligraphy). A tail after the accent (e.g. `about.titleTail`) is rendered separately, with no space before the comma.
- **Styles:** almost everything is in one `src/App.css` (sections under `/* ---------- ... ---------- */` comments); design tokens (`--primary`, `--bg`, `--on-dark`, fonts) and reduced-motion are in `src/index.css`. Tailwind is installed but barely used. Spacing between blocks uses only `padding`; `margin` is only for resets and centring (the client's request).
- **Sliders are hand-written.** `components/Slider.tsx` is used by the reviews (fade). `Portfolio.tsx` ("Procedures on video") has its own coverflow: `placement()` computes card positions and passes them to CSS variables `--x/--z/--rot`, and `App.css` (`.cf-*`) draws the 3D transform. Navigation: dragging (pointer events), clicking the transparent `.cf-hit`, round arrows ‹ ›, progress segments (`.reels-seg`), ← → keys. The coverflow does not loop, so the arrow is disabled on the edge cards. Instagram players (`iframe`) load only for the centre card and its neighbours, and only once the section is within 600px of the viewport (`embedsOn`; `loading="lazy"` did not work here, Chromium loaded the players immediately). `reelIds` in `Portfolio.tsx` must be in the same order as `portfolio.reels` in the translations.
- "Procedures on video" follows the client's reference screenshot, but **without light rays** (she asked to remove them).
  - Background: a segment of `eyebrow_tatoo.mp4` (`BG_SEGMENTS` 2.2–9.5 s, slowed down; the clip is a screen recording, and outside that range the Windows taskbar is in the frame), looped with a `BG_FADE` = 2 s cross-fade (matches the `transition` in `.reels-video`), black and white, tinted with `--primary-strong` (`mix-blend-mode: color`) under a wine-coloured veil.
  - Decoration in `.reels-decor`: blurred gold leaves (`assets/gold-sprig.svg` and `gold-sprig-2.svg`, 4 copies `.leaf-*`; every leaf must stay inside the viewBox or its tip gets clipped), glass bubbles `.bubble-*` (volume from inner shadows only, no gradients) and gold dust `components/reels/GoldDust.tsx`. The dust is a canvas with sprites that draws only while the block is visible.
  - Gold is defined only in this section: `--gold`, `--gold-deep`, `--gold-light` on `.portfolio`. The SVG colours are duplicated as hex.
  - No gradient background fills (the client finds them cheap). The only gradient left is the metallic sheen in the leaf.
  - The centre card has a glowing gold frame. Side cards are glass, with a blurred frame and a category caption; 2 are visible on each side (`VISIBLE_SIDE`).
  - `--zoom` in `.reel-frame` removes the Instagram player's black bars.
  - SVG comments must not contain `--`: XML treats it as an error and the image will not load.
- "Results that speak" (`Results.tsx`, list of services with photos): items switch automatically every `INTERVAL` ms, but only while `.results-stage` is in view (`IntersectionObserver`, threshold 0.3); hover, focus, click, a hidden tab and reduced-motion also pause it.
  - Photos are the `photos` array in `Results.tsx`, in the same order as `services.items`. All six are the client's real photos, no placeholders.
  - The frame is a 4:5 arch with `object-fit: cover`. Before/after collages have "before" on top, "after" below, with an 8 px white gap. Microneedling and body are composed directly at 960×1200, so nothing is cropped; acne and PMU removal are square.
  - The client's originals often have grey backgrounds, frames, skew and captions. Crop or straighten them before adding, never paint anything in. The top corners of the upper half of a collage are covered by the arch rounding, so captions there get lost.
  - The body photo looks AI-generated. The client has been told; if she sends a real one, replace it.
  - When checking in Playwright, select an item with `focus()`: mouse hover switches to the item under the cursor.
- The card next to the portrait in "About" (`.about-detail` in `About.tsx`): photo `master_at_work.jpg` and caption `about.detailCaption`.
- Background video (hero and "Procedures on video") is played by `components/LoopVideo.tsx`: two stacked `<video>` elements taking turns with a cross-fade (`fade`, must match the CSS `transition`), optionally in segments (`segments`, a constant array outside the component) and at `rate`. It plays only while the block is visible; with `prefers-reduced-motion` the first frame stays. The file does not load until the block is within `NEAR_MARGIN` (500px) of the viewport: the first video's `src` is set only then, and the second copy (for the cross-fade) only once the first is `canplay`, and never with reduced-motion. That is why the `loadedmetadata` handler sets the segment's start position. `performance.spec.ts` checks that videos from lower blocks and Instagram players do not load at start.
- Booking form: `booking/BookingProvider` holds the selected service. `booking/submitBooking.ts` sends JSON (`name`, `phone`, `email` (required), `service` always in Ukrainian, `date`, `time`, `message`, `lang` = site language, `website` = bot trap) to `BOOKING_URL` (still empty). The old Cloudflare Worker was removed; the form will be rewired to the booking API (`server/`) in its frontend phase, with `serviceId` from `GET /api/services`, slots from `GET /api/availability`, required date/time and a consent checkbox.
  - Preferred date & time (optional): `components/booking/DateTimeField.tsx` renders two form cells, "Preferred date" (a button that opens a calendar popover) and "Time" (a select, disabled until a date is chosen; first option "any time"). The calendar is `components/booking/BookingCalendar.tsx` on `@daypicker/react`, loaded with `React.lazy` only when the popover opens, so the library and its CSS are not in the first load. Locales `uk` / `it` / `en-GB` from `@daypicker/react/locale/*`, week starts on Monday. Escape and an outside click close the popover; the × button clears date and time.
  - Schedule constants live in `src/booking/schedule.ts`: `CLOSED_DAYS` (Sunday), slots 08:00–18:30 every 30 min (`TIME_SLOTS`), `MAX_DAYS_AHEAD` = 90. Bookable days start tomorrow. The payload has `date` as local `YYYY-MM-DD` (`toDateKey`, not `toISOString`, which shifts the day) and `time` as `HH:MM`, both empty strings when not chosen; `time` without `date` is invalid.
  - Email is required: `type="email"` + `required` in the form; the Privacy texts mention it.
  - `submitBooking` throws on any non-2xx answer, a network error or a 15 s timeout, and the form shows `contact.formError`, not "Thank you!".
  - The `website` field (`.form-trap`) is hidden from people and screen readers; the API answers 200 and stores nothing if it is filled in.
- Booking API `server/` (built in phases from the owner's spec `TZ_online_booking_uk.txt`; status table in `server/README.md`). Separate npm package (own `package.json`, lockfile, `tsconfig`), Node ≥ 22.12, ESM with `.js` import suffixes, Express 5, Mongoose 9, Zod 4, Luxon.
  - Phase 1 done: models `Service` (+ stable `key` matching the order of `services.items`), `Booking`, `SlotLock`, `BlockedPeriod`; `GET /api/services`, `GET /api/availability`, `POST /api/bookings`, `GET /api/health`.
  - Phase 2 done: Telegram bot in `server/src/telegram/` (grammy). New booking → card to `MASTER_TELEGRAM_CHAT_ID`; if Telegram refuses it the booking is expired (`notify_failed`) and the form gets 502. Buttons: pending → confirm / reject / reschedule, confirmed → reschedule / cancel; reject and cancel ask first; a moved pending booking becomes confirmed (owner's decisions). Actions live in `booking/actions.ts`, each conditional on the previous status. Callback data is HMAC-signed (key derived from `TELEGRAM_WEBHOOK_SECRET`, ≤ 64 bytes). Webhook `POST /api/telegram/webhook` checks the secret header; `dev:memory` uses long polling when the three TELEGRAM_* vars are in `.env`. Tests fake the Telegram API with a grammy transformer and `botInfo`.
  - Next: Google Calendar (hooks marked "Phase 3" in `actions.ts`), Resend emails + `.ics`, reminders, the site form, deploy.
  - Schedule in `server/src/config/schedule.ts`: Mon–Sat, starts from 08:00 every 30 min, service + 30 min buffer must end by 18:00, from tomorrow to 90 days, Europe/Rome. Build wall-clock times with `DateTime.fromObject` in the zone, never midnight + minutes (DST).
  - Double booking: one `SlotLock` per 30-minute chunk of service + buffer, unique index `(calendarId, slotStartsAt)`, written with the booking in one transaction (needs a replica set: Atlas, or `MongoMemoryReplSet` in tests and `dev:memory`). Duplicate key → `409 slot_taken`.
  - Pending holds expire after `BOOKING_HOLD_MINUTES` (30). Expiry is enforced at read time and inside the booking transaction; the cron job and TTL index only tidy up (a sleeping free host must not keep slots blocked).
  - Errors are always `{ ok: false, error: <code> }`, no stacks. Pino redacts name, phone, email and comment; never log request bodies.
  - Secrets only in env (`server/.env`, git-ignored; template `.env.example`). A push to `main` does not deploy the API.
- Hero up to and including 980px (`@media(max-width:980px)` block in `App.css`): the arch with the portrait on top (`order:-1`), below it the centred tagline, description and buttons; below 640px only more compact sizes. The directions block (`.hero-directions`) is plain text in a 2×2 grid, not links.
- Favicon: `public/favicon.svg`, linked in `index.html`.
- Fonts are local (Fontsource, imports of individual weights in `src/main.tsx`). Do not bring Google Fonts back: the Privacy Policy promises fonts load from the site itself.
- Privacy Policy: route `#privacy` (`src/route.ts`, `useSyncExternalStore` on `hashchange`); `App.tsx` renders `components/PrivacyPage.tsx` instead of the landing page; the link is in `.footer-bar`. Texts are in `privacy` in the translations (they mention name, phone and preferred date/time). If the site starts collecting new data (analytics, cookies, other embedded services) or the booking route changes, update these texts and the `updated` date.

## Skills

Three skills can be used in this project (through the Skill tool):

- `design-taste-frontend` (tasteskill): when building a new section, reworking or polishing an existing one, or reviewing how the page looks.
- `frontend-design:frontend-design`: design direction, typography, composition of new or reworked blocks.
- `humanizer:humanizer`: before writing new or changed texts into `src/i18n/translations.ts` (all three languages), `README.md` and the Privacy Policy texts, so they do not sound generated.

The client's requests and the rules in this file outrank skill advice: no gradient background fills, no light rays in "Procedures on video", local fonts only, spacing between blocks only with `padding`, no UI kits or slider libraries, and no new libraries without the owner's consent. If a skill suggests otherwise (shaders, new libraries, Google Fonts, stock photos), do not apply it without the user's consent. Humanizer does not touch facts, names, or the rule "the artist" instead of "Iryna" in paragraphs.

## Pitfalls

- React Compiler + `eslint-plugin-react-hooks` v7: do not call impure functions during render and do not `setState` in an effect on mount (read `matchMedia` state through `useSyncExternalStore`). `new Date()` is fine inside a `useState` lazy initializer (used in `BookingCalendar`).
- `react-refresh` requires component files to export only components, so contexts live in separate `.ts` files (`i18n/context.ts`, `booking/context.ts`).
- List keys are indexes, so switching the language does not remount elements.
- Photos are imported through Vite, even from outside `src` (`../../img_beauty/*.jpg`). Compress large photos to ~1200px; `performance.spec.ts` rejects photos over 250 KB.
  - There is no Python, sharp or canvas on the machine. Photos are processed in PowerShell with `System.Drawing` (crop, scale, JPEG quality 82–84). For perspective correction there is an `Add-Type` with C#: a homography from four corners. Node is available for small scripts.
  - In PowerShell scripts do not name functions `Diff` or other aliases (`diff` is `Compare-Object`). `[Math]::Min(1, x)` picks the integer overload, so write `[double]`.
- The Instagram player's height/crop is controlled by `--crop-top` in `.reel-frame`; `scrolling="no"` on the iframe removes white bars.
- The artist's name ("Ірина") in running text was replaced with "майстер" (EN: the artist, IT: la specialista). The name stays in the signature, photo alt texts, the "Про Ірину" menu item, reviews and the meta description.
- `README.md` is in English, reflects the current state and has an up-to-date TODO list (booking API phases and `BOOKING_URL`, reviews, Reels 1 and 4 identical, Safari). After big changes update it together with this file.
- `BOOKING_URL` in `booking/submitBooking.ts` is still empty (the booking API is not deployed yet), so the form on the site shows an error. Do not invent an address; it comes from the deploy phase.
- A deploy failure "No artifacts named github-pages were found" right after a successful Upload artifact is a transient GitHub problem; fix it with `gh run rerun <id>` and do not touch the code.
- The design artifact (Design canvas on claude.ai, "Iren Beauty — дизайн лендінгу") is kept separately from the code and updated by hand.
