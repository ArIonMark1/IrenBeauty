import { createApp } from './app.js'
import { loadEnv, telegramConfig } from './config/env.js'
import { connectDb, disconnectDb } from './db.js'
import { startJobs } from './jobs.js'
import { logger } from './logger.js'
import { createTelegram } from './telegram/bot.js'
import { setupCalendar } from './calendar/index.js'
import { emailsSettled, setupEmail } from './email/index.js'

/* Production entry point: npm start (after npm run build) or npm run dev */
const env = loadEnv()
await connectDb(env.MONGODB_URI, env.MONGODB_DB)
await setupCalendar(env)
await setupEmail(env)

/* The bot receives updates through the webhook (npm run telegram:webhook sets it) */
const tg = telegramConfig(env)
const telegram = tg ? createTelegram(tg) : null
if (telegram) await telegram.bot.init()
else logger.warn('Telegram is not configured: bookings are stored but the artist is not notified')

const app = createApp({ env, telegram })
const server = app.listen(env.PORT, () => logger.info({ port: env.PORT }, 'Booking API listening'))
const jobs = startJobs(telegram?.notifier ?? null)

async function shutdown(signal: string) {
  logger.info({ signal }, 'Shutting down')
  jobs.forEach((j) => void j.stop())
  server.close()
  /* Let emails already handed to the provider finish */
  await emailsSettled()
  await disconnectDb()
  process.exit(0)
}

process.on('SIGTERM', () => void shutdown('SIGTERM'))
process.on('SIGINT', () => void shutdown('SIGINT'))
