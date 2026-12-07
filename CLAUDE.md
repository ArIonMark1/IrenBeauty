# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Односторінковий лендінг б'юті-майстрині (Portogruaro, Італія): Vite 8 + React 19 (з React Compiler) + TypeScript 6, без UI-бібліотек і без бібліотек слайдерів. Сайт триязичний: `uk` / `en` / `it`. Репозиторій: github.com/ArIonMark1/IrenBeauty (гілка `main`). Кожен push у `main` збирає й публікує сайт на GitHub Pages (`.github/workflows/deploy.yml`): https://arionmark1.github.io/IrenBeauty/. Тому `base` у `vite.config.ts` при збірці `/IrenBeauty/`; шляхи до файлів брати через імпорт Vite, а не абсолютні `/...`.

## Команди

```powershell
npm run dev        # dev-сервер http://localhost:5173 (у .claude/launch.json: irenbeauty-dev, --strictPort)
npm run build      # tsc -b + vite build у dist/
npm run lint       # ESLint
npx tsc -b         # лише перевірка типів
npx eslint src/components/Hero.tsx   # лінт окремих файлів
```

```powershell
npm test           # Playwright: верстка, поведінка, швидкодія (збирає сайт і сам піднімає preview на :4173)
npm run test:perf  # лише швидкодія (tests/performance.spec.ts)
```

Тести лежать у `tests/` (конфіг `playwright.config.ts`, свій `tsconfig.tests.json`), ганяються на production-збірці в Chromium на трьох ширинах (desktop 1440, tablet 820, mobile 390) і в трьох мовах. `layout.spec.ts`: наявність блоків, помилки консолі, горизонтальний скрол, вихід елементів за межі, футер, картинки й alt, доступність. `behaviour.spec.ts`: мова, форма запису, Privacy, автозміна в «Результатах». `performance.spec.ts`: бюджети файлів у `dist/`, FCP/LCP/CLS, обсяг першого завантаження, чужі запити, пауза відео. Зовнішні запити (Instagram) у тестах блокуються; відео блокуються скрізь, крім performance. Playwright бере вже встановлений Chromium (revision 1255); якщо після оновлення `@playwright/test` потрібен інший, виконати `npx playwright install chromium`. Після змін у верстці й коді додатково перевіряти у браузері та через `tsc -b` + ESLint.

## Архітектура

