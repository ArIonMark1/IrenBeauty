import { MongoMemoryReplSet } from 'mongodb-memory-server'
import { createApp } from '../app.js'
import { connectDb } from '../db.js'
import { seedServices } from '../booking/serviceSeed.js'
import { loadEnv, telegramConfig } from '../config/env.js'
import { startJobs } from '../jobs.js'
import { logger } from '../logger.js'
import { createTelegram } from '../telegram/bot.js'
import { setupCalendar } from '../calendar/index.js'

/*
  npm run dev:memory: runs the API on a throwaway in-memory MongoDB replica set (transactions work),
  with the services seeded. No Atlas account needed. Data is lost on exit.
  If .env has the three TELEGRAM_* variables, the bot runs with long polling, so the real bot can be
  tried locally without HTTPS (this removes the bot's webhook; run npm run telegram:webhook afterwards).
*/
const replSet = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } })
await connectDb(replSet.getUri(), 'irenbeauty-dev')
await seedServices()

const env = loadEnv({ ...process.env, MONGODB_URI: replSet.getUri(), CLIENT_PUBLIC_URL: process.env.CLIENT_PUBLIC_URL ?? 'http://localhost:5173' })
await setupCalendar(env)
const tg = telegramConfig(env)
const telegram = tg ? createTelegram(tg) : null

const app = createApp({ env, telegram, telegramWebhook: false })
const server = app.listen(env.PORT, () => logger.info({ port: env.PORT, telegram: Boolean(telegram) }, 'Booking API (in-memory MongoDB) listening'))
const jobs = startJobs(telegram?.notifier ?? null)
if (telegram) void telegram.bot.start({ drop_pending_updates: true, allowed_updates: ['message', 'callback_query'] })

async function shutdown() {
  jobs.forEach((j) => void j.stop())
  if (telegram) await telegram.bot.stop()
  server.close()
  await replSet.stop()
  process.exit(0)
}

process.on('SIGINT', () => void shutdown())
process.on('SIGTERM', () => void shutdown())
