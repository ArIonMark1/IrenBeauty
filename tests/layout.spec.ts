import { test, expect, LANGS, openSite, scrollThrough } from './fixtures'

/*
  Верстка: те саме перевіряється на трьох ширинах (desktop 1440, tablet 820, mobile 390)
  і в усіх трьох мовах (італійські й українські рядки довші за англійські, на них верстка ламається першою).
*/

const SECTIONS = ['home', 'needs', 'services', 'cases', 'about', 'process', 'reviews', 'prices', 'portfolio', 'faq', 'contact', 'booking']

for (const lang of LANGS) {
  test.describe(`мова ${lang}`, () => {
    test.beforeEach(async ({ page }) => {
      await openSite(page, lang)
    })

    test('усі блоки лендінгу на місці, помилок у консолі немає', async ({ page, problems }) => {
      for (const id of SECTIONS) await expect(page.locator(`#${id}`), `#${id}`).toHaveCount(1)
      await expect(page.locator('footer.site-footer')).toHaveCount(1)
      await scrollThrough(page)
      expect(problems).toEqual([])
    })

    test('немає горизонтального скролу', async ({ page }) => {
      await scrollThrough(page)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, 'сторінка ширша за вікно').toBeLessThanOrEqual(1)
    })

    test('жоден видимий елемент не вилазить за праву межу вікна', async ({ page }) => {
      await scrollThrough(page)
      const offenders = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth
        const clipped = (el: Element) => {
          for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
            const o = getComputedStyle(p).overflowX
            if (o !== 'visible') return true
          }
          return false
        }
        const bad: string[] = []
        for (const el of document.querySelectorAll('main *, footer *')) {
          const r = el.getBoundingClientRect()
          if (r.width === 0 || r.height === 0) continue
          if (getComputedStyle(el).position === 'fixed') continue
          if (r.right > vw + 1 && !clipped(el)) {
            bad.push(`${el.tagName.toLowerCase()}.${(el as HTMLElement).className} right=${Math.round(r.right)} vw=${vw}`)
          }
        }
        return bad.slice(0, 10)
      })
      expect(offenders).toEqual([])
    })

    test('футер: списки не виходять за межі своїх колонок', async ({ page }) => {
      const footer = page.locator('footer.site-footer')
      await footer.scrollIntoViewIfNeeded()
      const pairs: [string, string][] = [
        ['nav.footer-col', '.footer-services'],
        ['.footer-main > div.footer-col', '.contact-list'],
      ]
      for (const [parent, child] of pairs) {
        const p = await footer.locator(parent).boundingBox()
        const c = await footer.locator(child).boundingBox()
        expect(p, parent).not.toBeNull()
        expect(c, child).not.toBeNull()
        expect(c!.x, `${child}: ліва межа`).toBeGreaterThanOrEqual(p!.x - 1)
        expect(c!.x + c!.width, `${child}: права межа`).toBeLessThanOrEqual(p!.x + p!.width + 1)
      }
    })

    test('усі картинки завантажилися й мають alt', async ({ page }) => {
      await scrollThrough(page)
      const broken = await page.evaluate(() =>
        [...document.images]
          .filter((img) => img.getClientRects().length > 0)
          .filter((img) => !img.complete || img.naturalWidth === 0 || !img.hasAttribute('alt'))
          .map((img) => img.getAttribute('src') ?? '(без src)'),
      )
      expect(broken).toEqual([])
    })

    test('доступність: один h1, у посилань і кнопок є назва, поля форми мають підписи', async ({ page }) => {
      await expect(page.locator('h1')).toHaveCount(1)
      const unnamed = await page.evaluate(() =>
        [...document.querySelectorAll('a[href], button')]
          .filter((el) => !(el.textContent?.trim() || el.getAttribute('aria-label') || el.getAttribute('title')))
          .map((el) => el.outerHTML.slice(0, 80)),
      )
      expect(unnamed, 'посилання/кнопки без назви').toEqual([])
      const unlabeled = await page.evaluate(() =>
        [...document.querySelectorAll('input, select, textarea')]
          .filter((el) => !el.closest('.form-trap') && !(el as HTMLInputElement).labels?.length)
          .map((el) => el.id || el.getAttribute('name')),
      )
      expect(unlabeled, 'поля без label').toEqual([])
    })

    test('текст не виходить за межі кнопок і підписів', async ({ page }) => {
      await scrollThrough(page)
      const clipped = await page.evaluate(() =>
        [...document.querySelectorAll('.pill, .lang-switch button, .nav a, .results-name')]
          .filter((el) => el.getBoundingClientRect().width > 0 && el.scrollWidth > el.clientWidth + 1)
          .map((el) => `${el.className}: «${el.textContent?.trim().slice(0, 40)}»`),
      )
      expect(clipped).toEqual([])
    })
  })
}

test('<html lang> і title збігаються з мовою сайту', async ({ page }) => {
  for (const lang of LANGS) {
    await page.goto('')
    await page.evaluate((l) => localStorage.setItem('irenbeauty-lang', l), lang)
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    expect(await page.title()).toBeTruthy()
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{40,}/)
  }
})

test.describe('ширини з ТЗ', () => {
  test.beforeEach(() => { test.skip(test.info().project.name !== 'desktop', 'вікно тут задається вручну, достатньо одного проєкту') })

  for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
    test(`${width} px: без горизонтального скролу, шапка вміщується`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      for (const lang of LANGS) {
        await openSite(page, lang)
        const overflow = await page.evaluate(() => {
          const root = document.documentElement
          const tools = document.querySelector('.header-tools')!.getBoundingClientRect()
          return Math.max(root.scrollWidth - root.clientWidth, tools.right - root.clientWidth)
        })
        expect(overflow, lang).toBeLessThanOrEqual(1)
      }
    })
  }
})
