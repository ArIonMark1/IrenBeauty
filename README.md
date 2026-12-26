# IrenBeauty

One-page landing site for Iryna, a beauty specialist in Portogruaro, Italy. It presents permanent makeup, skin care, microneedling and makeup services, and lets visitors book a consultation. The site is available in three languages: Ukrainian (`uk`), English (`en`) and Italian (`it`).

Live site: https://irenbeauty.it/

## Stack

- **Vite 8**, **React 19** with the **React Compiler** (`babel-plugin-react-compiler`), **TypeScript 6**.
- **ESLint** with `eslint-plugin-react-hooks` v7 (strict render-purity rules) and `react-refresh`.
- No UI kit and no slider library: every slider and effect is written by hand. New libraries are added only with the owner's consent; so far that is `@daypicker/react` (the booking calendar).
- Fonts are self-hosted through Fontsource (Cormorant Garamond, Jost, Great Vibes, Pinyon Script). Nothing is loaded from Google Fonts, and the Privacy Policy says so.
- Styling lives almost entirely in `src/App.css` (split into commented sections). Design tokens, base styles and the reduced-motion rules are in `src/index.css`. Tailwind is installed but barely used.
- Online booking is served by a separate Node.js API in `server/` (Express 5, MongoDB/Mongoose, Zod), built in phases from the booking spec. See [`server/README.md`](server/README.md).

## Getting started

```bash
npm install        # install dependencies
npm run dev        # dev server at http://localhost:5173
npm run build      # type check (tsc -b) + production build into dist/
npm run lint       # ESLint
npm run preview    # serve the built dist/
npm test           # Playwright tests: layout, behaviour, performance
npm run test:perf  # performance tests only
npm run photos     # rebuild the WebP photos from the JPEG sources
```

Automated tests live in `tests/` (Playwright, Chromium). They run against the production build at three viewport widths and in all three languages, and cover layout (overflow, footer columns, images, accessibility), behaviour (language, booking form and its date picker, privacy page, questions, treatments list and case photos) and performance (bundle budgets: 120 KB gzip for the entry chunk, 40 KB for each lazy chunk; FCP/LCP/CLS, initial load size, third-party requests, video pausing). Run `npx playwright install chromium` once if the browser is missing. Changes are also checked in the browser (dev server), with `npx tsc -b` and with ESLint.

## Deployment

Every push to `main` builds the site and publishes it to GitHub Pages through `.github/workflows/deploy.yml`.

