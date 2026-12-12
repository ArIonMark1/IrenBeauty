import { Bot } from 'grammy'
import { loadEnv, telegramConfig } from '../config/env.js'
import { TELEGRAM_WEBHOOK_PATH } from '../app.js'

/*
  npm run telegram:webhook            points the bot at API_PUBLIC_URL + /api/telegram/webhook
  npm run telegram:webhook -- --delete removes the webhook
  Run it once after deploying, and again whenever API_PUBLIC_URL or TELEGRAM_WEBHOOK_SECRET changes.
*/
const env = loadEnv()
const tg = telegramConfig(env)
if (!tg) throw new Error('Set TELEGRAM_BOT_TOKEN, MASTER_TELEGRAM_CHAT_ID and TELEGRAM_WEBHOOK_SECRET first')
const bot = new Bot(tg.token)

if (process.argv.includes('--delete')) {
  await bot.api.deleteWebhook()
  console.log('Webhook removed')
} else {
  if (!env.API_PUBLIC_URL?.startsWith('https://')) throw new Error('API_PUBLIC_URL must be an https:// address')
  const url = `${env.API_PUBLIC_URL.replace(/\/+$/, '')}${TELEGRAM_WEBHOOK_PATH}`
  await bot.api.setWebhook(url, { secret_token: tg.webhookSecret, allowed_updates: ['message', 'callback_query'] })
  console.log(`Webhook set to ${url}`)
}

const info = await bot.api.getWebhookInfo()
console.log({ url: info.url, pending: info.pending_update_count, lastError: info.last_error_message ?? null })
