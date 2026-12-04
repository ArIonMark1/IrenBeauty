# irenbeauty-booking — заявки з форми в Telegram

Сайт на GitHub Pages статичний, тому форма запису шле заявку сюди, у Cloudflare Worker (безкоштовний тариф), а він пересилає її в Telegram майстрині через бота. Токен бота й chat_id зберігаються як секрети Worker і в репозиторій не потрапляють.

Адреса Worker прописана в `src/booking/submitBooking.ts` (`BOOKING_URL`). Worker відповідає 200 лише тоді, коли Telegram прийняв повідомлення, інакше форма показує помилку (`contact.formError`).

## Налаштування з нуля

1. **Бот.** У Telegram відкрити @BotFather → `/newbot` → придумати назву й ім'я → скопіювати токен.
2. **chat_id.** Майстриня пише своєму боту `/start` (бот може писати лише тим, хто йому вже писав). Потім відкрити в браузері `https://api.telegram.org/bot<ТОКЕН>/getUpdates` і знайти `"chat":{"id": ...}` — це число і є chat_id.
3. **Cloudflare.** Зареєструватися на cloudflare.com, потім у цій папці:

   ```powershell
   npx wrangler login
   npx wrangler secret put TELEGRAM_BOT_TOKEN
   npx wrangler secret put TELEGRAM_CHAT_ID
   npx wrangler deploy
   ```

   `secret put` попросить вставити значення. `deploy` виведе адресу `https://irenbeauty-booking.<піддомен>.workers.dev` — її записати в `BOOKING_URL`.

## Зміни

- Код: `index.js`; налаштування: `wrangler.jsonc`. Після правки: `npx wrangler deploy` з цієї папки (push у `main` Worker **не** оновлює).
- Дозволені сайти — `ALLOWED_ORIGINS` у `wrangler.jsonc` (продакшн і `http://localhost:5173`). Якщо в сайту з'явиться власний домен, додати його сюди й передеплоїти.
- Змінити отримувача: `npx wrangler secret put TELEGRAM_CHAT_ID` з новим chat_id.
- Логи: `npx wrangler tail` або панель Cloudflare → Workers → irenbeauty-booking → Logs.
