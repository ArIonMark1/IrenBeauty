# IrenBeauty

One-page site for Iryna, a beauty specialist in Portogruaro, Italy. It presents permanent makeup, skin care, microneedling, pigmentation and acne care, body treatments and removal of permanent makeup, and lets visitors request a consultation online. The site is available in Italian (`it`, the default), English (`en`) and Ukrainian (`uk`).

Live site: https://irenbeauty.it/

## How it fits together

| Part | Where it runs |
|---|---|
| Site (this folder) | GitHub Pages, custom domain `irenbeauty.it` (registered at register.it) |
| Booking API (`server/`) | Render web service, https://irenbeauty-api.onrender.com |
| Database | MongoDB Atlas |
| Requests to the artist | Telegram bot |
| Busy time and confirmed visits | the artist's Google Calendar |
| Emails to clients | Resend, sent from `booking@irenbeauty.it` |

A visitor picks a free time and sends the form. The artist gets a card in Telegram and confirms, rejects, moves it or turns the consultation into a treatment. A confirmed visit appears in her calendar, and the client gets an email.

## Stack

- **Vite 8**, **React 19** with the **React Compiler** (`babel-plugin-react-compiler`), **TypeScript 6**.
- **ESLint** with `eslint-plugin-react-hooks` v7 (strict render-purity rules) and `react-refresh`.
- No UI kit and no slider library: every slider and effect is written by hand. New libraries are added only with the owner's consent. The booking calendar uses `@daypicker/react`.
- Fonts are self-hosted through Fontsource (Cormorant Garamond, Jost, Pinyon Script, Great Vibes). Nothing is loaded from Google Fonts, and the Privacy Policy says so.
- Styling lives almost entirely in `src/App.css` (split into commented sections). Design tokens, base styles and the reduced-motion rules are in `src/index.css`. Tailwind is installed but barely used.
- The API is a separate Node.js package: Express 5, MongoDB/Mongoose, Zod. See [`server/README.md`](server/README.md).

## Getting started

```bash
npm install        # install dependencies
npm run dev        # dev server at http://localhost:5173
npm run build      # type check (tsc -b) + production build into dist/
npm run lint       # ESLint
npm run preview    # serve the built dist/
npm test           # Playwright tests: layout, behaviour, performance (about 11 minutes)
npm run test:perf  # performance tests only
npm run photos     # rebuild the WebP photos from the JPEG sources
```

For a working booking form in development, start the API too (Node.js 22.12 or newer):

```bash
cd server
npm install
npm run dev:memory # API on http://localhost:3000 with a throwaway in-memory database
```

> **Care with `server/.env`:** if it holds the production values, `dev:memory` talks to the real Telegram bot and calendar, and it removes the production webhook (restore it with `npm run telegram:webhook`). For local tests leave the `TELEGRAM_*` and `GOOGLE_*` variables empty.

`.claude/launch.json` has a second dev server configuration (`irenbeauty-dev-check`, port 5174) that talks to an API on port 3001.

## Tests

Automated tests live in `tests/` (Playwright, Chromium). They run against the production build at three viewport widths and in all three languages:

- layout: overflow, footer columns, images and the loaded photo size, accessibility;
- behaviour: language, booking form and its date picker (against a mocked API), privacy page, questions, treatments list and case photos;
- performance: 120 KB gzip for the entry chunk, 40 KB for each lazy chunk, budgets for CSS and photos, FCP/LCP/CLS, first-load size, third-party requests, video pausing.

Run `npx playwright install chromium` once if the browser is missing. Vite will not start a second preview, so stop any other `vite preview` first. The API has its own tests: `npm test` and `npm run typecheck` in `server/`.

## Deployment

- **Site:** every push to `main` builds it and publishes it to GitHub Pages through `.github/workflows/deploy.yml`.
- **API:** Render also deploys `server/` on a push to `main`. It installs with npm 10, so after changing server dependencies check `npx npm@10 ci`.
- The custom domain is set in the repository under Settings > Pages; with an Actions deployment no `CNAME` file is needed. The site is served from the domain root, so `vite.config.ts` keeps the default `base`. Import assets through Vite.
- The site gets the API address from the repository variable `VITE_BOOKING_API` (Settings > Secrets and variables > Actions) at build time.
- If a run fails with "No artifacts named github-pages were found" right after a successful upload, it is a transient GitHub issue. Use **Re-run jobs** on the run page.
- Secrets live only in `server/.env` (git-ignored) and in Render's settings.

## Page structure

`src/App.tsx` renders the page from these blocks (`src/components/`), wrapped in `LanguageProvider` and `BookingProvider`:

