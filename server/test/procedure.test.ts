import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import type { BotConfig, Context } from 'grammy'
import { DateTime } from 'luxon'
import { Booking } from '../src/models/Booking.js'
import { SlotLock } from '../src/models/SlotLock.js'
import { setCalendar } from '../src/calendar/gateway.js'
import { setMailer } from '../src/email/gateway.js'
import { emailsSettled } from '../src/email/notify.js'
import { ActionError, assignProcedure, confirmBooking, rescheduleBooking } from '../src/booking/actions.js'
import { createPendingBooking } from '../src/booking/createPending.js'
import { createTelegram, type TelegramBundle } from '../src/telegram/bot.js'
import { ACTIONS, decodeCallback, encodeCallback, signingKey } from '../src/telegram/callbackData.js'
import { bookingBody, pastWorkday, resetDb, serviceId, startDb, testApp, upcomingWorkday } from './helpers.js'
import { FakeCalendar } from './fakeCalendar.js'
import { FakeMailer } from './fakeMailer.js'

const MASTER = 1001
const SECRET = 'test_webhook_secret_0123456789_abcdef'
const KEY = signingKey(SECRET)

type Button = { text: string; callback_data: string }
type Call = { method: string; payload: Record<string, unknown> }

let stop: () => Promise<void>
let cal: FakeCalendar
let mail: FakeMailer
let tg: TelegramBundle
let calls: Call[]
const app = testApp()

beforeAll(async () => {
  stop = await startDb()
})
afterAll(async () => {
  await stop()
})
beforeEach(async () => {
  await resetDb()
  setCalendar((cal = new FakeCalendar()))
  setMailer((mail = new FakeMailer()))
  calls = []
  const botInfo = { id: 42, is_bot: true, first_name: 'Bot', username: 'test_bot' } as unknown as BotConfig<Context>['botInfo']
  tg = createTelegram({ token: '123:TEST', masterChatId: String(MASTER), webhookSecret: SECRET, botInfo })
  tg.bot.api.config.use(async (_prev, method, payload) => {
    calls.push({ method, payload: payload as Record<string, unknown> })
    return { ok: true, result: true } as never
  })
})
afterEach(async () => {
  await emailsSettled()
  setCalendar(null)
  setMailer(null)
})

const rome = (date: string, time: string) => DateTime.fromISO(`${date}T${time}`, { zone: 'Europe/Rome' }).toJSDate()
const last = (method: string) => calls.filter((c) => c.method === method).at(-1)
const card = () => String(last('editMessageText')!.payload.text)
const answer = () => last('answerCallbackQuery')?.payload.text
const buttons = () => (last('editMessageText')!.payload.reply_markup as { inline_keyboard: Button[][] }).inline_keyboard.flat()
const button = (text: string) => {
  const b = buttons().find((x) => x.text.includes(text))
  if (!b) throw new Error(`No button "${text}" among: ${buttons().map((x) => x.text).join(', ')}`)
  return b.callback_data
}

const press = (data: string) =>
  tg.bot.handleUpdate({
    update_id: 1,
    callback_query: {
      id: '1', from: { id: MASTER, is_bot: false, first_name: 'I' }, chat_instance: 'ci', data,
      message: { message_id: 77, date: 0, chat: { id: MASTER, type: 'private', first_name: 'I' }, text: 'card' },
    },
  } as never)

async function consultation(time = '10:00', date = upcomingWorkday(), extra: Record<string, unknown> = {}) {
  const body = bookingBody(await serviceId('consultation'), date, time, { topic: 'pmu', ...extra })
  const res = await request(app).post('/api/bookings').send(body).expect(201)
  return res.body.bookingId as string
}

const reason = (p: Promise<unknown>) => p.then(() => 'no error', (e: unknown) => (e instanceof ActionError ? e.reason : String(e)))
const get = async (id: string) => (await Booking.findById(id).lean())!

