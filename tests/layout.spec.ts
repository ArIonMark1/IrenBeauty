import type { Page } from '@playwright/test'
import { test, expect, LANGS, openSite, scrollThrough, settleLayout } from './fixtures'

/*
  Верстка: те саме перевіряється на трьох ширинах (desktop 1440, tablet 820, mobile 390)
  і в усіх трьох мовах (італійські й українські рядки довші за англійські, на них верстка ламається першою).
*/

const SECTIONS = ['home', 'needs', 'services', 'cases', 'about', 'certificates', 'reviews', 'portfolio', 'process', 'prices', 'faq', 'contact', 'booking']

for (const lang of LANGS) {
  test.describe(`мова ${lang}`, () => {
    test.beforeEach(async ({ page }) => {
      await openSite(page, lang)
    })

    test('усі блоки лендінгу на місці, помилок у консолі немає', async ({ page, problems }) => {
      for (const id of SECTIONS) await expect(page.locator(`#${id}`), `#${id}`).toHaveCount(1)
      const order = await page.evaluate((ids) => [...document.querySelectorAll('[id]')].map((el) => el.id).filter((id) => ids.includes(id)), SECTIONS)
      expect(order, 'порядок блоків з ТЗ').toEqual(SECTIONS)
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

    test('сусідні блоки не наїжджають один на одного, вміст не виходить за рамки', async ({ page }) => {
      await scrollThrough(page)
      expect(await layoutProblems(page)).toEqual([])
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

    test('фото: завантажено файл, що відповідає розміру на екрані', async ({ page }) => {
      await scrollThrough(page)
      /* drawn: photo width before object-fit crops it; the file may be at most one step (x1.7) larger than needed */
      const wrong = await page.evaluate(() =>
        [...document.images]
          .filter((img) => img.srcset && img.getClientRects().length > 0 && img.complete)
          .map((img) => {
            const ratio = Number(img.getAttribute('width')) / Number(img.getAttribute('height'))
            const fit = getComputedStyle(img).objectFit
            const [w, h] = [img.offsetWidth, img.offsetHeight * ratio]
            const drawn = (fit === 'cover' ? Math.max(w, h) : fit === 'contain' ? Math.min(w, h) : w) * devicePixelRatio
            const widths = img.srcset.split(', ').map((s) => parseInt(s.split(' ')[1]))
            const file = widths.find((width) => img.srcset.includes(`${img.currentSrc.replace(location.origin, '')} ${width}w`)) ?? 0
            const needed = widths.find((width) => width >= drawn) ?? widths.at(-1)!
            return { photo: img.currentSrc.split('/').pop(), drawn: Math.round(drawn), file, needed }
          })
          .filter(({ drawn, file, needed }) => file < Math.min(drawn, needed) * 0.85 || file > needed * 1.7),
      )
      expect(wrong).toEqual([])
    })

    test('сертифікати: однакові картки, назви й дати на одних лініях', async ({ page }, info) => {
      await scrollThrough(page)
      const deck = info.project.name !== 'desktop'
      await expect(page.locator('.cert-deck')).toHaveCount(deck ? 1 : 0)
      const cards = await page.locator('.cert-card').evaluateAll((els) => els.map((el) => {
        const box = (node: Element) => ({ w: (node as HTMLElement).offsetWidth, h: (node as HTMLElement).offsetHeight, top: (node as HTMLElement).getBoundingClientRect().top })
        return { card: box(el), photo: box(el.querySelector('.cert-photo')!), title: box(el.querySelector('h3')!), date: box(el.querySelector('.cert-date')!) }
      }))
      expect(cards).toHaveLength(5)
      const spread = (values: number[]) => Math.max(...values) - Math.min(...values)
      for (const get of [(c: typeof cards[0]) => c.card.w, (c: typeof cards[0]) => c.card.h, (c: typeof cards[0]) => c.photo.w, (c: typeof cards[0]) => c.photo.h]) {
        expect(spread(cards.map(get))).toBeLessThanOrEqual(1)
      }
      if (deck) return
      expect(spread(cards.map((c) => c.title.top))).toBeLessThanOrEqual(1)
      expect(spread(cards.map((c) => c.date.top))).toBeLessThanOrEqual(1)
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

/* Sections stacked without overlap; text, buttons and photos inside their section; text inside its card */
function layoutProblems(page: Page) {
  return page.evaluate(() => {
    const bad: string[] = []
    const name = (el: Element) => `${el.tagName.toLowerCase()}.${el.className} «${el.textContent?.trim().slice(0, 30)}»`
    const outside = (el: Element, box: Element) => {
      const a = el.getBoundingClientRect(), b = box.getBoundingClientRect()
      return a.width > 0 && a.height > 0 && (a.left < b.left - 1 || a.right > b.right + 1 || a.top < b.top - 1 || a.bottom > b.bottom + 1)
    }
    const blocks = [...document.querySelectorAll('main > section, main > footer')]
    blocks.slice(1).forEach((el, i) => {
      if (el.getBoundingClientRect().top < blocks[i].getBoundingClientRect().bottom - 1) bad.push(`overlap: #${blocks[i].id} / #${el.id}`)
    })
    for (const block of blocks) {
      /* the video block moves content out of view on purpose */
      if (block.id === 'portfolio') continue
      for (const el of block.querySelectorAll('h1, h2, h3, p, a, button, img, dt, dd')) {
        if (el.closest('.form-trap, [inert], [aria-hidden="true"], dialog, details:not([open])')) continue
        if (outside(el, block)) bad.push(`outside #${block.id}: ${name(el)}`)
      }
    }
    for (const card of document.querySelectorAll('.card, .booking-form, .case-label, .review, .about-detail, .cert-card')) {
      if (card.closest('[inert]')) continue
      for (const el of card.querySelectorAll('h2, h3, p, a, button, blockquote, label, input, select, img')) {
        if (!el.closest('.form-trap') && outside(el, card)) bad.push(`outside card ${card.className}: ${name(el)}`)
      }
    }
    return bad.slice(0, 10)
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

  for (const width of [320, 360, 390, 430, 768, 1024, 1161, 1201, 1440]) {
    test(`${width} px: без горизонтального скролу, шапка вміщується`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      for (const lang of LANGS) {
        await openSite(page, lang)
        await settleLayout(page)
        const overflow = await page.evaluate(() => {
          const root = document.documentElement
          const tools = document.querySelector('.header-tools')!.getBoundingClientRect()
          return Math.max(root.scrollWidth - root.clientWidth, tools.right - root.clientWidth)
        })
        expect(overflow, lang).toBeLessThanOrEqual(1)
        expect(await layoutProblems(page), `${lang} ${width}`).toEqual([])
      }
    })
  }
})
