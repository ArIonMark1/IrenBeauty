/*
  Cloudflare Worker: приймає заявку з форми запису на сайті й пересилає її в Telegram майстрині.
  Токен бота й chat_id — секрети Worker (wrangler secret put), у репозиторії їх немає.
  Відповідає 200 лише тоді, коли Telegram прийняв повідомлення, інакше сайт показує formError.
*/

const PHONE_RE = /^\+?[0-9\s()-]{7,20}$/
const LANGS = { uk: 'українська', en: 'англійська', it: 'італійська' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^\d{2}:\d{2}$/

/* "2026-12-17" -> "четвер, 17.12.2026" (built in UTC so the weekday does not shift) */
/** @param {string} key */
function formatDate(key) {
  const [y, m, d] = key.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  const weekday = new Intl.DateTimeFormat('uk-UA', { weekday: 'long', timeZone: 'UTC' }).format(date)
  return `${weekday}, ${key.slice(8)}.${key.slice(5, 7)}.${y}`
}

/** @param {Request} request @param {{ ALLOWED_ORIGINS: string }} env */
function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') ?? ''
  const allowed = env.ALLOWED_ORIGINS.split(',').map((s) => s.trim())
  if (!allowed.includes(origin)) return {}
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  }
}

/** @param {unknown} value @param {number} max */
const text = (value, max) => (typeof value === 'string' && value.trim().length <= max ? value.trim() : null)

export default {
  /**
   * @param {Request} request
   * @param {{ ALLOWED_ORIGINS: string, TELEGRAM_BOT_TOKEN: string, TELEGRAM_CHAT_ID: string }} env
   */
  async fetch(request, env) {
    const cors = corsHeaders(request, env)
    /** @param {number} status @param {object} body */
    const reply = (status, body) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    if (request.method !== 'POST') return reply(405, { ok: false, error: 'method' })
    if (!cors['Access-Control-Allow-Origin']) return reply(403, { ok: false, error: 'origin' })

    /** @type {Record<string, unknown>} */
    let data
    try {
      data = await request.json()
    } catch {
      return reply(400, { ok: false, error: 'json' })
    }

    /* Пастка для ботів: людина це приховане поле не бачить і не заповнює */
    if (typeof data.website === 'string' && data.website !== '') return reply(200, { ok: true })

    const name = text(data.name, 80)
    const phone = text(data.phone, 20)
    const email = text(data.email, 120)
    const service = text(data.service ?? '', 100)
    const message = text(data.message ?? '', 1000)
    /* Preferred slot is optional: empty strings, or YYYY-MM-DD and HH:MM */
    const date = text(data.date ?? '', 10)
    const time = text(data.time ?? '', 5)
    const slotOk = date !== null && time !== null && (date === '' ? time === '' : DATE_RE.test(date) && (time === '' || TIME_RE.test(time)))
    const lang = typeof data.lang === 'string' && data.lang in LANGS ? data.lang : null
    if (!name || !phone || !PHONE_RE.test(phone) || !email || !EMAIL_RE.test(email) || service === null || message === null || !lang || !slotOk) {
      return reply(400, { ok: false, error: 'invalid' })
    }

    const lines = [
      'Нова заявка з сайту',
      '',
      `Ім'я: ${name}`,
      `Телефон: ${phone}`,
      `Email: ${email}`,
      `Послуга: ${service || 'не вибрана'}`,
      `Бажаний час: ${date ? `${formatDate(date)}, ${time || 'будь-який час'}` : 'не вказаний'}`,
      `Мова сайту: ${LANGS[/** @type {keyof typeof LANGS} */ (lang)]}`,
    ]
    if (message) lines.push('', `Повідомлення:\n${message}`)

    try {
      const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: lines.join('\n') }),
      })
      const result = /** @type {{ ok?: boolean, description?: string }} */ (await res.json())
      if (!result.ok) {
        console.error('Telegram error', res.status, result.description)
        return reply(502, { ok: false, error: 'telegram' })
      }
    } catch (err) {
      console.error('Telegram request failed', err)
      return reply(502, { ok: false, error: 'telegram' })
    }

    return reply(200, { ok: true })
  },
}
