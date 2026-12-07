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
