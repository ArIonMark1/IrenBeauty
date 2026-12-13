import { z } from 'zod'

/*
  Environment variables (spec §16). Phase 1 needs only MongoDB and the site origin;
  Telegram, Google and email variables are optional until their phases are built.
  Secrets live only in the environment (.env locally, the host's settings in production).
*/
const optional = z.string().trim().min(1).optional()

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  MONGODB_URI: z.string().trim().min(1),
  MONGODB_DB: z.string().trim().min(1).default('irenbeauty'),
  API_PUBLIC_URL: optional,
  /* Comma-separated list of site origins allowed by CORS, e.g. https://arionmark1.github.io */
  CLIENT_PUBLIC_URL: z.string().trim().min(1),
  TELEGRAM_BOT_TOKEN: optional,
  /* Numeric chat id; negative for groups */
  MASTER_TELEGRAM_CHAT_ID: z.string().trim().regex(/^-?\d+$/).optional(),
  /* Telegram allows A-Z a-z 0-9 _ - in secret_token; also the root of the callback signing key */
  TELEGRAM_WEBHOOK_SECRET: z.string().trim().regex(/^[A-Za-z0-9_-]{32,256}$/).optional(),
  GOOGLE_CLIENT_ID: optional,
  GOOGLE_CLIENT_SECRET: optional,
  GOOGLE_REFRESH_TOKEN: optional,
  GOOGLE_CALENDAR_ID: optional,
  EMAIL_PROVIDER_API_KEY: optional,
  EMAIL_FROM: optional,
  BOOKING_HOLD_MINUTES: z.coerce.number().int().min(1).max(240).default(30),
  TIMEZONE: z.literal('Europe/Rome').default('Europe/Rome'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
}).superRefine((env, ctx) => {
  /* Google Calendar needs all four variables together */
  const google = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_REFRESH_TOKEN', 'GOOGLE_CALENDAR_ID'] as const
  if (google.some((name) => env[name])) {
    for (const name of google) {
      if (!env[name]) ctx.addIssue({ code: 'custom', path: [name], message: 'required with the other GOOGLE_* variables' })
    }
  }
  /* Client emails need the key and the sender together */
  if (Boolean(env.EMAIL_PROVIDER_API_KEY) !== Boolean(env.EMAIL_FROM)) {
    for (const name of ['EMAIL_PROVIDER_API_KEY', 'EMAIL_FROM'] as const) {
      if (!env[name]) ctx.addIssue({ code: 'custom', path: [name], message: 'required with the other EMAIL_* variable' })
    }
  }
  /* The bot needs all three Telegram variables together */
  if (env.TELEGRAM_BOT_TOKEN) {
    for (const name of ['MASTER_TELEGRAM_CHAT_ID', 'TELEGRAM_WEBHOOK_SECRET'] as const) {
      if (!env[name]) ctx.addIssue({ code: 'custom', path: [name], message: 'required with TELEGRAM_BOT_TOKEN' })
    }
  }
})

export type Env = z.infer<typeof EnvSchema>

/* Origins the dev server uses; always allowed so local development works against any API */
const DEV_ORIGINS = ['http://localhost:5173']

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  /* A line like `GOOGLE_CLIENT_ID=` in .env (copied from .env.example) means "not set", not an empty value */
  const cleaned = Object.fromEntries(Object.entries(source).filter(([, v]) => v !== undefined && v.trim() !== ''))
  const parsed = EnvSchema.safeParse(cleaned)
  if (!parsed.success) {
    /* Print only the names of the bad variables, never their values */
    const names = parsed.error.issues.map((issue) => issue.path.join('.')).join(', ')
    throw new Error(`Invalid or missing environment variables: ${names}`)
  }
  return parsed.data
}

/* Telegram settings, or null when the bot is not configured (local runs, tests) */
export function telegramConfig(env: Env): { token: string; masterChatId: string; webhookSecret: string } | null {
  if (!env.TELEGRAM_BOT_TOKEN || !env.MASTER_TELEGRAM_CHAT_ID || !env.TELEGRAM_WEBHOOK_SECRET) return null
  return { token: env.TELEGRAM_BOT_TOKEN, masterChatId: env.MASTER_TELEGRAM_CHAT_ID, webhookSecret: env.TELEGRAM_WEBHOOK_SECRET }
}

/* Google Calendar settings, or null when it is not configured */
export function googleConfig(env: Env): { clientId: string; clientSecret: string; refreshToken: string; calendarId: string } | null {
  const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret, GOOGLE_REFRESH_TOKEN: refreshToken, GOOGLE_CALENDAR_ID: calendarId } = env
  if (!clientId || !clientSecret || !refreshToken || !calendarId) return null
  return { clientId, clientSecret, refreshToken, calendarId }
}

/* Resend settings, or null when client emails are not configured */
export function emailConfig(env: Env): { apiKey: string; from: string } | null {
  if (!env.EMAIL_PROVIDER_API_KEY || !env.EMAIL_FROM) return null
  return { apiKey: env.EMAIL_PROVIDER_API_KEY, from: env.EMAIL_FROM }
}

/* The first CLIENT_PUBLIC_URL entry as written (with its path): the site address used in client emails */
export function siteUrl(env: Pick<Env, 'CLIENT_PUBLIC_URL'>): string {
  return (env.CLIENT_PUBLIC_URL.split(',')[0] ?? '').trim()
}

/* The site origins (from CLIENT_PUBLIC_URL) plus the Vite dev server */
export function allowedOrigins(env: Pick<Env, 'CLIENT_PUBLIC_URL'>): string[] {
  const list = env.CLIENT_PUBLIC_URL.split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean)
    /* An origin has no path: https://arionmark1.github.io/IrenBeauty/ -> https://arionmark1.github.io */
    .map((s) => {
      try {
        return new URL(s).origin
      } catch {
        return s
      }
    })
  return [...new Set([...list, ...DEV_ORIGINS])]
}
