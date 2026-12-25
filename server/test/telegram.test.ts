import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import type { BotConfig, Context } from 'grammy'
import { Booking } from '../src/models/Booking.js'
import { SlotLock } from '../src/models/SlotLock.js'
import { createApp } from '../src/app.js'
import { createPendingBooking } from '../src/booking/createPending.js'
import { ActionError, confirmBooking, rescheduleBooking } from '../src/booking/actions.js'
import { createTelegram, type TelegramBundle } from '../src/telegram/bot.js'
import { ACTIONS, decodeCallback, encodeCallback, signingKey } from '../src/telegram/callbackData.js'
import { SITE_ORIGIN, bookingBody, pastWorkday, resetDb, serviceId, startDb, upcomingWorkday } from './helpers.js'

const MASTER = 1001
const STRANGER = 2002
const SECRET = 'test_webhook_secret_0123456789_abcdef'
const KEY = signingKey(SECRET)
const BOT_INFO = {
  id: 42,
  is_bot: true,
  first_name: 'IrenBeautyBot',
  username: 'iren_beauty_test_bot',
  can_join_groups: false,
  can_read_all_group_messages: false,
  supports_inline_queries: false,
  can_connect_to_business: false,
  has_main_web_app: false,
} as unknown as BotConfig<Context>['botInfo']

type Call = { method: string; payload: Record<string, unknown> }
type Button = { text: string; callback_data: string }

let stop: () => Promise<void>
let tg: TelegramBundle
let calls: Call[]
let failSend: boolean
let updateId = 1

beforeAll(async () => {
  stop = await startDb()
})
afterAll(async () => {
  await stop()
})

beforeEach(async () => {
  await resetDb()
  calls = []
  failSend = false
  tg = createTelegram({ token: '123:TEST', masterChatId: String(MASTER), webhookSecret: SECRET, botInfo: BOT_INFO })
  /* Fake Telegram: record every API call and answer like the real one, without the network */
  tg.bot.api.config.use(async (_prev, method, payload) => {
    calls.push({ method, payload: payload as Record<string, unknown> })
    if (method === 'sendMessage' && failSend) throw new Error('Telegram is down')
    const result =
      method === 'sendMessage'
        ? { message_id: 77, date: 0, chat: { id: MASTER, type: 'private', first_name: 'I' }, text: '' }
        : true
    return { ok: true, result } as never
  })
})

const app = () => createApp({ env: { CLIENT_PUBLIC_URL: SITE_ORIGIN }, bookingRateLimit: { limit: 1000, windowMs: 60_000 }, telegram: tg })

function callbackUpdate(data: string, chatId = MASTER) {
  return {
    update_id: updateId++,
    callback_query: {
      id: String(updateId),
      from: { id: chatId, is_bot: false, first_name: 'I' },
      chat_instance: 'ci',
      data,
      message: { message_id: 77, date: 0, chat: { id: chatId, type: 'private', first_name: 'I' }, text: 'card' },
    },
  }
}

const press = (data: string, chatId = MASTER) => tg.bot.handleUpdate(callbackUpdate(data, chatId) as never)
const last = (method: string) => calls.filter((c) => c.method === method).at(-1)
const buttons = (c: Call | undefined): Button[] =>
  ((c?.payload.reply_markup as { inline_keyboard?: Button[][] } | undefined)?.inline_keyboard ?? []).flat()
const answerText = () => last('answerCallbackQuery')?.payload.text

async function newBooking(time = '10:00', date = upcomingWorkday()) {
  const res = await request(app()).post('/api/bookings').send(bookingBody(await serviceId('pmu'), date, time)).expect(201)
  return res.body.bookingId as string
}

