import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { webhookCallback } from 'grammy'
import { allowedOrigins, type Env } from './config/env.js'
import { errorHandler, notFound } from './http/errors.js'
import { servicesRouter } from './routes/services.js'
import { availabilityRouter } from './routes/availability.js'
import { bookingsRouter } from './routes/bookings.js'
import { healthRouter } from './routes/health.js'
import type { TelegramBundle } from './telegram/bot.js'

export const TELEGRAM_WEBHOOK_PATH = '/api/telegram/webhook'

export type AppOptions = {
  env: Pick<Env, 'CLIENT_PUBLIC_URL' | 'BOOKING_HOLD_MINUTES'>
  /* Booking form rate limit; tests raise it */
  bookingRateLimit?: { limit: number; windowMs: number }
  /* The artist's bot; without it bookings are stored but nobody is told (local runs) */
  telegram?: TelegramBundle | null
  /* false when the bot uses long polling (dev:memory) instead of the webhook */
  telegramWebhook?: boolean
}

export function createApp({
  env,
  bookingRateLimit = { limit: 5, windowMs: 10 * 60_000 },
  telegram = null,
  telegramWebhook = true,
}: AppOptions) {
  const app = express()
  const origins = allowedOrigins(env)

  /* Behind the host's proxy (Render, Railway): the client IP comes from X-Forwarded-For */
  app.set('trust proxy', 1)
  app.disable('x-powered-by')

  app.use(helmet())
  app.use(
    cors({
      /* No Origin header (curl, Telegram webhook) is fine; a foreign site gets no CORS headers */
      origin: (origin, cb) => cb(null, origin === undefined || origins.includes(origin)),
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type'],
      maxAge: 86400,
    }),
  )
  app.use(express.json({ limit: '20kb' }))

  const limiter = rateLimit({
    windowMs: bookingRateLimit.windowMs,
    limit: bookingRateLimit.limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({ ok: false, error: 'rate_limited' })
    },
  })

  app.use('/api/health', healthRouter)
  app.use('/api/services', servicesRouter)
  app.use('/api/availability', availabilityRouter)
  app.use(
    '/api/bookings',
    bookingsRouter({ holdMinutes: env.BOOKING_HOLD_MINUTES, limiter, notifier: telegram?.notifier ?? null }),
  )

  /* Telegram checks the X-Telegram-Bot-Api-Secret-Token header against the secret set with setWebhook */
  if (telegram && telegramWebhook) {
    app.post(TELEGRAM_WEBHOOK_PATH, webhookCallback(telegram.bot, 'express', { secretToken: telegram.webhookSecret }))
  }

  app.use(notFound)
  app.use(errorHandler)
  return app
}
