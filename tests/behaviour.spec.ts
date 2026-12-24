import type { Page } from '@playwright/test'
import { test, expect, openSite, mockBookingApi, BOOKING_API, CONSULTATION_ID, SLOTS } from './fixtures'

/* Поведінка: мова, форма запису, сторінка Privacy, запитання, послуги, приклади робіт */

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

const TOPIC_VALUES = ['general', 'skincare', 'pmu', 'microneedling', 'acne', 'body', 'removal']

test.describe('форма запиту на консультацію', () => {
  test('сім тем, за замовчуванням «хочу пораду»', async ({ page }) => {
    await openSite(page, 'it')
    const select = page.locator('#booking-topic')
    await expect(select).toHaveValue('general')
    expect(await select.locator('option').evaluateAll((els) => els.map((el) => (el as HTMLOptionElement).value))).toEqual(TOPIC_VALUES)
    await expect(select.locator('option').first()).toHaveText('Vorrei un consiglio')
  })

  test('порожня форма показує помилки текстом, фокус на першій, нічого не надсилає', async ({ page }) => {
    const api = await mockBookingApi(page)
    await openSite(page, 'it')
    await page.locator('button[type="submit"]').click()
    await expect(page.locator('#booking-date')).toBeFocused()
    await expect(page.locator('#booking-slot-error')).toHaveText('Scegli un giorno e un orario.')
    await expect(page.locator('#booking-email-error')).toHaveText('Inserisci un indirizzo email valido.')
    await expect(page.locator('#booking-email')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.locator('#booking-consent-error')).toBeVisible()
    expect(api.posted).toEqual([])
  })

  test('невірний телефон і email не проходять', async ({ page }) => {
    const api = await mockBookingApi(page)
    await openSite(page, 'en')
    await fillContact(page)
    await pickSlot(page, '10:00')
    await page.locator('#booking-phone').fill('abc')
    await page.locator('button[type="submit"]').click()
    await expect(page.locator('#booking-phone')).toBeFocused()
    await page.locator('#booking-phone').fill('+39 392 114 5460')
    await page.locator('#booking-email').fill('anna@')
    await page.locator('button[type="submit"]').click()
    await expect(page.locator('#booking-email')).toBeFocused()
    expect(api.posted).toEqual([])
  })

  test('запит з темою йде в API, форма дякує, показує резюме й очищається', async ({ page }) => {
    const api = await mockBookingApi(page)
    await openSite(page, 'it')
    await fillContact(page)
    await page.locator('#booking-topic').selectOption('microneedling')
    const day = await pickSlot(page, '10:30')
    await expect(page.locator('.form-summary')).toHaveText(`Consulenza · Microneedling · ${day.split('-').reverse().join('/')} · 10:30`)
    await page.locator('button[type="submit"]').click()
    await expect(page.locator('.form-status')).toContainText('Grazie, ho ricevuto la tua richiesta.')
    await expect(page.locator('.form-status')).toContainText('· 10:30')
    expect(api.posted).toEqual([{
      serviceId: CONSULTATION_ID, topic: 'microneedling', date: day, time: '10:30',
      clientName: 'Тест', phone: '+39 392 114 5460', email: 'anna@example.com', comment: '',
      locale: 'it', consent: true, website: '',
    }])
    await expect(page.locator('#booking-name')).toHaveValue('')
    await expect(page.locator('#booking-topic')).toHaveValue('general')
    await expect(page.locator('#booking-consent')).not.toBeChecked()
  })

  test('409: тема, день і контакти лишаються, скидається тільки час', async ({ page }) => {
    await mockBookingApi(page, { bookingStatus: 409 })
    await openSite(page, 'en')
    await fillContact(page)
    await page.locator('#booking-topic').selectOption('pmu')
    await pickSlot(page, '10:00')
    await page.locator('button[type="submit"]').click()
    await expect(page.locator('.form-status')).toContainText('no longer available')
    await page.locator('.form-status button').click()
    await expect(page.locator('#booking-time')).toBeFocused()
    await expect(page.locator('#booking-time')).toHaveValue('')
    await expect(page.locator('#booking-topic')).toHaveValue('pmu')
    await expect(page.locator('.date-clear')).toHaveCount(1)
    await expect(page.locator('#booking-name')).toHaveValue('Тест')
  })

  test('збій надсилання: дані не стираються, є WhatsApp', async ({ page }) => {
    await mockBookingApi(page, { bookingStatus: 500 })
    await openSite(page, 'uk')
    await fillContact(page)
    await pickSlot(page, '11:00')
    await page.locator('button[type="submit"]').click()
    await expect(page.locator('.form-status')).toHaveClass(/is-error/)
    await expect(page.locator('.form-status a')).toHaveAttribute('href', /wa\.me\/393921145460\?text=/)
    await mockBookingApi(page)
    await expect(page.locator('#booking-name')).toHaveValue('Тест')
    /* «Спробувати ще» надсилає ті самі дані */
    await page.locator('.form-status button').click()
    await expect(page.locator('.form-status')).toContainText('Дякую')
  })

  test('API недоступний: пояснення, «Riprova» і WhatsApp', async ({ page }) => {
    /* No mock: the fixture aborts every request to the API */
    await openSite(page, 'it')
    await page.locator('#booking-date').click()
    await expect(page.locator('.date-note')).toHaveText('Non riesco a mostrarti gli orari. Riprova o scrivimi su WhatsApp.')
    await expect(page.locator('.date-fallback button')).toHaveText('Riprova')
    await expect(page.locator('.date-fallback a')).toHaveAttribute('href', /text=Ciao%20Irina%2C%20non%20riesco/)
    await expect(page.locator('.rdp-day:not(.rdp-disabled)')).toHaveCount(0)
  })

  test('зміна мови не губить введене', async ({ page }) => {
    await mockBookingApi(page)
    await openSite(page, 'it')
    await fillContact(page)
    await page.locator('#booking-topic').selectOption('body')
    await pickSlot(page, '10:30')
    await page.locator('.lang-switch button[lang="en"]').click()
    await expect(page.locator('#booking-name')).toHaveValue('Тест')
    await expect(page.locator('#booking-time')).toHaveValue('10:30')
    await expect(page.locator('#booking-topic')).toHaveValue('body')
  })

  test('до відкриття календаря сайт не звертається до API', async ({ page }) => {
    const calls: string[] = []
    page.on('request', (r) => { if (r.url().startsWith(BOOKING_API)) calls.push(r.url()) })
    await mockBookingApi(page)
    await openSite(page, 'uk')
    await page.locator('#booking-topic').selectOption('pmu')
    await page.waitForTimeout(300)
    expect(calls).toEqual([])
  })

  test('послуга у футері відкриває її опис і не міняє тему форми', async ({ page }) => {
    await openSite(page, 'uk')
    const links = page.locator('.footer-services a')
    await expect(links).toHaveCount(6)
    for (const link of await links.all()) {
      const title = (await link.textContent())!.trim()
      await link.click()
      await expect(page.locator('.results-list li.is-active .results-name')).toHaveText(title)
    }
    await expect(page.locator('#booking-topic')).toHaveValue('general')
  })

  test('кнопка в кожній послузі веде до форми з її темою', async ({ page }) => {
    await openSite(page, 'it')
    const rows = page.locator('.results-list li')
    await expect(rows).toHaveCount(6)
    for (const [i, topic] of TOPIC_VALUES.slice(1).entries()) {
      await rows.nth(i).locator('.results-item').click()
      await rows.nth(i).locator('.results-book').click()
      await expect(page.locator('#booking-topic')).toHaveValue(topic)
    }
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

test.describe('перший екран', () => {
  for (const [width, height] of [[360, 740], [390, 844]] as const) {
    test(`${width}×${height}: обидві кнопки видимі без прокрутки`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      for (const lang of ['it', 'uk', 'en'] as const) {
        await openSite(page, lang)
        for (const selector of ['.hero-overline', '.hero-actions .pill-primary', '.hero-actions .pill-outline']) {
          const box = (await page.locator(selector).boundingBox())!
          expect(box.y + box.height, `${lang} ${selector}`).toBeLessThanOrEqual(height)
        }
      }
    })
  }

  test('немає зірок оцінки й обіцянки повернення коштів', async ({ page }) => {
    await openSite(page, 'it')
    await expect(page.locator('main')).not.toContainText('★')
    await expect(page.locator('main')).not.toContainText('rimborso')
  })
})

test.describe('форма: день і час', () => {
  test('час вимкнений, доки не обрано день', async ({ page }) => {
    await openSite(page, 'uk')
    await expect(page.locator('#booking-date')).toBeEnabled()
    await expect(page.locator('#booking-time')).toBeDisabled()
  })

  test('календар: доступні лише дні з вільним часом, тиждень з понеділка', async ({ page }) => {
    const now = new Date()
    const in3 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3)
    const closed = `${in3.getFullYear()}-${String(in3.getMonth() + 1).padStart(2, '0')}-${String(in3.getDate()).padStart(2, '0')}`
    await mockBookingApi(page, { closedDates: [closed] })
    await openSite(page, 'uk')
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

  test('інша тема не скидає день і час', async ({ page }) => {
    await mockBookingApi(page)
    await openSite(page, 'uk')
    await pickSlot(page, '10:00')
    await page.locator('#booking-topic').selectOption('removal')
    await expect(page.locator('#booking-time')).toHaveValue('10:00')
  })

  test('відкритий календар не виходить за межі екрана', async ({ page }) => {
    await mockBookingApi(page)
    await openSite(page, 'it')
    await page.locator('#booking-date').click()
    await expect(page.locator('.date-popover .rdp-root')).toBeVisible()
    const box = (await page.locator('.date-popover').boundingBox())!
    const width = page.viewportSize()!.width
    expect(box.x, 'left edge').toBeGreaterThanOrEqual(0)
    expect(box.x + box.width, 'right edge').toBeLessThanOrEqual(width)
  })
})

/* Name, phone, email and the consent box: everything a valid request needs apart from the slot */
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

async function pickSlot(page: Page, time: string) {
  const day = await pickFirstDay(page)
  await page.locator('#booking-time').selectOption(time)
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

const openName = (page: Page) => page.locator('.results-list li.is-active .results-name')

test('послуги: першим відкрито догляд; ні час, ні наведення не міняють пункт', async ({ page }) => {
  await openSite(page, 'it')
  await expect(openName(page)).toHaveText('Cura del viso')
  await page.locator('.results-item').nth(2).hover()
  await page.locator('.results-stage').scrollIntoViewIfNeeded()
  await page.waitForTimeout(7000)
  await expect(openName(page)).toHaveText('Cura del viso')
  await page.locator('.results-item').nth(2).press('Enter')
  await expect(openName(page)).toHaveText('Microneedling')
})

test('запитання: кожне відкриває свою послугу з фокусом; тема доходить до форми, «порада» скидає її', async ({ page }) => {
  await openSite(page, 'it')
  const questions = page.locator('#needs details')
  await expect(questions).toHaveCount(5)
  await expect(questions.first()).toHaveAttribute('open', '')
  await questions.nth(3).locator('summary').click()
  await expect(page.locator('#needs details[open]')).toHaveCount(1)
  await expect(questions.first()).not.toHaveAttribute('open')
  for (const [i, key] of ['skincare', 'skincare', 'pmu', 'acne', 'body'].entries()) {
    if (!(await questions.nth(i).getAttribute('open').then((v) => v !== null))) await questions.nth(i).locator('summary').click()
    await questions.nth(i).locator('.qa-link').click()
    const heading = page.locator(`#service-${key}`)
    await expect(heading).toBeFocused()
    await expect(heading).toHaveAttribute('aria-expanded', 'true')
    /* the heading stops below the sticky header, inside the window */
    await expect.poll(async () => {
      const [top, bottom] = await page.evaluate((id) => [
        document.getElementById(id)!.getBoundingClientRect().top, document.querySelector('.site-header')!.getBoundingClientRect().bottom,
      ], `service-${key}`)
      return top >= bottom - 1 && top < bottom + 60
    }).toBe(true)
  }
  await expect(page.locator('#booking-topic')).toHaveValue('general')
  await page.locator('.results-list li.is-active .results-book').click()
  await expect(page.locator('#booking-topic')).toHaveValue('body')
  await page.locator('#services .section-heading .pill').click()
  await expect(page.locator('#booking-topic')).toHaveValue('general')
})

test('FAQ: вісім запитань, усі згорнуті, кілька відповідей відкриті одночасно', async ({ page }) => {
  await openSite(page, 'uk')
  const items = page.locator('#faq details')
  await expect(items).toHaveCount(8)
  await expect(page.locator('#faq details[open]')).toHaveCount(0)
  await items.nth(0).locator('summary').press('Enter')
  await items.nth(1).locator('summary').press('Enter')
  await expect(page.locator('#faq details[open]')).toHaveCount(2)
})

test('приклад робіт: збільшення, Esc закриває й повертає фокус на фото', async ({ page }) => {
  await openSite(page, 'it')
  const segments = page.locator('#cases .slider-dot')
  await segments.nth(1).click()
  const photo = page.locator('.case-photo').nth(1)
  await photo.click()
  await expect(page.locator('#cases .photo-zoom img')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#cases .photo-zoom')).not.toBeVisible()
  await expect(photo).toBeFocused()
  await segments.nth(0).click()
  await page.locator('.case .qa-link').nth(0).click()
  await expect(page.locator('#booking-topic')).toHaveValue('removal')
})

test('відгуки: сім карток, гортання стрілками, поділками й клавішами', async ({ page }) => {
  await openSite(page, 'uk')
  const deck = page.locator('#reviews .slider')
  const current = deck.locator('.slider-slide.is-active strong')
  await expect(deck.locator('.slider-slide')).toHaveCount(7)
  await expect(current).toHaveText('Катя')
  await deck.getByRole('button', { name: 'Наступний слайд' }).click()
  await expect(current).toHaveText('Наташа')
  await page.keyboard.press('ArrowLeft')
  await expect(current).toHaveText('Катя')
  await deck.locator('.slider-dot').nth(6).click()
  await expect(current).toHaveText('Катя Гафтон')
})

test('слайд-шоу не гортаються самі', async ({ page }) => {
  await openSite(page, 'it')
  for (const id of ['cases', 'reviews']) {
    await page.locator(`#${id} .slider`).scrollIntoViewIfNeeded()
    await page.waitForTimeout(8000)
    await expect(page.locator(`#${id} .slider-counter b`)).toHaveText('01')
  }
})

test('сертифікати: п’ять, кожен збільшується, Esc повертає фокус', async ({ page }) => {
  await openSite(page, 'it')
  const photos = page.locator('.cert-photo')
  await expect(photos).toHaveCount(5)
  const counter = page.locator('#certificates .slider-counter b')
  const deck = (await counter.count()) > 0
  for (let i = 0; i < 5; i++) {
    if (deck) await expect(counter).toHaveText(`0${i + 1}`)
    const photo = photos.nth(i)
    await photo.click()
    await expect(page.locator('#certificates .photo-zoom img')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('#certificates .photo-zoom')).not.toBeVisible()
    await expect(photo).toBeFocused()
    if (deck) await page.locator('#certificates .slider-arrows button').last().click()
  }
})

test('сертифікати на телефоні: свайп гортає і не відкриває фото', async ({ page }, info) => {
  test.skip(info.project.name === 'desktop', 'на ПК картки стоять у ряд')
  await openSite(page, 'it')
  const photo = page.locator('.cert-photo').first()
  await photo.scrollIntoViewIfNeeded()
  const box = (await photo.boundingBox())!
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2, { steps: 5 })
  await page.mouse.up()
  await expect(page.locator('#certificates .slider-counter b')).toHaveText('02')
  await expect(page.locator('#certificates .photo-zoom')).not.toBeVisible()
})

test('«Про мене»: п’ять абзаців, кнопка веде до форми, посилання у WhatsApp', async ({ page }) => {
  await openSite(page, 'uk')
  await expect(page.locator('.about-text')).toHaveCount(5)
  await expect(page.locator('.about-text strong')).toHaveText('«Що вам найбільше подобається у своєму обличчі?»')
  await expect(page.locator('#about .pill-primary')).toHaveAttribute('href', '#booking')
  await expect(page.locator('#about .qa-link')).toHaveAttribute('href', /wa\.me/)
})

test('кроки консультації: на телефоні тінь є одразу, на ПК лише під курсором', async ({ page }, info) => {
  await openSite(page, 'it')
  const shadow = await page.locator('.process-steps .card').first().evaluate((el) => getComputedStyle(el).boxShadow)
  if (info.project.name === 'desktop') expect(shadow).toBe('none')
  else expect(shadow).not.toBe('none')
})

test('меню: шість пунктів у порядку сторінки, Escape закриває його', async ({ page }) => {
  await openSite(page, 'it')
  const hrefs = await page.locator('#main-nav a').evaluateAll((els) => els.map((el) => el.getAttribute('href')))
  expect(hrefs).toEqual(['#services', '#cases', '#about', '#reviews', '#process', '#faq'])
  const toggle = page.locator('.menu-toggle')
  if (!(await toggle.isVisible())) return
  await toggle.click()
  await expect(page.locator('#main-nav')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#main-nav')).not.toBeVisible()
  await expect(toggle).toBeFocused()
})

test('календар: у місяці без вільного часу є перехід до наступного', async ({ page }) => {
  const now = new Date()
  const closedDates = Array.from({ length: 62 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), 1 + i)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  })
  await mockBookingApi(page, { closedDates })
  await openSite(page, 'it')
  await page.locator('#booking-date').click()
  await expect(page.locator('.date-note')).toContainText('Non ci sono orari disponibili')
  const caption = page.locator('.rdp-caption_label')
  const before = await caption.textContent()
  await page.getByRole('button', { name: 'Vai al mese successivo', exact: true }).last().click()
  await expect(caption).not.toHaveText(before!)
})