describe('assigning a procedure with the buttons', () => {
  it.each(['pending', 'confirmed'])('turns a %s consultation into a procedure on another day', async (status) => {
    const oldDate = upcomingWorkday(3)
    const newDate = upcomingWorkday(5)
    const id = await consultation('10:00', oldDate)
    if (status === 'confirmed') await confirmBooking(id)

    await press(encodeCallback(KEY, ACTIONS.back, id))
    await press(button('Призначити процедуру'))
    expect(buttons().map((b) => b.text)).toEqual([
      'Перманентний макіяж', 'Догляд за шкірою', 'Мікронідлінг', 'Естетика та корекція тіла',
      'Лікування пігментації та АКНЕ', 'Виведення перманентного макіяжу та тату', '← Назад',
    ])
    await press(button('Перманентний макіяж'))
    expect(buttons().map((b) => b.text)).toEqual(['60 хв', '✓ 90 хв', '120 хв', '150 хв', '180 хв', '← Процедури', '← До заявки'])
    await press(button('150 хв'))
    expect((await get(id)).topic).toBe('pmu') // nothing changes before the time is tapped
    await press(button(DateTime.fromISO(newDate).toFormat('dd.MM')))
    expect(card()).toContain('Перманентний макіяж, 150 хв')
    expect(buttons().every((b) => Buffer.byteLength(b.callback_data) <= 64)).toBe(true)
    expect(buttons().map((b) => b.text)).toContain('15:00') // 150 + 30 min end at 18:00
    expect(buttons().map((b) => b.text)).not.toContain('15:30')
    await press(button('14:00'))

    expect(answer()).toBe('Процедуру призначено.')
    const b = await get(id)
    expect(b).toMatchObject({
      status: 'confirmed', topic: null, serviceNameSnapshot: 'Перманентний макіяж',
      startsAt: rome(newDate, '14:00'), appointmentEndsAt: rome(newDate, '16:30'), occupiedEndsAt: rome(newDate, '17:00'),
    })
    expect(String(b.serviceId)).toBe(await serviceId('pmu'))
    expect(b.auditHistory.at(-1)).toMatchObject({ action: 'procedure_assigned', by: 'master', from: rome(oldDate, '10:00'), to: rome(newDate, '14:00') })
    expect(await SlotLock.countDocuments({ bookingId: id, status: 'confirmed' })).toBe(6)
    expect([...cal.events.keys()]).toEqual([id])
    expect(cal.events.get(id)).toMatchObject({ title: 'Anna Test — Перманентний макіяж', startsAt: rome(newDate, '14:00'), endsAt: rome(newDate, '17:00') })

    expect(card()).toContain(`Призначено після консультації ${DateTime.fromISO(oldDate).toFormat('dd.MM.yyyy')} 10:00`)
    expect(buttons().map((x) => x.text)).toEqual(['🕓 Перенести', '🚫 Скасувати', '💆 Змінити процедуру'])
    await consultation('10:00', oldDate) // the consultation time is free again
  })

  it('pages through the days with the chosen procedure and duration', async () => {
    const id = await consultation()
    await press(encodeCallback(KEY, ACTIONS.procedureDay, id, '15'))
    const first = buttons().map((b) => b.text)
    await press(button('Далі'))
    expect(buttons()[0]!.text).not.toBe(first[0])
    const day = decodeCallback(KEY, buttons()[0]!.callback_data)!
    expect(day.action).toBe(ACTIONS.procedureTime)
    expect(day.extra.slice(0, 2)).toBe('15')
  })

  it('refuses unknown codes and closed bookings', async () => {
    const id = await consultation()
    await press(encodeCallback(KEY, ACTIONS.procedureDay, id, '99'))
    expect(answer()).toBe('Такої процедури або тривалості немає.')
    await Booking.updateOne({ _id: id }, { $set: { status: 'rejected' } })
    await press(encodeCallback(KEY, ACTIONS.pickProcedure, id))
    expect(answer()).toBe('Ця дія вже недоступна для заявки.')
  })

  it('the largest payload fits into 64 bytes and survives signing', () => {
    const id = '0123456789abcdef01234567'
    const data = encodeCallback(KEY, ACTIONS.assign, id, '152703151030')
    expect(Buffer.byteLength(data)).toBeLessThanOrEqual(64)
    expect(decodeCallback(KEY, data)).toEqual({ action: ACTIONS.assign, bookingId: id, extra: '152703151030' })
    expect(decodeCallback(KEY, data.replace('152703', '162703'))).toBeNull()
  })
})