describe('signed callback data', () => {
  const id = '0123456789abcdef01234567'

  it('round-trips and stays within 64 bytes', () => {
    const data = encodeCallback(KEY, ACTIONS.move, id, '2703151030')
    expect(Buffer.byteLength(data)).toBeLessThanOrEqual(64)
    expect(decodeCallback(KEY, data)).toEqual({ action: 't', bookingId: id, extra: '2703151030' })
  })

  it('rejects tampered data and other keys', () => {
    const data = encodeCallback(KEY, ACTIONS.confirm, id)
    expect(decodeCallback(KEY, data.replace(':c:', ':R:').replace(/^c/, 'R'))).toBeNull()
    expect(decodeCallback(KEY, data.replace(id, 'fedcba9876543210fedcba98'))).toBeNull()
    expect(decodeCallback(signingKey('another_secret_another_secret_000'), data)).toBeNull()
    expect(decodeCallback(KEY, 'garbage')).toBeNull()
  })
})

describe('new booking card', () => {
  it('sends the card to the master chat with its buttons and stores the message id', async () => {
    const res = await request(app())
      .post('/api/bookings')
      .send(bookingBody(await serviceId('pmu'), upcomingWorkday(), '10:00', { comment: '<b>hi</b> & bye' }))
      .expect(201)
    const send = last('sendMessage')!
    expect(send.payload.chat_id).toBe(String(MASTER))
    expect(send.payload.parse_mode).toBe('HTML')
    const text = String(send.payload.text)
    expect(text).toContain('Перманентний макіяж')
    expect(text).toContain('+39 392 114 5460')
    expect(text).toContain('anna@example.com')
    expect(text).toContain('&lt;b&gt;hi&lt;/b&gt; &amp; bye')
    expect(text).toContain('90 хв (+30 хв перерва)')
    expect(text).not.toContain('Слот тримається')
    expect(buttons(send).map((b) => b.text)).toEqual(['✅ Підтвердити', '❌ Відхилити', '🕓 Перенести', '💆 Змінити процедуру'])
    expect((await Booking.findById(res.body.bookingId).lean())!.telegramMessageId).toBe(77)
  })

  it('if Telegram refuses the card, the booking is dropped, the form gets 502 and the slot is free again', async () => {
    failSend = true
    const pmu = await serviceId('pmu')
    const date = upcomingWorkday()
    const res = await request(app()).post('/api/bookings').send(bookingBody(pmu, date, '10:00')).expect(502)
    expect(res.body).toEqual({ ok: false, error: 'notify_failed' })
    const dropped = await Booking.findOne().lean()
    expect(dropped!.status).toBe('expired')
    expect(dropped!.auditHistory.at(-1)).toMatchObject({ action: 'notify_failed' })
    expect(await SlotLock.countDocuments()).toBe(0)

    failSend = false
    await request(app()).post('/api/bookings').send(bookingBody(pmu, date, '10:00')).expect(201)
  })
})

