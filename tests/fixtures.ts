import { test as base, expect, type Page } from '@playwright/test'

/*
  Спільні налаштування тестів.
  - Усі запити поза нашим сайтом (Instagram-плеєри тощо) блокуються: тести не залежать від мережі
    й не завантажують чужі скрипти.
  - Fixture `problems` (вмикається для кожного тесту сама) збирає все, що точно свідчить про поломку:
    необроблені винятки, помилки консолі, відхилені й невдалі запити до самого сайту.
*/
type Fixtures = { problems: string[]; blockVideo: boolean }

export const test = base.extend<Fixtures>({
  /* Фонові відео важать по 4-6 МБ; тести верстки їх не потребують, тож за замовчуванням блокуємо (у performance.spec.ts вимкнено) */
  blockVideo: [true, { option: true }],
  problems: [
    async ({ page, baseURL, blockVideo }, use) => {
      const origin = new URL(baseURL!).origin
      const problems: string[] = []
      await page.route((url) => url.origin !== origin || (blockVideo && url.pathname.endsWith('.mp4')), (route) => route.abort())
      page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`))
      page.on('console', (m) => {
        if (m.type() === 'error' && m.location().url.startsWith(origin) && !m.location().url.endsWith('.mp4')) problems.push(`console: ${m.text()}`)
      })
      page.on('requestfailed', (r) => {
        /* відео браузер сам перериває при перемотуванні, це не помилка */
        if (r.url().startsWith(origin) && !r.url().endsWith('.mp4')) problems.push(`requestfailed: ${r.url()}`)
      })
      page.on('response', (r) => {
        if (r.url().startsWith(origin) && r.status() >= 400) problems.push(`${r.status()}: ${r.url()}`)
      })
      await use(problems)
    },
    { auto: true },
  ],
})

export { expect }

export const LANGS = ['it', 'uk', 'en'] as const
export type SiteLang = (typeof LANGS)[number]

/* Відкриває сайт у заданій мові (мова зберігається в localStorage, див. LanguageProvider) */
export async function openSite(page: Page, lang: SiteLang, hash = '') {
  /* скрипт виконується й у службових iframe (заблоковані плеєри), де localStorage недоступний, тому try/catch */
  await page.addInitScript((l) => {
    try {
      localStorage.setItem('irenbeauty-lang', l)
    } catch {
      /* ігноруємо */
    }
  }, lang)
  await page.goto(hash)
  await page.locator('main').waitFor()
}

/*
  Fake booking API. playwright.config.ts builds the site with VITE_BOOKING_API = BOOKING_API; nothing
  listens there, and every request to it is answered here (without this the fixture aborts them).
  Free days: from tomorrow for 90 days, Monday to Saturday, except `closedDates`; each has SLOTS.
*/
export const BOOKING_API = 'http://localhost:3999'
export const SLOTS = ['10:00', '10:30', '11:00']
export const CONSULTATION_ID = 'a'.repeat(24)

export async function mockBookingApi(page: Page, opts: { bookingStatus?: number; closedDates?: string[] } = {}) {
  const posted: unknown[] = []
  const json = (body: unknown, status = 200) => ({
    status,
    contentType: 'application/json',
    headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify(body),
  })
  await page.route(`${BOOKING_API}/**`, async (route) => {
    const req = route.request()
    const url = new URL(req.url())
    if (req.method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST' } })
    } else if (url.pathname === '/api/services') {
      await route.fulfill(json({ ok: true, services: [{ id: CONSULTATION_ID, key: 'consultation', name: 'consultation', durationMinutes: 30, bufferMinutes: 30 }] }))
    } else if (url.pathname === '/api/availability') {
      const [y, m] = url.searchParams.get('month')!.split('-').map(Number)
      const now = new Date()
      const first = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      const last = new Date(first.getFullYear(), first.getMonth(), first.getDate() + 90)
      const days: { date: string; slots: string[] }[] = []
      for (let d = new Date(y, m - 1, 1); d.getMonth() === m - 1; d.setDate(d.getDate() + 1)) {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        if (d < first || d > last || d.getDay() === 0 || opts.closedDates?.includes(key)) continue
        days.push({ date: key, slots: SLOTS })
      }
      await route.fulfill(json({ ok: true, days }))
    } else if (url.pathname === '/api/bookings' && req.method() === 'POST') {
      posted.push(req.postDataJSON())
      const status = opts.bookingStatus ?? 201
      await route.fulfill(json(status < 300 ? { ok: true } : { ok: false, error: status === 409 ? 'slot_taken' : 'invalid' }, status))
    } else {
      await route.fulfill(json({ ok: false, error: 'not_found' }, 404))
    }
  })
  return { posted }
}

/* Повільно прокручує сторінку вниз і назад: вмикає lazy-завантаження картинок і блоки data-reveal */
export async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  const step = Math.round(page.viewportSize()!.height * 0.8)
  for (let y = 0; y < height; y += step) {
    await page.evaluate((top) => window.scrollTo(0, top), y)
    await page.waitForTimeout(120)
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(200)
}

/*
  Shows every data-reveal block, then waits for the fonts and the reveal transitions, so measurements
  see the final layout. Sets the class directly: scrolling the page in three languages exceeds the test timeout.
*/
export async function settleLayout(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    const blocks = [...document.querySelectorAll('[data-reveal]')]
    blocks.forEach((el) => el.classList.add('is-visible'))
    await Promise.allSettled(blocks.flatMap((el) => el.getAnimations()).map((a) => a.finished))
  })
}
