import { test, expect, openSite } from './fixtures'

/* Поведінка: мова, форма запису, сторінка Privacy, автозміна в «Результатах» */

test('без збереженої мови сайт відкривається італійською', async ({ page }) => {
  await page.goto('')
  await expect(page.locator('html')).toHaveAttribute('lang', 'it')
})

test('перемикач мови змінює тексти й запам’ятовується після перезавантаження', async ({ page }) => {
  await page.goto('')
  await page.locator('.lang-switch button[lang="en"]').click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('#about-title')).toContainText('Irina')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test.describe('форма запису', () => {
  test('невірний телефон не проходить валідацію браузера', async ({ page }) => {
    await openSite(page, 'uk')
    await page.locator('#booking-name').fill('Тест')
    await page.locator('#booking-phone').fill('abc')
    const valid = await page.locator('form.booking-form').evaluate((f: HTMLFormElement) => f.checkValidity())
    expect(valid).toBe(false)
    await page.locator('#booking-phone').fill('+39 392 114 5460')
    expect(await page.locator('form.booking-form').evaluate((f: HTMLFormElement) => f.checkValidity())).toBe(true)
  })

  test('якщо заявка не дійшла, форма показує помилку, а не «Дякуємо!»', async ({ page }) => {
    /* Усі зовнішні запити блоковані fixture-ою, тож Worker «недоступний»; а поки BOOKING_URL порожній, запиту взагалі немає */
    await openSite(page, 'uk')
    await page.locator('#booking-name').fill('Тест')
    await page.locator('#booking-phone').fill('+39 392 114 5460')
    await page.locator('button[type="submit"]').click()
    await expect(page.locator('.form-status')).toHaveClass(/is-error/)
    await expect(page.locator('.form-status')).not.toBeEmpty()
  })

  test('вибір послуги у футері підставляє її у форму', async ({ page }) => {
    await openSite(page, 'uk')
    const link = page.locator('.footer-services a').nth(1)
    const title = (await link.textContent())!.trim()
    await link.click()
    await expect(page.locator('#booking-service')).toHaveValue('1')
    await expect(page.locator('#booking-service option:checked')).toHaveText(title)
  })

  test('поле-пастка для ботів сховане від людей', async ({ page }) => {
    await openSite(page, 'uk')
    /* поле винесене за межі екрана (left:-10000px), тож Playwright вважає його «видимим»; перевіряємо позицію */
    const box = await page.locator('.form-trap').boundingBox()
    expect(box!.x + box!.width, 'поле-пастка має бути за лівим краєм екрана').toBeLessThanOrEqual(0)
    await expect(page.locator('.form-trap')).toHaveAttribute('aria-hidden', 'true')
    await expect(page.locator('#booking-website')).toHaveAttribute('tabindex', '-1')
  })
})

test('сторінка Privacy відкривається за #privacy напряму', async ({ page }) => {
  await openSite(page, 'it', '#privacy')
  await expect(page.locator('#privacy-title')).toBeVisible()
  await expect(page.locator('#home')).toHaveCount(0)
})

test('посилання з футера відкриває Privacy, а «назад» повертає на лендінг', async ({ page }) => {
  await openSite(page, 'it')
  await page.locator('.footer-legal').click()
  await expect(page.locator('#privacy-title')).toBeVisible()
  await expect(page.locator('#home')).toHaveCount(0)
  await page.goBack()
  await expect(page.locator('#home')).toHaveCount(1)
})

test.describe('«Результати»: автозміна пунктів', () => {
  test.skip(({ isMobile }) => !!isMobile, 'на телефоні блок гортається свайпом, а таймер той самий; достатньо десктопа й планшета')

  const active = (page: import('@playwright/test').Page) =>
    page.evaluate(() => [...document.querySelectorAll('.results-list li')].findIndex((li) => li.classList.contains('is-active')))

  test('пункти змінюються лише тоді, коли блок у полі зору', async ({ page }) => {
    test.slow()
    await openSite(page, 'uk')
    /* блок поза екраном: за час, більший за INTERVAL (6,5 с), активний пункт не міняється */
    const before = await active(page)
    await page.waitForTimeout(7500)
    expect(await active(page), 'змінився поза полем зору').toBe(before)
    expect(await page.locator('.results-progress').count()).toBe(0)

    await page.locator('.results-stage').scrollIntoViewIfNeeded()
    await expect.poll(() => active(page), { timeout: 10_000, message: 'не змінився у полі зору' }).not.toBe(before)
  })
})