describe('assignProcedure', () => {
  const date = upcomingWorkday(3)

  it('works at the time of the consultation itself, and for a request whose time has passed', async () => {
    const a = await consultation('10:00', date)
    await assignProcedure(a, 'skincare', 60, date, '10:00')
    expect((await get(a)).appointmentEndsAt).toEqual(rome(date, '11:00'))

    const past = pastWorkday()
    const old = await createPendingBooking(
      { serviceId: await serviceId('consultation'), date: past.date, time: '10:00', clientName: 'O', phone: '+39 000 0000', email: 'o@example.com', comment: '', locale: 'uk' },
      { now: past.bookedAt },
    )
    await assignProcedure(String(old._id), 'pmu', 90, date, '14:00')
    expect((await get(String(old._id))).status).toBe('confirmed')
  })

  it('changes nothing when the time is taken', async () => {
    const a = await consultation('10:00', date)
    await confirmBooking(a)
    await consultation('14:00', date)
    expect(await reason(assignProcedure(a, 'pmu', 180, date, '12:00'))).toBe('slot_taken')
    expect(await get(a)).toMatchObject({ topic: 'pmu', serviceNameSnapshot: 'Консультація', startsAt: rome(date, '10:00') })
    expect(cal.events.get(a)).toMatchObject({ title: 'Consulenza IrenBeauty', startsAt: rome(date, '10:00') })
    expect(await SlotLock.countDocuments({ bookingId: a })).toBe(2)
  })

  it('changes nothing when Google fails', async () => {
    const a = await consultation('10:00', date)
    cal.failing = true
    expect(await reason(assignProcedure(a, 'pmu', 90, date, '14:00'))).toBe('calendar_failed')
    expect(await get(a)).toMatchObject({ status: 'pending', topic: 'pmu' })
  })

  it('refuses a consultation, an unknown key, an odd duration and a time that runs past 18:00', async () => {
    const a = await consultation('10:00', date)
    expect(await reason(assignProcedure(a, 'consultation', 60, date, '14:00'))).toBe('no_procedure')
    expect(await reason(assignProcedure(a, 'nails', 60, date, '14:00'))).toBe('no_procedure')
    expect(await reason(assignProcedure(a, 'pmu', 45, date, '14:00'))).toBe('no_procedure')
    expect(await reason(assignProcedure(a, 'pmu', 180, date, '15:00'))).toBe('slot_unavailable')
  })

  it('a double tap applies once and leaves the event at the new time', async () => {
    const a = await consultation('10:00', date)
    await confirmBooking(a)
    await Promise.allSettled([1, 2].map(() => assignProcedure(a, 'pmu', 90, date, '14:00')))
    const b = await get(a)
    expect(b.auditHistory.filter((x) => x.action === 'procedure_assigned')).toHaveLength(1)
    expect(cal.events.get(a)).toMatchObject({ title: 'Anna Test — Перманентний макіяж', startsAt: rome(date, '14:00') })
    expect(await reason(assignProcedure(a, 'pmu', 90, date, '14:00'))).toBe('same_time')
    await emailsSettled()
    expect(b.emails.length).toBeLessThanOrEqual(3)
    expect(mail.subjects.filter((s) => s.startsWith('Trattamento prenotato'))).toHaveLength(1)
  })

  it('only the duration can change too', async () => {
    const a = await consultation('10:00', date)
    await assignProcedure(a, 'pmu', 90, date, '14:00')
    await assignProcedure(a, 'pmu', 120, date, '14:00')
    expect((await get(a)).occupiedEndsAt).toEqual(rome(date, '16:30'))
    expect(await SlotLock.countDocuments({ bookingId: a })).toBe(5)
    await emailsSettled()
    expect(mail.subjects.filter((s) => s.startsWith('Trattamento prenotato'))).toHaveLength(2)
  })
})

describe('procedure email', () => {
  it.each([
    ['uk', /^Запис на процедуру: Перманентний макіяж, /, 'процедур', /вашу консультацію|додати консультацію/],
    ['en', /^Treatment booked: Permanent makeup, /, 'treatment', /your consultation|the consultation/],
    ['it', /^Trattamento prenotato: Trucco permanente, /, 'trattamento', /tua consulenza|la consulenza/],
  ])('%s: names the procedure and updates the same calendar event', async (locale, subject, word, consultationWords) => {
    const date = upcomingWorkday()
    const id = await consultation('10:00', date, { locale })
    await assignProcedure(id, 'pmu', 120, date, '14:00')
    await emailsSettled()
    const e = mail.sent.at(-1)!
    expect(e.subject).toMatch(subject)
    expect(e.text).toContain('14:00')
    expect(e.text).toContain('120')
    expect(e.text).toContain(word)
    expect(e.text).not.toMatch(consultationWords)
    const ics = e.attachments![0]!.content
    expect(ics).toContain(`UID:${id}@irenbeauty`)
    expect(ics).toContain('SEQUENCE:1')

    await rescheduleBooking(id, date, '15:00')
    await emailsSettled()
    const moved = mail.sent.at(-1)!
    expect(moved.text).toContain(word)
    expect(moved.text).not.toMatch(consultationWords)
    expect(moved.attachments![0]!.content).toContain('SEQUENCE:2')
  })
})