describe('artist actions from Telegram', () => {
  it('confirm: booking and its locks become confirmed; a second tap is harmless', async () => {
    const id = await newBooking()
    await press(encodeCallback(KEY, ACTIONS.confirm, id))
    const b = await Booking.findById(id).lean()
    expect(b!.status).toBe('confirmed')
    expect(await SlotLock.countDocuments({ bookingId: b!._id, status: 'confirmed' })).toBe(4)
    expect(answerText()).toBe('Підтверджено.')
    expect(String(last('editMessageText')!.payload.text)).toContain('✅ Підтверджено')
    expect(buttons(last('editMessageText')).map((x) => x.text)).toEqual(['🕓 Перенести', '🚫 Скасувати', '💆 Змінити процедуру'])

    await press(encodeCallback(KEY, ACTIONS.confirm, id))
    expect(answerText()).toBe('Уже підтверджено.')
    expect(await SlotLock.countDocuments({ bookingId: b!._id })).toBe(4)
  })

  it('two simultaneous confirms leave exactly one confirmed booking', async () => {
    const id = await newBooking()
    const results = await Promise.allSettled([confirmBooking(id), confirmBooking(id)])
    expect(results.filter((r) => r.status === 'fulfilled').length).toBeGreaterThanOrEqual(1)
    expect((await Booking.findById(id).lean())!.status).toBe('confirmed')
    expect(await SlotLock.countDocuments({ status: 'confirmed' })).toBe(4)
  })

  const oldRequest = async (date: string, now: Date) =>
    String(
      (
        await createPendingBooking(
          { serviceId: await serviceId('pmu'), date, time: '12:00', clientName: 'Old', phone: '+39 000 0000', email: 'o@example.com', comment: '', locale: 'uk' },
          { now },
        )
      )._id,
    )

  it('a request answered many hours later can still be confirmed', async () => {
    const id = await oldRequest(upcomingWorkday(), new Date(Date.now() - 20 * 3_600_000))
    await press(encodeCallback(KEY, ACTIONS.confirm, id))
    expect(answerText()).toBe('Підтверджено.')
    expect((await Booking.findById(id).lean())!.status).toBe('confirmed')
  })

  it('a request whose time has passed is not confirmed but can be moved', async () => {
    const { date, bookedAt } = pastWorkday()
    const id = await oldRequest(date, bookedAt)
    await press(encodeCallback(KEY, ACTIONS.confirm, id))
    expect(answerText()).toBe('Час заявки вже минув: перенесіть запис або призначте процедуру.')
    expect((await Booking.findById(id).lean())!).toMatchObject({ status: 'pending', processingUntil: null })
    expect(buttons(last('editMessageText'))).toHaveLength(4)

    await rescheduleBooking(id, upcomingWorkday(), '10:00')
    expect((await Booking.findById(id).lean())!.status).toBe('confirmed')
  })

  it('reject asks first, then rejects and frees the time', async () => {
    const id = await newBooking()
    await press(encodeCallback(KEY, ACTIONS.askReject, id))
    expect(String(last('editMessageText')!.payload.text)).toContain('Відхилити заявку?')
    expect((await Booking.findById(id).lean())!.status).toBe('pending')

    await press(encodeCallback(KEY, ACTIONS.reject, id))
    expect((await Booking.findById(id).lean())!.status).toBe('rejected')
    expect(await SlotLock.countDocuments()).toBe(0)
    expect(buttons(last('editMessageText'))).toEqual([])
  })

  it('back from the question restores the card without changes', async () => {
    const id = await newBooking()
    await press(encodeCallback(KEY, ACTIONS.askReject, id))
    await press(encodeCallback(KEY, ACTIONS.back, id))
    expect(buttons(last('editMessageText')).map((b) => b.text)).toEqual(['✅ Підтвердити', '❌ Відхилити', '🕓 Перенести', '💆 Змінити процедуру'])
    expect((await Booking.findById(id).lean())!.status).toBe('pending')
  })

  it('cancel a confirmed booking (with a question first)', async () => {
    const id = await newBooking()
    await press(encodeCallback(KEY, ACTIONS.confirm, id))
    await press(encodeCallback(KEY, ACTIONS.askCancel, id))
    expect(String(last('editMessageText')!.payload.text)).toContain('Скасувати запис?')
    await press(encodeCallback(KEY, ACTIONS.cancel, id))
    const b = await Booking.findById(id).lean()
    expect(b!.status).toBe('cancelled')
    expect(b!.auditHistory.at(-1)).toMatchObject({ action: 'cancelled', by: 'master' })
    expect(await SlotLock.countDocuments()).toBe(0)
  })

  it('cannot reject a booking that is already confirmed', async () => {
    const id = await newBooking()
    await press(encodeCallback(KEY, ACTIONS.confirm, id))
    await press(encodeCallback(KEY, ACTIONS.reject, id))
    expect(answerText()).toBe('Ця дія вже недоступна для заявки.')
    expect((await Booking.findById(id).lean())!.status).toBe('confirmed')
  })

  it('ignores other chats and forged buttons', async () => {
    const id = await newBooking()
    await press(encodeCallback(KEY, ACTIONS.confirm, id), STRANGER)
    expect(answerText()).toBe('Немає доступу.')
    await press(encodeCallback(signingKey('forged_secret_forged_secret_00000'), ACTIONS.confirm, id))
    expect(answerText()).toBe('Кнопка недійсна.')
    expect((await Booking.findById(id).lean())!.status).toBe('pending')
  })
})