| Block | File | Notes |
|---|---|---|
| Header | `Header.tsx` | Logo, navigation, IT / EN / UA switcher (`LanguageSwitcher.tsx`), booking button, burger menu on small screens |
| Hero | `Hero.tsx` | Headline, short description, consultation and WhatsApp buttons, portrait in an arch. Looping muted video behind it on screens wider than 767px |
| Needs | `Needs.tsx` | "Where to start with your care?": five questions, one open at a time. The first describes the approach in numbered steps; answers lead to a treatment |
| Results | `Results.tsx` | Six treatments with photos. Nothing changes by itself; a click opens a row with details and a button that puts that topic into the form. On narrow screens the photo sits inside the open row |
| Cases | `Cases.tsx` | "My work": three before/after examples with captions, a slideshow without autoplay and a zoom dialog (`PhotoZoom.tsx`, shared with Certificates). `published: false` hides a case |
| About | `About.tsx` | Photos, speciality line, first-person text in five paragraphs, consultation button, WhatsApp link |
| Certificates | `Certificates.tsx` | Five training certificates as equal cards (up to 980px a swipeable deck), zoom on click |
| Reviews | `Reviews.tsx` | Seven client messages as a deck of cards beside the artist's photo, no rating, no autoplay |
| Portfolio | `Portfolio.tsx` | "In the studio": a hand-made 3D coverflow of Instagram Reels (details below) |
| Process | `Process.tsx` | The first consultation in three cards, then `Prices.tsx` (`#prices`: consultation price and treatment durations) |
| FAQ | `Faq.tsx` | Eight questions, all closed at first; several can be open at once |
| Contact | `Contact.tsx` | Consultation request: topic, day and time, contacts, message, consent |
| Footer | `Footer.tsx` | Logo, treatments (each opens its row), contacts, link to the Privacy Policy |

Other pieces:

- `components/Slider.tsx`: the slideshow shared by Cases, Reviews and Certificates.
- `components/Photo.tsx` with `src/photos.ts`: responsive WebP photos.
- `components/LoopVideo.tsx`: background video with a cross-fade; it loads only when its block is close and plays only while visible.
- `components/PrivacyPage.tsx`: the Privacy Policy, shown at `#privacy` instead of the landing page. Routing is in `src/route.ts`.
- `components/Accent.tsx`: section headings (plain lead text plus a calligraphic accent).
- One shared `IntersectionObserver` in `App.tsx` adds `.is-visible` to every element with `data-reveal`.

### Portfolio coverflow

`Portfolio.tsx` computes each card's position in `placement()` and passes it to CSS through `--x`, `--z` and `--rot`; the `.cf-*` rules in `App.css` draw the 3D transform. Navigation works by dragging, clicking a side card, the round arrows, the progress segments and the left / right arrow keys. The coverflow does not loop. Instagram iframes load only for the centre card and its neighbours, once the section is near the screen.

The background is a segment of `eyebrow_tatoo.mp4`, tinted in black and white under a wine-coloured veil. Decoration (gold leaves, glass bubbles, gold dust on a canvas in `components/reels/GoldDust.tsx`) sits in `.reels-decor`. The gold colour variables are defined only on `.portfolio`.

## Content and translations

All text lives in `src/i18n/translations.ts`: the `Dict` type plus three dictionaries. Edit all three languages together; the type will not let you skip a key. The same file exports `CONTACTS` (phone, Instagram, Telegram, WhatsApp).

- Components read text through `useI18n()`; `fill()` substitutes `{n}` placeholders.
- The language is remembered in `localStorage` (`irenbeauty-lang`). Without a saved choice the site is Italian, whatever the browser language is.
- Multi-line strings use `\n` for a line break and `\n\n` for a paragraph break.
- The site speaks in Irina's voice (first person) and addresses the client with "tu" in Italian.

| To change | Where |
|---|---|
| Any text | `src/i18n/translations.ts` (all three languages) |
| Phone and social links | `CONTACTS` in `translations.ts` |
| Reviews | `reviews.items` in `translations.ts` |
| Treatments (name, description, details) | `services.items` in `translations.ts`; used by Results, the form and the footer |
| Treatment photos | `shots` in `Results.tsx`, by service key |
| Before / after cases and captions | `CASES` in `Cases.tsx` and `cases.items` in `translations.ts` |
| Consultation price | `src/config/prices.ts`, plus what it includes in `contact.priceApproved` |
| Certificates | `CERTIFICATES` in `Certificates.tsx` and `certificates.items` in `translations.ts` |
| Instagram Reels | `reelIds` in `Portfolio.tsx` plus captions in `portfolio.reels`, in the same order |
| Photo files | `SOURCES` in `scripts/photos.mjs` (photo name and its JPEG) |
| Working days and hours | `server/src/config/schedule.ts` |
| Consultation length | `CONSULTATION_MINUTES` in `server/src/booking/serviceSeed.ts`, then `npm run seed` |
| Client email texts and studio contacts | `server/src/email/templates.ts`, `server/src/config/studio.ts` |

