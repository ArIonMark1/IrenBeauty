import { describe, expect, it } from 'vitest'
import { allowedOrigins, googleConfig, loadEnv, telegramConfig } from '../src/config/env.js'

const base = { MONGODB_URI: 'mongodb://x', CLIENT_PUBLIC_URL: 'https://arionmark1.github.io/IrenBeauty/' }
const SECRET = 'a'.repeat(32)

describe('environment', () => {
  it('works without Telegram and reads the site origin from a full URL', () => {
    const env = loadEnv(base)
    expect(telegramConfig(env)).toBeNull()
    expect(allowedOrigins(env)).toEqual(['https://arionmark1.github.io', 'http://localhost:5173'])
  })

  it('treats empty variables from a copied .env.example as not set', () => {
    const env = loadEnv({ ...base, API_PUBLIC_URL: '', GOOGLE_CLIENT_ID: '', EMAIL_FROM: '  ', TELEGRAM_BOT_TOKEN: '', MASTER_TELEGRAM_CHAT_ID: '' })
    expect(env.API_PUBLIC_URL).toBeUndefined()
    expect(telegramConfig(env)).toBeNull()
  })

  it('needs the chat id and webhook secret together with the bot token', () => {
    expect(() => loadEnv({ ...base, TELEGRAM_BOT_TOKEN: '1:x' })).toThrow(/MASTER_TELEGRAM_CHAT_ID, TELEGRAM_WEBHOOK_SECRET/)
    const env = loadEnv({ ...base, TELEGRAM_BOT_TOKEN: '1:x', MASTER_TELEGRAM_CHAT_ID: '-100123', TELEGRAM_WEBHOOK_SECRET: SECRET })
    expect(telegramConfig(env)).toEqual({ token: '1:x', masterChatId: '-100123', webhookSecret: SECRET })
  })

  it('needs the four GOOGLE_* variables together', () => {
    expect(() => loadEnv({ ...base, GOOGLE_CLIENT_ID: 'id' })).toThrow(/GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN, GOOGLE_CALENDAR_ID/)
    const env = loadEnv({ ...base, GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 's', GOOGLE_REFRESH_TOKEN: 'r', GOOGLE_CALENDAR_ID: 'primary' })
    expect(googleConfig(env)).toEqual({ clientId: 'id', clientSecret: 's', refreshToken: 'r', calendarId: 'primary' })
    expect(googleConfig(loadEnv(base))).toBeNull()
  })

  it('rejects a short or malformed webhook secret and never echoes values', () => {
    const run = () => loadEnv({ ...base, TELEGRAM_BOT_TOKEN: '1:x', MASTER_TELEGRAM_CHAT_ID: '5', TELEGRAM_WEBHOOK_SECRET: 'short secret!' })
    expect(run).toThrow(/TELEGRAM_WEBHOOK_SECRET/)
    expect(run).not.toThrow(/short secret/)
  })
})
