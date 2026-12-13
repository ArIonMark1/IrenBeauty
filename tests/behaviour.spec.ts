import type { Page } from '@playwright/test'
import { test, expect, openSite, mockBookingApi, BOOKING_API, SLOTS } from './fixtures'

/* Поведінка: мова, форма запису, сторінка Privacy, автозміна в «Результатах» */

test('без збереженої мови сайт відкривається італійською', async ({ page }) => {
  await page.goto('')
  await expect(page.locator('html')).toHaveAttribute('lang', 'it')
})

test('перемикач мови: порядок IT, EN, UA зліва направо, активна італійська', async ({ page }) => {
  await page.goto('')
  const buttons = page.locator('.lang-switch button')
  await expect(buttons).toHaveText(['IT', 'EN', 'UA'])
  const xs = await buttons.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().x))
  expect(xs, 'buttons go left to right').toEqual([...xs].sort((a, b) => a - b))
  await expect(page.locator('.lang-switch button[lang="it"]')).toHaveAttribute('aria-pressed', 'true')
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
    const phone = page.locator('#booking-phone')
    const valid = () => phone.evaluate((el: HTMLInputElement) => el.checkValidity())
    await phone.fill('abc')
    expect(await valid()).toBe(false)
    await phone.fill('+39 392 114 5460')
    expect(await valid()).toBe(true)
  })

  test('email обов’язковий і перевіряється браузером', async ({ page }) => {
    await openSite(page, 'uk')
    const email = page.locator('#booking-email')
    await expect(email).toHaveAttribute('type', 'email')
    await expect(email).toHaveAttribute('required', '')
    const valid = () => email.evaluate((el: HTMLInputElement) => el.checkValidity())
    for (const bad of ['', 'abc', 'anna@', '@example.com']) {
      await email.fill(bad)
      expect(await valid(), `«${bad}» не має проходити`).toBe(false)
    }
    await email.fill('anna@example.com')
    expect(await valid()).toBe(true)
  })

  test('послуга і згода обов’язкові', async ({ page }) => {
    await openSite(page, 'uk')
    await expect(page.locator('#booking-service')).toHaveAttribute('required', '')
    await expect(page.locator('#booking-consent')).toHaveAttribute('required', '')
    await expect(page.locator('.form-consent a')).toHaveAttribute('href', '#privacy')
  })

  test('без дня й часу форма просить їх обрати і нічого не надсилає', async ({ page }) => {
    const api = await mockBookingApi(page)
    await openSite(page, 'uk')
    await fillContact(page)
    await page.locator('#booking-service').selectOption('0')
    await page.locator('button[type="submit"]').click()
    await expect(page.locator('.form-status')).toHaveClass(/is-error/)
    await expect(page.locator('#booking-date')).toBeFocused()
    expect(api.posted).toEqual([])
  })

  test('заявка з вільним часом іде в API, форма дякує й очищається', async ({ page }) => {
    const api = await mockBookingApi(page)
    await openSite(page, 'it')
    await fillContact(page)
    await page.locator('#booking-service').selectOption('2')
    const day = await pickFirstDay(page)
    await page.locator('#booking-time').selectOption('10:30')
    await page.locator('button[type="submit"]').click()
    await expect(page.locator('.form-status')).not.toHaveClass(/is-error/)
    await expect(page.locator('.form-status')).not.toBeEmpty()
    expect(api.posted).toEqual([{
      serviceId: `${'a'.repeat(23)}2`, date: day, time: '10:30',
      clientName: 'Тест', phone: '+39 392 114 5460', email: 'anna@example.com', comment: '',
      locale: 'it', consent: true, website: '',
    }])
    await expect(page.locator('#booking-name')).toHaveValue('')
    await expect(page.locator('#booking-service')).toHaveValue('')
    await expect(page.locator('#booking-consent')).not.toBeChecked()
  })

  test('якщо час щойно зайняли (409), форма каже про це й скидає час', async ({ page }) => {
    await mockBookingApi(page, { bookingStatus: 409 })
    await openSite(page, 'en')
    await fillContact(page)
    await page.locator('#booking-service').selectOption('1')
    await pickFirstDay(page)
    await page.locator('#booking-time').selectOption('10:00')
    await page.locator('button[type="submit"]').click()
    await expect(page.locator('.form-status')).toHaveClass(/is-error/)
    await expect(page.locator('.form-status')).toContainText('just booked')
    await expect(page.locator('#booking-time')).toHaveValue('')
  })

  test('якщо заявка не дійшла, форма показує помилку, а не «Дякуємо!»', async ({ page }) => {
    await mockBookingApi(page, { bookingStatus: 500 })
    await openSite(page, 'uk')
    await fillContact(page)
    await page.locator('#booking-service').selectOption('0')
    await pickFirstDay(page)
    await page.locator('#booking-time').selectOption('11:00')
    await page.locator('button[type="submit"]').click()
    await expect(page.locator('.form-status')).toHaveClass(/is-error/)
    await expect(page.locator('.form-status')).not.toBeEmpty()
  })

  test('якщо API недоступний, календар каже, що не вдалося завантажити час', async ({ page }) => {
    /* No mock: the fixture aborts every request to the API */
    await openSite(page, 'uk')
    await page.locator('#booking-service').selectOption('0')
    await page.locator('#booking-date').click()
    await expect(page.locator('.date-note')).toHaveClass(/is-error/)
    await expect(page.locator('.rdp-day:not(.rdp-disabled)')).toHaveCount(0)
  })

  test('до відкриття календаря сайт не звертається до API', async ({ page }) => {
    const calls: string[] = []
    page.on('request', (r) => { if (r.url().startsWith(BOOKING_API)) calls.push(r.url()) })
    await mockBookingApi(page)
    await openSite(page, 'uk')
    await page.locator('#booking-service').selectOption('0')
    await page.waitForTimeout(300)
    expect(calls).toEqual([])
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

test.describe('форма запису: дата й час', () => {
  test('дата вимкнена, доки не обрано послугу', async ({ page }) => {
    await openSite(page, 'uk')
    await expect(page.locator('#booking-date')).toBeDisabled()
    await page.locator('#booking-service').selectOption('0')
    await expect(page.locator('#booking-date')).toBeEnabled()
  })

  test('календар: доступні лише дні з вільним часом, тиждень з понеділка', async ({ page }) => {
    const now = new Date()
    const in3 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3)
    const closed = `${in3.getFullYear()}-${String(in3.getMonth() + 1).padStart(2, '0')}-${String(in3.getDate()).padStart(2, '0')}`
    await mockBookingApi(page, { closedDates: [closed] })
    await openSite(page, 'uk')
    await page.locator('#booking-service').selectOption('0')
    await expect(page.locator('#booking-time'), 'time is disabled until a date is picked').toBeDisabled()
    await page.locator('#booking-date').click()
    await expect(page.locator('.date-popover .rdp-root')).toBeVisible()
    await expect(page.locator('.rdp-day:not(.rdp-disabled)').first()).toBeVisible()
    await expect(page.locator('.rdp-weekday').first()).toHaveAttribute('aria-label', 'понеділок')
    const wrong = await page.evaluate((closedDay) => {
      const d = new Date()
      const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      return [...document.querySelectorAll<HTMLElement>('.rdp-day[data-day]:not(.rdp-hidden):not(.rdp-outside)')]
        .filter((cell) => {
          const key = cell.dataset.day!
          const [y, m, day] = key.split('-').map(Number)
          const shouldBeOff = key <= today || new Date(y, m - 1, day).getDay() === 0 || key === closedDay
          return shouldBeOff !== cell.classList.contains('rdp-disabled')
        })
        .map((cell) => cell.dataset.day)
    }, closed)
    expect(wrong, 'days with a wrong enabled/disabled state').toEqual([])
  })

  test('вибір дня й часу, Escape і кнопка «прибрати дату»', async ({ page }) => {
    await mockBookingApi(page)
    await openSite(page, 'en')
    await page.locator('#booking-service').selectOption('0')
    const trigger = page.locator('#booking-date')
    const placeholder = (await trigger.textContent())!.trim()

    await trigger.click()
    await page.keyboard.press('Escape')
    await expect(page.locator('.date-popover')).toHaveCount(0)
    await expect(trigger).toBeFocused()

    await pickFirstDay(page)
    await expect(page.locator('.date-popover'), 'popover closes after a pick').toHaveCount(0)
    await expect(trigger).not.toHaveText(placeholder)
    await expect(page.locator('#booking-time')).toBeEnabled()
    await expect(page.locator('#booking-time option:not([value=""])')).toHaveText(SLOTS)
    await page.locator('#booking-time').selectOption('10:30')

    await page.locator('.date-clear').click()
    await expect(trigger).toHaveText(placeholder)
    await expect(page.locator('#booking-time')).toHaveValue('')
    await expect(page.locator('#booking-time')).toBeDisabled()
  })

  test('інша послуга скидає вибрані день і час', async ({ page }) => {
    await mockBookingApi(page)
    await openSite(page, 'uk')
    await page.locator('#booking-service').selectOption('0')
    await pickFirstDay(page)
    await page.locator('#booking-time').selectOption('10:00')
    await page.locator('#booking-service').selectOption('3')
    await expect(page.locator('.date-clear')).toHaveCount(0)
    await expect(page.locator('#booking-time')).toBeDisabled()
  })

  test('відкритий календар не виходить за межі екрана', async ({ page }) => {
    await mockBookingApi(page)
    await openSite(page, 'it')
    await page.locator('#booking-service').selectOption('0')
    await page.locator('#booking-date').click()
    await expect(page.locator('.date-popover .rdp-root')).toBeVisible()
    const box = (await page.locator('.date-popover').boundingBox())!
    const width = page.viewportSize()!.width
    expect(box.x, 'left edge').toBeGreaterThanOrEqual(0)
    expect(box.x + box.width, 'right edge').toBeLessThanOrEqual(width)
  })
})

/* Name, phone, email and the consent box: everything a valid request needs apart from service and slot */
async function fillContact(page: Page) {
  await page.locator('#booking-name').fill('Тест')
  await page.locator('#booking-phone').fill('+39 392 114 5460')
  await page.locator('#booking-email').fill('anna@example.com')
  await page.locator('#booking-consent').check()
}

/* Opens the calendar, picks the first free day and returns it as YYYY-MM-DD */
async function pickFirstDay(page: Page) {
  await page.locator('#booking-date').click()
  const cell = page.locator('.rdp-day:not(.rdp-disabled)').first()
  const day = (await cell.getAttribute('data-day'))!
  await cell.locator('.rdp-day_button').click()
  return day
}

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
