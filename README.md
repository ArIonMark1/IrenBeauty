# IrenBeauty

One-page landing site for Iryna, a beauty specialist in Portogruaro, Italy. It presents permanent makeup, skin care, microneedling and makeup services, and lets visitors book a consultation. The site is available in three languages: Ukrainian (`uk`), English (`en`) and Italian (`it`).

Live site: https://arionmark1.github.io/IrenBeauty/

## Stack

- **Vite 8**, **React 19** with the **React Compiler** (`babel-plugin-react-compiler`), **TypeScript 6**.
- **ESLint** with `eslint-plugin-react-hooks` v7 (strict render-purity rules) and `react-refresh`.
- No UI kit and no slider library: every slider and effect is written by hand. New libraries are added only with the owner's consent; so far that is `@daypicker/react` (the booking calendar).
- Fonts are self-hosted through Fontsource (Cormorant Garamond, Jost, Great Vibes, Pinyon Script). Nothing is loaded from Google Fonts, and the Privacy Policy says so.
- Styling lives almost entirely in `src/App.css` (split into commented sections). Design tokens, base styles and the reduced-motion rules are in `src/index.css`. Tailwind is installed but barely used.
- The booking form posts to a small Cloudflare Worker (`worker/`) that forwards each request to Telegram.

## Getting started

```bash
npm install        # install dependencies
npm run dev        # dev server at http://localhost:5173
npm run build      # type check (tsc -b) + production build into dist/
npm run lint       # ESLint
npm run preview    # serve the built dist/ (under /IrenBeauty/, like GitHub Pages)
npm test           # Playwright tests: layout, behaviour, performance
npm run test:perf  # performance tests only
```

Automated tests live in `tests/` (Playwright, Chromium). They run against the production build at three viewport widths and in all three languages, and cover layout (overflow, footer columns, images, accessibility), behaviour (language, booking form and its date picker, privacy page, the Results autoplay) and performance (bundle budgets: 120 KB gzip for the entry chunk, 40 KB for each lazy chunk; FCP/LCP/CLS, initial load size, third-party requests, video pausing). Run `npx playwright install chromium` once if the browser is missing. Changes are also checked in the browser (dev server), with `npx tsc -b` and with ESLint.

## Deployment

Every push to `main` builds the site and publishes it to GitHub Pages through `.github/workflows/deploy.yml`.

