import { readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { test, expect, openSite, scrollThrough } from './fixtures'

/*
  Швидкодія. Дві частини:
  1) бюджети розмірів файлів у dist/ (їх лише читає з диска, браузер не потрібен);
  2) лабораторні метрики в Chromium проти локального preview: FCP, LCP, CLS, обсяг початкового
     завантаження, відсутність чужих запитів і пауза відео поза екраном.
  Це лабораторні числа без обмеження мережі й CPU: вони ловлять регресії (раптово вдвічі важчий бандл,
  фото на 2 МБ, шрифти з чужого сервера), але не замінюють Lighthouse на реальному хостингу.
  Ліміти нижче навмисно мають запас над поточними значеннями.
*/

const DIST = join(process.cwd(), 'dist', 'assets')
const files = () => readdirSync(DIST).map((name) => ({ name, path: join(DIST, name), size: statSync(join(DIST, name)).size }))
const KB = 1024
const MB = 1024 * KB

test.describe('бюджети файлів збірки', () => {
  /* Entry chunk (index-*.js) is what every visitor downloads; lazy chunks (e.g. the booking calendar)
     load only on demand, so they get their own, smaller budget each */
  test('JS: стартовий бандл ≤ 120 КБ, кожен лінивий чанк ≤ 40 КБ у gzip', () => {
    const js = files()
      .filter((f) => extname(f.name) === '.js')
      .map((f) => ({ name: f.name, gz: gzipSync(readFileSync(f.path)).length }))
    const entry = js.filter((f) => f.name.startsWith('index-'))
    expect(entry, 'exactly one entry chunk').toHaveLength(1)
    expect(entry[0].gz, `entry JS gzip: ${(entry[0].gz / KB).toFixed(1)} КБ`).toBeLessThanOrEqual(120 * KB)
    const heavyLazy = js.filter((f) => !f.name.startsWith('index-') && f.gz > 40 * KB)
    expect(heavyLazy.map((f) => `${f.name}: ${(f.gz / KB).toFixed(1)} КБ`)).toEqual([])
  })

  test('CSS ≤ 30 КБ у gzip', () => {
    const gz = files()
      .filter((f) => extname(f.name) === '.css')
      .reduce((sum, f) => sum + gzipSync(readFileSync(f.path)).length, 0)
    expect(gz, `CSS gzip: ${(gz / KB).toFixed(1)} КБ`).toBeLessThanOrEqual(30 * KB)
  })

  test('кожне фото ≤ 250 КБ', () => {
    const heavy = files().filter((f) => /\.(jpe?g|png|webp)$/.test(f.name) && f.size > 250 * KB)
    expect(heavy.map((f) => `${f.name}: ${(f.size / KB).toFixed(0)} КБ`)).toEqual([])
  })

  test('кожне відео ≤ 6 МБ', () => {
    const heavy = files().filter((f) => f.name.endsWith('.mp4') && f.size > 6 * MB)
    expect(heavy.map((f) => `${f.name}: ${(f.size / MB).toFixed(1)} МБ`)).toEqual([])
  })

  test('шрифти йдуть із самого сайту, а не з Google Fonts', () => {
    const html = readFileSync(join(process.cwd(), 'dist', 'index.html'), 'utf8')
    const css = files()
      .filter((f) => extname(f.name) === '.css')
      .map((f) => readFileSync(f.path, 'utf8'))
      .join('\n')
    expect(html + css).not.toMatch(/fonts\.(googleapis|gstatic)\.com/)
    expect(files().some((f) => f.name.endsWith('.woff2'))).toBe(true)
  })
})

test.describe('лабораторні метрики (desktop)', () => {
  test.use({ blockVideo: false })

  test('перше завантаження: FCP, LCP і обсяг даних, жодних чужих запитів', async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin
    const foreign: string[] = []
    let bytes = 0
    page.on('request', (r) => {
      if (!r.url().startsWith(origin) && !r.url().startsWith('data:')) foreign.push(r.url())
    })
    /* Справжній обсяг отриманих байтів (а не content-length: Chrome перериває діапазонні запити відео) */
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Network.enable')
    cdp.on('Network.dataReceived', (e) => {
      bytes += e.dataLength
    })

    await page.addInitScript(() => {
      const w = window as unknown as { __lcp: number }
      w.__lcp = 0
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) w.__lcp = e.startTime
      }).observe({ type: 'largest-contentful-paint', buffered: true })
    })
    await openSite(page, 'it')
    await page.waitForLoadState('load')
    await page.waitForTimeout(1500)

    const m = await page.evaluate(() => ({
      fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0,
      lcp: (window as unknown as { __lcp: number }).__lcp,
    }))
    console.log(`FCP ${m.fcp.toFixed(0)} мс, LCP ${m.lcp.toFixed(0)} мс, початкове завантаження ${(bytes / MB).toFixed(2)} МБ`)

    expect(foreign, 'запити до чужих серверів при завантаженні').toEqual([])
    expect(m.fcp, 'FCP').toBeGreaterThan(0)
    expect(m.fcp, 'FCP, мс').toBeLessThanOrEqual(1800)
    expect(m.lcp, 'LCP, мс').toBeLessThanOrEqual(2500)
    /* Hero-відео (≈ 5,8 МБ) плюс його друга копія для плавного циклу (≈ 5,8 МБ); відео з нижніх блоків сюди не входить */
    expect(bytes, `обсяг першого завантаження: ${(bytes / MB).toFixed(1)} МБ`).toBeLessThanOrEqual(16 * MB)
  })

  test('відео з нижніх блоків не вантажиться на старті', async ({ page }) => {
    const videos: string[] = []
    page.on('request', (r) => {
      if (r.url().endsWith('.mp4')) videos.push(r.url().split('/').pop()!)
    })
    await openSite(page, 'uk')
    await page.waitForTimeout(2500)
    expect(videos.filter((v) => v.startsWith('eyebrow_tatoo')), 'фонове відео «Процедур на відео»').toEqual([])
    expect(videos.some((v) => v.startsWith('hero_video')), 'hero-відео має вантажитись').toBe(true)

    /* а коли до блоку доскролили, воно підвантажується */
    await page.locator('#portfolio').scrollIntoViewIfNeeded()
    await expect.poll(() => videos.some((v) => v.startsWith('eyebrow_tatoo')), { timeout: 10_000 }).toBe(true)
  })

  test('CLS під час прокручування сторінки ≤ 0.1', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __cls: number }
      w.__cls = 0
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
          if (!e.hadRecentInput) w.__cls += e.value
        }
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await openSite(page, 'uk')
    await scrollThrough(page)
    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls)
    console.log(`CLS ${cls.toFixed(4)}`)
    expect(cls).toBeLessThanOrEqual(0.1)
  })

  test('розмір DOM у межах розумного (≤ 3000 вузлів)', async ({ page }) => {
    await openSite(page, 'uk')
    const nodes = await page.evaluate(() => document.getElementsByTagName('*').length)
    console.log(`вузлів DOM: ${nodes}`)
    expect(nodes).toBeLessThanOrEqual(3000)
  })

  test('відео поза екраном стоїть на паузі', async ({ page }) => {
    await openSite(page, 'uk')
    await page.waitForTimeout(800)
    await page.locator('#contact').scrollIntoViewIfNeeded()
    await page.waitForTimeout(800)
    const playingOffscreen = await page.evaluate(() =>
      [...document.querySelectorAll('video')]
        .filter((v) => {
          const r = v.getBoundingClientRect()
          return (r.bottom < 0 || r.top > innerHeight) && !v.paused
        })
        .map((v) => v.currentSrc.split('/').pop()),
    )
    expect(playingOffscreen).toEqual([])
  })

  test('Instagram-плеєри не вантажаться, поки до них не доскролили', async ({ page }) => {
    const frames: string[] = []
    page.on('request', (r) => {
      if (r.url().includes('instagram.com')) frames.push(r.url())
    })
    await openSite(page, 'uk')
    await page.waitForTimeout(1500)
    expect(frames, 'плеєри вантажаться при відкритті сторінки').toEqual([])

    /* а коли секція близько, плеєри з'являються */
    await page.locator('#portfolio').scrollIntoViewIfNeeded()
    await expect.poll(() => frames.length, { timeout: 10_000 }).toBeGreaterThan(0)
  })
})