- `src/App.tsx` збирає сторінку з блоків із `src/components/` (Header, Hero, Highlights, Results, About, Process, Portfolio, Reviews, Contact, Footer) під `LanguageProvider` і `BookingProvider`. Один спільний `IntersectionObserver` додає `.is-visible` усім елементам із `data-reveal`.
- **Усі тексти** лежать в `src/i18n/translations.ts`: тип `Dict` + три словники. Правити треба в усіх трьох мовах одночасно, тип не дасть пропустити ключ. Там само `CONTACTS` (телефон, Instagram, Telegram, WhatsApp). Нові поля в `Dict` додаються в тип і в усі три словники. Компоненти беруть текст через `useI18n()`; `fill()` підставляє `{n}`-шаблони.
- Мова: `LanguageProvider` читає `localStorage` (`irenbeauty-lang`), інакше італійська (основна мова сайту, мова браузера не враховується); ставить `<html lang>`, `title` та `meta description`.
- Багаторядкові тексти кодуються як `\n` (рядок) і `\n\n` (абзац); `Hero.tsx` розбиває `hero.text` на `<p>` і `<br />`.
- Заголовки секцій будуються через `Accent` (`lead` звичайним шрифтом + `em` каліграфією Pinyon Script). Хвіст після акценту (наприклад `about.titleTail`) рендериться окремо, без пробілу перед комою.
- **Стилі:** майже все в одному `src/App.css` (секції під коментарями `/* ---------- ... ---------- */`), дизайн-токени (`--primary`, `--bg`, `--on-dark`, шрифти) і reduced-motion у `src/index.css`. Tailwind підключений, але майже не використовується. Відступи між блоками задаються лише `padding`, `margin` лише для скидання й центрування (прохання замовниці).
- **Слайдери написані вручну.** `components/Slider.tsx` використовують відгуки (fade). `Portfolio.tsx` («Процедури на відео») має власний coverflow: позиції карток рахує `placement()` і віддає в CSS-змінні `--x/--z/--rot`, а `App.css` (`.cf-*`) малює 3D-трансформ. Гортання: перетягування (pointer events), клік по прозорій `.cf-hit`, круглі стрілки ‹ ›, сегменти лінії прогресу (`.reels-seg`), клавіші ← →. Coverflow не зациклений, тож на крайніх картках стрілка вимкнена. Плеєри Instagram (`iframe`) вантажаться лише для центральної та сусідніх карток і лише коли секція за 600px від екрана (`embedsOn`; атрибут `loading="lazy"` тут не спрацьовував, Chromium вантажив плеєри одразу); `reelIds` у `Portfolio.tsx` має йти в тому ж порядку, що й `portfolio.reels` у перекладах.
- «Процедури на відео» зроблені за скріншотом-прикладом замовниці, але **без променів світла** (вона просила їх прибрати).
  - Фон: уривок `eyebrow_tatoo.mp4` (`BG_SEGMENTS` 2,2–9,5 с, сповільнено; ролик — запис екрана, поза цим проміжком у кадрі панель задач Windows), цикл із перехресним згасанням `BG_FADE` = 2 с (збігається з `transition` у `.reels-video`), ч/б, тоновані `--primary-strong` (`mix-blend-mode: color`) під винною вуаллю.
  - Декор у `.reels-decor`: розмите золоте листя (`assets/gold-sprig.svg` і `gold-sprig-2.svg`, 4 копії `.leaf-*`; кожен листок має лежати в межах viewBox, інакше кінчик обрізається), скляні бульбашки `.bubble-*` (об'єм без градієнтів, лише внутрішніми тінями) і золотий пил `components/reels/GoldDust.tsx`. Пил — це canvas зі спрайтами, що малює лише коли блок видно.
  - Золото задане тільки в секції: `--gold`, `--gold-deep`, `--gold-light` на `.portfolio`. Кольори в SVG продубльовані хексами.
  - Градієнтних заливок фону немає (замовниця вважає їх дешевими). Градієнт лишився тільки в листку як металевий відблиск.
  - Центральна картка має золоту рамку зі світінням. Бічні — скляні, з розмитим кадром і підписом-категорією; видно по 2 з кожного боку (`VISIBLE_SIDE`).
  - Чорні смуги плеєра Instagram прибирає `--zoom` у `.reel-frame`.
  - У коментарях SVG не можна писати `--`: XML вважає це помилкою, і картинка не завантажиться.
- «Результати, які говорять» (`Results.tsx`, список послуг із фото): пункти перемикаються самі кожні `INTERVAL` мс, але лише коли `.results-stage` у полі зору (`IntersectionObserver`, поріг 0.3); наведення, фокус, клік, прихована вкладка й reduced-motion теж ставлять на паузу.
- Фонове відео (hero і «Процедури на відео») грає `components/LoopVideo.tsx`: два накладені `<video>` по черзі з перехресним згасанням (`fade`, має збігатися з `transition` у CSS), опційно уривками (`segments`, сталий масив поза компонентом) і з `rate`. Грає, лише коли блок видно; при `prefers-reduced-motion` лишається перший кадр. Файл не вантажиться, поки блок далі ніж `NEAR_MARGIN` (500px) від екрана: `src` першого відео ставиться лише тоді, а другої копії (для перехресного згасання) — коли перше вже `canplay`, і не ставиться при reduced-motion. Тому початкову позицію уривка задає обробник `loadedmetadata`. Тест `performance.spec.ts` стежить, щоб відео з нижніх блоків і плеєри Instagram не вантажились на старті.
- Форма запису: `booking/BookingProvider` тримає вибрану послугу. `booking/submitBooking.ts` шле JSON (`name`, `phone`, `service` завжди українською, `lang` — мова сайту, `website` — пастка для ботів) на Cloudflare Worker із папки `worker/` (адреса в `BOOKING_URL`), а Worker пересилає заявку текстом у Telegram майстрині через бота.
  - Токен бота й chat_id — секрети Worker (`npx wrangler secret put`), у репозиторії їх немає. Налаштування з нуля, зміна отримувача й логи — у `worker/README.md`.
  - Push у `main` Worker **не** оновлює: після змін у `worker/` треба `npx wrangler deploy` з цієї папки. Дозволені сайти — `ALLOWED_ORIGINS` у `worker/wrangler.jsonc` (GitHub Pages і `http://localhost:5173`); інший порт dev-сервера Worker відхилить.
  - Worker відповідає 200 лише тоді, коли Telegram прийняв повідомлення. Будь-яка інша відповідь, мережева помилка чи таймаут (15 с) — `throw`, і форма показує `contact.formError`, а не «Дякуємо!».
  - Поле `website` (`.form-trap`) сховане від людей і скрінрідерів; якщо його заповнено, Worker відповідає 200 і нічого не шле.
  - `worker/index.js` написаний на JS, тож `tsc -b` і ESLint (лише `*.ts`/`*.tsx`) його не перевіряють; синтаксис — `node --check worker/index.js`.
- Hero до 980px включно (блок `@media(max-width:980px)` у `App.css`): арка з портретом зверху (`order:-1`), під нею по центру слоган, опис і кнопки; нижче 640px лише компактніші розміри. Блок напрямків (`.hero-directions`) — це просто текст у сітці 2×2, не посилання.
- Фавікон: `public/favicon.svg`, підключений у `index.html`.
- Шрифти локальні (Fontsource, імпорти окремих накреслень у `src/main.tsx`). Google Fonts не повертати: Privacy Policy обіцяє, що шрифти вантажаться з самого сайту.
- Privacy Policy: маршрут `#privacy` (`src/route.ts`, `useSyncExternalStore` на `hashchange`), `App.tsx` рендерить `components/PrivacyPage.tsx` замість лендінгу; посилання — у `.footer-bar`. Тексти в `privacy` у перекладах. Якщо сайт почне збирати нові дані (аналітика, cookies, інші вбудовані сервіси) або зміниться шлях заявок, оновити ці тексти.

## Скіли

У проєкті можна користуватися трьома скілами (виклик через Skill tool):

- `design-taste-frontend` (tasteskill): коли верстаєш нову секцію, переробляєш чи полішиш наявну або робиш рев'ю вигляду сторінки.
- `frontend-design:frontend-design`: напрям дизайну, типографіка, композиція нових або перероблюваних блоків.
- `humanizer:humanizer`: перед тим як записати нові чи змінені тексти в `src/i18n/translations.ts` (усі три мови), `README.md` і тексти Privacy Policy, щоб вони не звучали як згенеровані.

Прохання замовниці й правила з цього файлу важливіші за поради скілів: без градієнтних заливок фону, без променів світла в «Процедурах на відео», шрифти лише локальні, відступи між блоками лише `padding`, стек без UI-бібліотек і бібліотек слайдерів. Якщо скіл радить інше (шейдери, нові бібліотеки, Google Fonts, стокові фото), не застосовувати це без згоди користувача. Humanizer не чіпає факти, імена й правило «майстер» замість «Ірина» в абзацах.

## Підводні камені

- React Compiler + `eslint-plugin-react-hooks` v7: не викликати нечисті функції під час рендеру і не робити `setState` в ефекті при монтуванні (стан із `matchMedia` брати через `useSyncExternalStore`).
- `react-refresh` вимагає, щоб файли компонентів експортували лише компоненти, тому контексти лежать в окремих `.ts` (`i18n/context.ts`, `booking/context.ts`).
- Ключі списків за індексом, щоб перемикання мови не перемонтовувало елементи.
- Фото імпортуються через Vite, навіть з-поза `src` (`../../img_beauty/*.jpg`). Великі фото стискати до ~1200px.
- Висоту/обрізку плеєра Instagram контролює `--crop-top` у `.reel-frame`; `scrolling="no"` на iframe прибирає білі смуги.
- Ім'я майстрині («Ірина») у текстових абзацах замінено на «майстер» (EN: the artist, IT: la specialista). Ім'я лишається в підписі, alt-текстах фото, пункті меню «Про Ірину», відгуках і meta-описі.
- `README.md` переписаний англійською за поточним станом і має актуальний список TODO (Worker і `BOOKING_URL`, Reels 1 і 4 однакові, невикористані файли в `src/assets` та `img_beauty`). Після великих змін оновлювати його разом із цим файлом.
- `BOOKING_URL` у `booking/submitBooking.ts` поки порожній (Worker ще не задеплоєний), тож форма на сайті показує помилку. Власник заповнить його сам; не вимагати й не вигадувати адресу.
- Збій деплою «No artifacts named github-pages were found» одразу після успішного Upload artifact — тимчасова проблема GitHub, лікується `gh run rerun <id>`, код не чіпати.
- Дизайн-артефакт (Design canvas на claude.ai, «Iren Beauty — дизайн лендінгу») ведеться окремо від коду і оновлюється вручну.