- The production build uses `base: '/IrenBeauty/'` (see `vite.config.ts`), so import assets through Vite instead of using absolute `/...` paths.
- If a run fails with "No artifacts named github-pages were found" right after a successful upload, it is a transient GitHub issue. Use **Re-run jobs** on the run page.
- Pushing to `main` does **not** update the Cloudflare Worker; see [Booking form](#booking-form).

## Page structure

`src/App.tsx` renders the page from these blocks (`src/components/`), wrapped in `LanguageProvider` and `BookingProvider`:

| Block | File | Notes |
|---|---|---|
| Header | `Header.tsx` | Logo, navigation, IT / EN / UA switcher (`LanguageSwitcher.tsx`), booking button, burger menu on small screens |
| Hero | `Hero.tsx` | Headline, short description, call-to-action buttons, service names as plain text, portrait in an arch frame. Looping muted video behind it (`LoopVideo.tsx`). Up to 980px wide the portrait goes on top and the text is centred below it |
| Highlights | `Highlights.tsx` | Short list of what makes the approach different |
| Results | `Results.tsx` | Services list with photos; clicking an item opens its description and a button that leads to the form with that service preselected |
| About | `About.tsx` | Photo, text and signature |
| Process | `Process.tsx` | How a visit works |
| Portfolio | `Portfolio.tsx` | "Procedures on video": a hand-made 3D coverflow of Instagram Reels (details below) |
| Reviews | `Reviews.tsx` | Fade slider (`Slider.tsx`) with reviews and a photo |
| Contact | `Contact.tsx` | Booking form: name, phone, email, service, preferred date and time (`booking/DateTimeField.tsx`), message |
| Footer | `Footer.tsx` | Logo, services, contacts, link to the Privacy Policy |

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
- In running text the specialist is referred to as "the artist" (UK: «майстер», IT: «la specialista»). The name Iryna stays in the signature, photo alt texts, the "About" menu item, reviews and the meta description.

| To change | Where |
|---|---|
| Any text | `src/i18n/translations.ts` (all three languages) |
| Phone and social links | `CONTACTS` in `translations.ts` |
| Reviews | `reviews.items` in `translations.ts` |
| Services (name, description) | `services.items` in `translations.ts`; used by Results, the form and the footer |
| Service photos | `photos` array in `Results.tsx`, in the same order as `services.items` |
| Instagram Reels | `reelIds` in `Portfolio.tsx` plus captions in `portfolio.reels`, in the same order |
| Portraits | `src/assets/master.jpg` (hero, reviews), `src/assets/master2.jpg` (About) |

Compress new photos to about 1200px wide before adding them.

## Booking form

`src/booking/BookingProvider.tsx` keeps the selected service. `src/booking/submitBooking.ts` sends JSON to the Cloudflare Worker whose address is `BOOKING_URL`:

```
{ name, phone, email, service, date, time, message, lang, website }
```

- `email` is required: `type="email"` in the browser and an `EMAIL_RE` check in the Worker (400 if missing or malformed). The Worker adds an `Email:` line to the Telegram message.
- `date` and `time` are optional: `YYYY-MM-DD` and `HH:MM`, or empty strings. `time` may be empty ("any time") when a date is set, but not the other way round. The Worker adds a line such as `Бажаний час: четвер, 17.12.2026, 10:30` to the Telegram message.
- The date picker (`src/components/booking/DateTimeField.tsx`) opens a calendar popover from `@daypicker/react`. `BookingCalendar.tsx` is loaded with `React.lazy` only when the popover opens, so the library is not part of the first load. Days before tomorrow, Sundays and days more than 90 days ahead are disabled.
- Working days, time slots and the booking horizon are constants in `src/booking/schedule.ts` (Mon to Sat, 08:00 to 18:30 every 30 minutes). Change them there.

- `service` is always sent in Ukrainian, whatever language the site is in, so the specialist always receives the same wording.
- `lang` is the language the visitor used; `website` is a hidden honeypot field (`.form-trap`) that humans leave empty. If it is filled in, the Worker answers 200 and sends nothing.
- The Worker answers 200 only when Telegram accepted the message. Any other response, a network error or a 15-second timeout makes `submitBooking` throw, and the form shows an error instead of "Thank you!".
- The bot token and chat id are Worker secrets and are not in the repository. Setup from scratch, changing the recipient and reading logs are described in [`worker/README.md`](worker/README.md).
- Allowed origins are listed in `ALLOWED_ORIGINS` in `worker/wrangler.jsonc` (GitHub Pages and `http://localhost:5173`). A dev server on another port will be rejected.
- `worker/index.js` is plain JavaScript, so `tsc` and ESLint do not check it. Check the syntax with `node --check worker/index.js`.

## Design notes

- **Palette and tokens:** defined in `src/index.css` (`--primary`, `--bg`, `--on-dark`, fonts and so on).
- **Typography:** Cormorant Garamond for headings, Jost for body text, Pinyon Script / Great Vibes for calligraphic accents.
- **Spacing between blocks uses `padding` only.** `margin` is kept for resets and centring (a request from the client).
- **Container:** `--gutter` keeps the content in a 1280px column on very wide screens while section backgrounds run full width.
- **Breakpoints:** 1180px, 980px (tablet and below, one-column Hero with the portrait first) and 640px (phone).
- **No gradient fills** on the Portfolio background; the client considers them cheap. The only gradient is the metallic shine on the gold leaves.
- **Motion:** `prefers-reduced-motion` is respected; background videos show their first frame only.

## Pitfalls

- **React Compiler and `eslint-plugin-react-hooks` v7:** do not call impure functions during render and do not call `setState` in an effect on mount (read `matchMedia` state with `useSyncExternalStore`).
- **`react-refresh`** requires component files to export only components, which is why the contexts sit in separate `.ts` files (`i18n/context.ts`, `booking/context.ts`).
- **List keys are indexes**, so switching the language does not remount elements.
- **Images are imported through Vite**, even from outside `src` (`../../img_beauty/*.jpg`).
- **Instagram player:** `--crop-top` in `.reel-frame` hides the player header and `--zoom` removes its black bars. If Instagram changes the player, adjust these values. `scrolling="no"` on the iframe removes white bars.
- **SVG comments must not contain `--`**: XML treats it as an error and the image will not load. Every leaf must stay inside its `viewBox` or the tip gets clipped.
- **Do not bring Google Fonts back.** The Privacy Policy promises fonts are served from the site itself. Update the `privacy` texts in the translations if the site starts collecting new data (analytics, cookies, embedded services) or the booking route changes.

## TODO

1. **Booking:** deploy the Worker and set `BOOKING_URL` in `src/booking/submitBooking.ts`. Until then the form shows an error on every submit.
2. **Reviews:** `reviews.items` now holds 7 real client messages (uk: original wording, en/it: translations). The `procedure` field is optional and currently unused. Add more reviews in all three languages; get the clients' consent to publish their messages and names.
3. **Reels 1 and 4** point to the same video (`DcLvyG_ovYh`). Confirm whether one should be different.
4. **Safari** has not been tested.