- The custom domain `irenbeauty.it` is set in the repository under Settings > Pages; with an Actions deployment no `CNAME` file is needed. The site is served from the domain root, so `vite.config.ts` keeps the default `base`. Import assets through Vite.
- If a run fails with "No artifacts named github-pages were found" right after a successful upload, it is a transient GitHub issue. Use **Re-run jobs** on the run page.
- Pushing to `main` does **not** deploy the booking API (`server/`); it runs on its own host. See [Booking](#booking).

## Page structure

`src/App.tsx` renders the page from these blocks (`src/components/`), wrapped in `LanguageProvider` and `BookingProvider`:

| Block | File | Notes |
|---|---|---|
| Header | `Header.tsx` | Logo, navigation, IT / EN / UA switcher (`LanguageSwitcher.tsx`), booking button, burger menu on small screens |
| Hero | `Hero.tsx` | Headline, short description, consultation and WhatsApp buttons, portrait in an arch frame. Looping muted video behind it on screens wider than 767px |
| Needs | `Needs.tsx` | "Where would you like to start?": five questions (one open at a time), each leading to its treatment |
| Results | `Results.tsx` | Six treatments with photos. Nothing changes by itself; a click opens a row with details and a button that puts that topic into the form. On narrow screens the photo sits inside the open row |
| Cases | `Cases.tsx` | Three before/after examples as a slideshow (no autoplay) with a zoom dialog (`PhotoZoom.tsx`, shared with Certificates). `published: false` hides a case; optional facts are shown only when filled in |
| About | `About.tsx` | Photo, speciality line, first-person text in five paragraphs, consultation button, WhatsApp link |
| Certificates | `Certificates.tsx` | Five training certificates as equal cards in one row (up to 980px a swipeable deck, the same `Slider` as Reviews), zoom on click |
| Reviews | `Reviews.tsx` | Seven client messages as a deck of cards beside the artist's photo, no rating, no autoplay |
| Portfolio | `Portfolio.tsx` | "In the studio": a hand-made 3D coverflow of Instagram Reels (details below) |
| Process | `Process.tsx` | The first consultation in three cards, then `Prices.tsx` (`#prices`: consultation price from `src/config/prices.ts`, treatment durations) and the request button |
| FAQ | `Faq.tsx` | Eight questions, all closed at first; several can be open at once |
| Contact | `Contact.tsx` | Consultation request: topic, day and a free time from the booking API, contacts, message, consent |
| Footer | `Footer.tsx` | Logo, treatments (each opens its row), contacts, link to the Privacy Policy |

Other pieces:

- `components/PrivacyPage.tsx`: the Privacy Policy, shown at `#privacy` instead of the landing page. Routing is in `src/route.ts` (`useSyncExternalStore` on `hashchange`).
- `components/Accent.tsx`: builds section headings (plain lead text plus a calligraphic accent).
- One shared `IntersectionObserver` in `App.tsx` adds `.is-visible` to every element with `data-reveal`.

### Portfolio coverflow

`Portfolio.tsx` computes each card's position in `placement()` and passes it to CSS through `--x`, `--z` and `--rot`; the `.cf-*` rules in `App.css` draw the 3D transform. Navigation works by dragging (pointer events), clicking the transparent `.cf-hit` layer, the round arrows, the progress segments and the left / right arrow keys. The coverflow does not loop, so the arrow is disabled on the first and last card. Instagram iframes load only for the centre card and its neighbours.

The section background is a segment of `eyebrow_tatoo.mp4` played by `LoopVideo` with a cross-fade, tinted in black and white under a wine-coloured veil. Decoration (gold leaves, glass bubbles, gold dust on a canvas in `components/reels/GoldDust.tsx`) sits in `.reels-decor`. The gold colour variables are defined only on `.portfolio`.

## Content and translations

All text lives in `src/i18n/translations.ts`: the `Dict` type plus three dictionaries. Edit all three languages together; the type will not let you skip a key. The same file exports `CONTACTS` (phone, Instagram, Telegram, WhatsApp).

- Components read text through `useI18n()` (`src/i18n/context.ts`); `fill()` substitutes `{n}` placeholders.
- `LanguageProvider` remembers the language in `localStorage` (`irenbeauty-lang`), defaults to Italian, the primary language of the site, whatever the browser language is, and sets `<html lang>`, the page title and the meta description.
- Multi-line strings use `\n` for a line break and `\n\n` for a paragraph break.
- The site speaks in Irina's voice (first person) and addresses the client with "tu" in Italian.

| To change | Where |
|---|---|
| Any text | `src/i18n/translations.ts` (all three languages) |
| Phone and social links | `CONTACTS` in `translations.ts` |
| Reviews | `reviews.items` in `translations.ts` |
| Treatments (name, description, details) | `services.items` in `translations.ts`; used by Results, the form and the footer |
| Treatment photos | `shots` in `Results.tsx`, by service key |
| Before / after cases | `CASES` in `Cases.tsx` and `cases.items` in `translations.ts` |
| Consultation price | `src/config/prices.ts`, plus what it includes in `contact.priceApproved` |
| Certificates | `CERTIFICATES` in `Certificates.tsx` and `certificates.items` in `translations.ts` |
| Instagram Reels | `reelIds` in `Portfolio.tsx` plus captions in `portfolio.reels`, in the same order |
| Photo files | `SOURCES` in `scripts/photos.mjs` (photo name and its JPEG) |

To add or replace a photo, put the JPEG (about 1200px wide) in `img_beauty/` or `src/assets/`, list it in `scripts/photos.mjs`, run `npm run photos` and commit `src/assets/photos/`. Components show it with `<Photo name="..." sizes="..." />`, and the browser downloads the width that fits the screen.

## Booking

### The form on the site

The form talks to the booking API (`src/booking/api.ts`). Its address comes from `VITE_BOOKING_API` at build time: `.env.development` points `npm run dev` at `http://localhost:3000` (`npm run dev:memory` in `server/`). The published site gets the address from the repository variable `VITE_BOOKING_API` (Settings > Secrets and variables > Actions), which the deploy workflow passes to the build. The API runs on Render (`https://irenbeauty-api.onrender.com`, free instance: it sleeps when idle and the first request can fail while it wakes up).

- `src/booking/BookingProvider.tsx` keeps the selected service (an index into `services.items`). `SERVICE_KEYS` in `api.ts` maps that index to the API's service `key`, in the same order as `server/src/booking/serviceSeed.ts`.
- Service, date, time and the consent checkbox are required. The date button stays disabled until a service is chosen, because free times depend on its length. A date picked for one service is dropped when the service changes.
- The calendar (`DateTimeField.tsx` + lazy `BookingCalendar.tsx` on `@daypicker/react`) asks `GET /api/availability` month by month (`src/booking/useAvailability.ts`) and enables only days with free slots; the time select lists that day's free starts. Nothing is requested before the calendar is opened. A month is asked again after 60 seconds.
- `POST /api/bookings` sends `serviceId` (from `GET /api/services`, fetched once), `date`, `time`, `clientName`, `phone`, `email`, `comment`, `locale`, `consent` and the `website` honeypot (`.form-trap`, which humans leave empty). A 409 means the time was taken meanwhile: the form says so, clears the time and reloads that month.
- Tests answer the API themselves (`mockBookingApi` in `tests/fixtures.ts`); `playwright.config.ts` builds the site with `VITE_BOOKING_API=http://localhost:3999`, where nothing listens.

### Booking API (`server/`)

A separate Node.js package (its own `package.json`, not part of the Vite build), to be hosted on Render, Railway or similar, with MongoDB Atlas. Setup, commands, environment variables and endpoints are in [`server/README.md`](server/README.md).

Phase 1 is done: services, availability (Mon to Sat, starts 08:00 on a 30-minute grid, service plus 30-minute buffer must end by 18:00, from tomorrow up to 90 days ahead, Europe/Rome), pending bookings that hold their time for 30 minutes, and protection against double booking (one MongoDB lock per 30-minute chunk under a unique index, inside a transaction).

Phase 2 is done: every booking arrives in the artist's Telegram as a card with buttons to confirm, reject, reschedule or cancel.

Phase 3 is done: a manual event in the artist's Google Calendar blocks that time on the site, and a confirmed booking creates exactly one calendar event (moved on reschedule, deleted on cancel).

Phase 4 is done: the client gets emails through Resend in the language she used on the site (request received, booking confirmed with `.ics`, time not available, booking moved with an updated `.ics`), each sent once, with retries for failed sends.

The site form is connected to the API (see above).

Next phases: 24-hour reminders for the artist, deployment (with a verified sender domain in Resend).

Before go-live the Telegram bot, the Google consent and the Resend account must move from the developer to the artist; the steps are in [`server/README.md`](server/README.md#handover-to-the-artist).

## Design notes

- **Palette and tokens:** defined in `src/index.css` (`--primary`, `--bg`, `--on-dark`, fonts and so on).
- **Typography:** Cormorant Garamond for headings, Jost for body text, Pinyon Script / Great Vibes for calligraphic accents.
- **Spacing between blocks uses `padding` only.** `margin` is kept for resets and centring (a request from the client).
- **Container:** `--gutter` keeps the content in a 1280px column on very wide screens while section backgrounds run full width.
- **Breakpoints:** 1200px (header button hidden), 1160px (menu), 1180px, 980px (tablet and below, one-column Hero with the portrait first) and 640px (phone).
- **No gradient fills** on the Portfolio background; the client considers them cheap. The only gradient is the metallic shine on the gold leaves.
- **Motion:** `prefers-reduced-motion` is respected; background videos show their first frame only.

## Pitfalls

- **React Compiler and `eslint-plugin-react-hooks` v7:** do not call impure functions during render and do not call `setState` in an effect on mount (read `matchMedia` state with `useSyncExternalStore`).
- **`react-refresh`** requires component files to export only components, which is why the contexts sit in separate `.ts` files (`i18n/context.ts`, `booking/context.ts`).
- **List keys are indexes**, so switching the language does not remount elements.
- **Do not import the JPEG sources in components.** The site uses only the WebP files from `src/assets/photos/`, through `src/photos.ts`.
- **Instagram player:** `--crop-top` in `.reel-frame` hides the player header and `--zoom` removes its black bars. If Instagram changes the player, adjust these values. `scrolling="no"` on the iframe removes white bars.
- **SVG comments must not contain `--`**: XML treats it as an error and the image will not load. Every leaf must stay inside its `viewBox` or the tip gets clipped.
- **Do not bring Google Fonts back.** The Privacy Policy promises fonts are served from the site itself. Update the `privacy` texts in the translations if the site starts collecting new data (analytics, cookies, embedded services) or the booking route changes.

## TODO

1. **Booking:** the API is deployed; still to do are the 24-hour reminder, a paid always-on instance before real clients, and a Reply-To address for client emails.
   - **Live check:** assign a procedure to a request in Telegram, then cancel it and see that the calendar event disappears.
   - **Open owner decisions:** the spec sends no email when the artist cancels a confirmed booking; decide whether to add one.
2. **Before publishing:** the artist has to confirm the consultation price and length, treatment durations, consent for the case photos and for the permanent makeup photo in Treatments (the client's face is visible), review excerpts and names, and the portraits on the Beauty Study Space certificate, reel titles and the Italian texts.
3. **Case photos:** the removal photo shows the skin right after a session, and the microneedling collage has different light in its two halves. Replace them if better ones exist. The microneedling collage was only sharpened (both halves equally); a phone original would look better.
4. **Safari** has not been tested.