To add or replace a photo, put the JPEG (about 1200px wide) in `img_beauty/` or `src/assets/`, list it in `scripts/photos.mjs`, run `npm run photos` and commit `src/assets/photos/`. Components show it with `<Photo name="..." sizes="..." />`, and the browser downloads the width that fits the screen.

## Booking

The site books one thing, a consultation (30 minutes for now). The visitor may say what it is about: general advice or one of the six treatments. The consultation buttons in Treatments and "My work" set that topic.

- The calendar asks `GET /api/availability` month by month (`src/booking/useAvailability.ts`) and enables only days with free times. Nothing is requested before it is opened, and a month is asked again after 60 seconds.
- Date, time, name, phone, email and the consent checkbox are required.
- `POST /api/bookings` sends the topic, date, time, contacts, comment, site language, consent and the `website` honeypot. A 409 means the time was taken meanwhile: the form says so, clears the time and reloads that month.
- Working time: Monday to Saturday, starts from 08:00 every 30 minutes, the visit plus a 30-minute buffer ends by 18:00, from tomorrow up to 90 days ahead, Europe/Rome.
- A request keeps its time closed until the artist answers. Two clients cannot take the same time.
- In Telegram she can confirm, reject, reschedule, cancel, or assign a treatment with its duration.
- An event she adds to her Google Calendar blocks that time on the site. The site sees only that calendar.
- Clients get emails in the language they used: request received, confirmed, time not available, moved, treatment booked. Confirmed, moved and treatment emails carry an `.ics` file. Cancelling sends no email.

The free Render instance sleeps when idle, so the first request after a pause can time out.

## Design notes

- **Palette and tokens:** `src/index.css` (`--primary`, `--bg`, `--on-dark`, fonts and so on).
- **Typography:** Cormorant Garamond for headings, Jost for body text, Pinyon Script for calligraphic accents (Great Vibes for Cyrillic).
- **Spacing between blocks uses `padding` only.** `margin` is kept for resets and centring (a request from the client).
- **Container:** `--gutter` keeps the content in a 1280px column on very wide screens while section backgrounds run full width.
- **Main breakpoints:** 1200px (header button hidden), 1160px (menu), 980px (tablet and below, one-column layout), 767px (no hero video) and 640px (phone).
- **No gradient fills** as backgrounds; the client considers them cheap. The only gradient on the Portfolio block is the metallic shine on the gold leaves.
- **Motion:** `prefers-reduced-motion` is respected; background videos show their first frame only.

## Pitfalls

- **React Compiler and `eslint-plugin-react-hooks` v7:** do not call impure functions during render and do not call `setState` in an effect on mount (read `matchMedia` state with `useSyncExternalStore`).
- **`react-refresh`** requires component files to export only components, which is why the contexts sit in separate `.ts` files (`i18n/context.ts`, `booking/context.ts`).
- **List keys are indexes**, so switching the language does not remount elements.
- **Do not import the JPEG sources in components.** The site uses only the WebP files from `src/assets/photos/`.
- **Instagram player:** `--crop-top` in `.reel-frame` hides the player header and `--zoom` removes its black bars. If Instagram changes the player, adjust these values.
- **SVG comments must not contain `--`**: XML treats it as an error and the image will not load. Every leaf must stay inside its `viewBox` or the tip gets clipped.
- **Do not bring Google Fonts back.** Update the `privacy` texts if the site starts collecting new data (analytics, cookies, embedded services) or the booking route changes.

## TODO

1. **Booking**
   - Telegram reminder to the artist 24 hours before a visit.
   - A paid always-on Render instance before the site is advertised.
   - A Reply-To address or a real mailbox for `booking@irenbeauty.it`.
   - Live check: assign a treatment to a request in Telegram, then cancel it and see that the calendar event disappears.
   - Decide whether cancelling a confirmed visit should email the client.
2. **To confirm with the artist:** consultation price and length, treatment durations, consent for the case photos and for the permanent makeup photo in Treatments (the client's face is visible), that both microneedling photos show the same client, review excerpts and names, the portraits on the Beauty Study Space certificate, reel titles and the Italian texts.
3. **Photos:** the removal case shows the skin right after a session, and the microneedling collage has different light in its two halves (only sharpened, both equally). Phone originals would look better.
4. **Safari** has not been tested.
5. Check the renewal price of the domain before the first year ends.