describe('reschedule', () => {
  it('pending booking: pick a day, pick a time, booking moves and becomes confirmed', async () => {
    const id = await newBooking('10:00')
    const before = await Booking.findById(id).lean()

    await press(encodeCallback(KEY, ACTIONS.pickDay, id))
    const dayButtons = buttons(last('editMessageText')).filter((b) => decodeCallback(KEY, b.callback_data)?.action === ACTIONS.pickTime)
    expect(dayButtons.length).toBeGreaterThan(0)

    /* Take the last offered day so it differs from the booked one */
    await press(dayButtons.at(-1)!.callback_data)
    const timeButtons = buttons(last('editMessageText')).filter((b) => decodeCallback(KEY, b.callback_data)?.action === ACTIONS.move)
    expect(timeButtons.map((b) => b.text)).toContain('14:00')

    await press(timeButtons.find((b) => b.text === '14:00')!.callback_data)
    expect(answerText()).toBe('Перенесено.')
    const after = await Booking.findById(id).lean()
    expect(after!.status).toBe('confirmed')
    expect(after!.startsAt.getTime()).not.toBe(before!.startsAt.getTime())
    expect(after!.auditHistory.at(-1)).toMatchObject({ action: 'rescheduled', by: 'master', from: before!.startsAt, to: after!.startsAt })
    const locks = await SlotLock.find({ bookingId: after!._id }).lean()
    expect(locks).toHaveLength(4)
    expect(locks.every((l) => l.status === 'confirmed')).toBe(true)
    expect(locks.map((l) => l.slotStartsAt.getTime()).sort()[0]).toBe(after!.startsAt.getTime())
  })

  it('can move onto part of its own old time (10:00 -> 10:30)', async () => {
    const date = upcomingWorkday()
    const id = await newBooking('10:00', date)
    const b = await rescheduleBooking(id, date, '10:30')
    expect(b.status).toBe('confirmed')
    expect(await SlotLock.countDocuments({ bookingId: b._id })).toBe(4)
  })

  it('a taken time changes nothing', async () => {
    const date = upcomingWorkday()
    const a = await newBooking('10:00', date)
    await newBooking('14:00', date)
    await expect(rescheduleBooking(a, date, '13:30')).rejects.toThrow(ActionError)
    const still = await Booking.findById(a).lean()
    expect(still!.status).toBe('pending')
    expect(await SlotLock.countDocuments({ bookingId: still!._id, status: 'pending' })).toBe(4)
  })

  it('the times offered for a day skip other bookings but not its own', async () => {
    const date = upcomingWorkday()
    const id = await newBooking('10:00', date)
    await newBooking('14:00', date)
    const day = date.slice(2).replaceAll('-', '')
    await press(encodeCallback(KEY, ACTIONS.pickTime, id, day))
    const times = buttons(last('editMessageText')).map((b) => b.text)
    expect(times).toContain('10:30') // overlaps only its own booking
    expect(times).not.toContain('13:00') // would run into the 14:00 booking
    expect(times).not.toContain('14:00')
  })
})

describe('webhook', () => {
  it('webhook accepts only requests with the secret header', async () => {
    const id = await newBooking()
    const update = callbackUpdate(encodeCallback(KEY, ACTIONS.confirm, id))
    await request(app()).post('/api/telegram/webhook').send(update).expect(401)
    await request(app()).post('/api/telegram/webhook').set('X-Telegram-Bot-Api-Secret-Token', 'wrong').send(update).expect(401)
    expect((await Booking.findById(id).lean())!.status).toBe('pending')

    await request(app()).post('/api/telegram/webhook').set('X-Telegram-Bot-Api-Secret-Token', SECRET).send(update).expect(200)
    expect((await Booking.findById(id).lean())!.status).toBe('confirmed')
  })
})
