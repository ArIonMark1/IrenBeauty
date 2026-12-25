import { Bot, GrammyError, type BotConfig, type Context, type InlineKeyboard } from 'grammy'
import { Types } from 'mongoose'
import { DateTime } from 'luxon'
import { Booking } from '../models/Booking.js'
import {
  ActionError,
  assignProcedure,
  cancelBooking,
  confirmBooking,
  rejectBooking,
  rescheduleBooking,
  type BookingLean,
} from '../booking/actions.js'
import { loadBusy } from '../availability/busy.js'
import { findProcedure } from '../booking/procedures.js'
import { freeDays, slotsForDay, timingOf, type ServiceTiming } from '../availability/slots.js'
import { TIMEZONE } from '../config/schedule.js'
import { logger } from '../logger.js'
import { ACTIONS, decodeCallback, signingKey, unpackDate, unpackDuration, unpackProcedure, unpackTime } from './callbackData.js'
import {
  FAILURE_TEXT,
  RESCHEDULE_FLOW,
  askKeyboard,
  cardKeyboard,
  cardText,
  daysKeyboard,
  durationsKeyboard,
  pickDayText,
  pickDurationText,
  pickProcedureText,
  pickTimeText,
  procedureFlow,
  proceduresKeyboard,
  timesKeyboard,
  type SlotFlow,
} from './format.js'

/* What the rest of the server needs from Telegram: tell the artist about bookings */
export interface MasterNotifier {
  /* Sends the card for a new booking and stores its message id; throws if Telegram refused it */
  bookingCreated(bookingId: Types.ObjectId): Promise<void>
}

export type TelegramConfig = {
  token: string
  masterChatId: string
  webhookSecret: string
  /* Pre-filled bot info skips the getMe call (tests) */
  botInfo?: BotConfig<Context>['botInfo']
}

export type TelegramBundle = { bot: Bot; notifier: MasterNotifier; webhookSecret: string }

/* Days offered per page */
const DAYS_PER_PAGE = 9

const HTML = { parse_mode: 'HTML' } as const

/* Telegram answers 400 "message is not modified" when the new text equals the old one: not an error */
const notModified = (err: unknown) => err instanceof GrammyError && err.description.includes('message is not modified')

/* Only a pending or confirmed booking can be moved or turned into a procedure */
function requireOpen(b: BookingLean): void {
  if (b.status !== 'pending' && b.status !== 'confirmed') throw new ActionError('wrong_status')
}

/* "152703151030": treatment 1, duration 5, then the day and time */
function unpackChoice(extra: string): { serviceKey: string; minutes: number; rest: string } {
  const serviceKey = unpackProcedure(extra.slice(0, 1))
  const minutes = unpackDuration(extra.slice(1, 2))
  if (!serviceKey || !minutes) throw new ActionError('no_procedure')
  return { serviceKey, minutes, rest: extra.slice(2) }
}

function unpackSlot(s: string): { date: string; time: string } {
  const date = unpackDate(s.slice(0, 6))
  const time = unpackTime(s.slice(6))
  if (!date || !time) throw new ActionError('slot_unavailable')
  return { date, time }
}

async function loadLean(id: Types.ObjectId | string): Promise<BookingLean | null> {
  return Booking.findById(id).lean<BookingLean>()
}

export function createTelegram(config: TelegramConfig): TelegramBundle {
  const bot = new Bot(config.token, config.botInfo ? { botInfo: config.botInfo } : {})
  const key = signingKey(config.webhookSecret)
  const master = config.masterChatId

  const isMaster = (ctx: Context) => String(ctx.chat?.id ?? ctx.from?.id ?? '') === master

  /* Show a card (or a step of it) in place of the message the button belongs to */
  async function show(ctx: Context, text: string, keyboard: InlineKeyboard | undefined) {
    try {
      await ctx.editMessageText(text, { ...HTML, reply_markup: keyboard ?? { inline_keyboard: [] } })
    } catch (err) {
      if (!notModified(err)) throw err
    }
  }

  const showCard = (ctx: Context, b: BookingLean) => show(ctx, cardText(b), cardKeyboard(key, b))

  /* Days with room for a visit of this length; `extra` is the first day of the page (YYMMDD) or empty */
  async function showDays(ctx: Context, booking: BookingLean, flow: SlotFlow, timing: ServiceTiming, extra: string) {
    requireOpen(booking)
    const now = new Date()
    const today = DateTime.now().setZone(TIMEZONE)
    const busy = await loadBusy({ start: now, end: today.plus({ days: 92 }).toJSDate() }, { excludeBookingId: booking._id })
    const { days, next } = freeDays(timing, unpackDate(extra) ?? today.toISODate()!, busy, now, DAYS_PER_PAGE)
    if (days.length === 0) {
      await ctx.answerCallbackQuery({ text: 'Немає вільних днів.', show_alert: true })
      return
    }
    await show(ctx, pickDayText(booking, flow), daysKeyboard(key, booking, flow, days.map((d) => d.date), next))
    await ctx.answerCallbackQuery()
  }

  /* Free start times of one day (`extra` = YYMMDD) */
  async function showTimes(ctx: Context, booking: BookingLean, flow: SlotFlow, timing: ServiceTiming, extra: string) {
    requireOpen(booking)
    const date = unpackDate(extra)
    if (!date) throw new ActionError('slot_unavailable')
    const day = DateTime.fromISO(date, { zone: TIMEZONE })
    const busy = await loadBusy({ start: day.toJSDate(), end: day.plus({ days: 1 }).toJSDate() }, { excludeBookingId: booking._id })
    const times = slotsForDay(timing, date, busy, new Date())
    if (times.length === 0) throw new ActionError('slot_taken')
    await show(ctx, pickTimeText(booking, flow, date), timesKeyboard(key, booking, flow, date, times))
    await ctx.answerCallbackQuery()
  }

  /* /start and /id tell anyone their chat id; this is how MASTER_TELEGRAM_CHAT_ID is found during setup */
  bot.command(['start', 'id'], async (ctx) => {
    const text = isMaster(ctx)
      ? 'Сюди надходитимуть нові заявки з сайту.'
      : `Ваш chat id: <code>${ctx.chat.id}</code>\nВкажіть його в MASTER_TELEGRAM_CHAT_ID на сервері, щоб отримувати заявки.`
    await ctx.reply(text, HTML)
  })

  bot.on('callback_query:data', async (ctx) => {
    if (!isMaster(ctx)) {
      logger.warn({ chatId: ctx.chat?.id }, 'Telegram callback from a foreign chat')
      await ctx.answerCallbackQuery({ text: 'Немає доступу.', show_alert: true })
      return
    }
    const cb = decodeCallback(key, ctx.callbackQuery.data)
    if (!cb) {
      logger.warn('Telegram callback with a bad signature')
      await ctx.answerCallbackQuery({ text: 'Кнопка недійсна.', show_alert: true })
      return
    }

    try {
      const booking = await loadLean(cb.bookingId)
      if (!booking) throw new ActionError('not_found')

      switch (cb.action) {
        case ACTIONS.confirm: {
          const { booking: b, already } = await confirmBooking(cb.bookingId)
          await showCard(ctx, b)
          await ctx.answerCallbackQuery(already ? 'Уже підтверджено.' : 'Підтверджено.')
          logger.info({ bookingId: cb.bookingId }, 'Booking confirmed')
          return
        }
        case ACTIONS.askReject:
        case ACTIONS.askCancel: {
          const kind = cb.action === ACTIONS.askReject ? 'reject' : 'cancel'
          const want = kind === 'reject' ? 'pending' : 'confirmed'
          if (booking.status !== want) throw new ActionError('wrong_status')
          const question = kind === 'reject' ? 'Відхилити заявку?' : 'Скасувати запис?'
          await show(ctx, `${cardText(booking)}\n\n<b>${question}</b>`, askKeyboard(key, booking, kind))
          await ctx.answerCallbackQuery()
          return
        }
        case ACTIONS.reject: {
          const b = await rejectBooking(cb.bookingId)
          await showCard(ctx, b)
          await ctx.answerCallbackQuery('Відхилено.')
          logger.info({ bookingId: cb.bookingId }, 'Booking rejected')
          return
        }
        case ACTIONS.cancel: {
          const b = await cancelBooking(cb.bookingId)
          await showCard(ctx, b)
          await ctx.answerCallbackQuery('Скасовано.')
          logger.info({ bookingId: cb.bookingId }, 'Booking cancelled')
          return
        }
        case ACTIONS.pickDay: {
          await showDays(ctx, booking, RESCHEDULE_FLOW, timingOf(booking), cb.extra)
          return
        }
        case ACTIONS.pickTime: {
          await showTimes(ctx, booking, RESCHEDULE_FLOW, timingOf(booking), cb.extra)
          return
        }
        case ACTIONS.pickProcedure: {
          requireOpen(booking)
          await show(ctx, pickProcedureText(booking), proceduresKeyboard(key, booking))
          await ctx.answerCallbackQuery()
          return
        }
        case ACTIONS.pickDuration: {
          requireOpen(booking)
          const serviceKey = unpackProcedure(cb.extra)
          if (!serviceKey) throw new ActionError('no_procedure')
          await show(ctx, pickDurationText(booking, serviceKey), durationsKeyboard(key, booking, serviceKey))
          await ctx.answerCallbackQuery()
          return
        }
        case ACTIONS.procedureDay:
        case ACTIONS.procedureTime: {
          const { serviceKey, minutes, rest } = unpackChoice(cb.extra)
          const procedure = await findProcedure(serviceKey, minutes)
          if (!procedure) throw new ActionError('no_procedure')
          const step = cb.action === ACTIONS.procedureDay ? showDays : showTimes
          await step(ctx, booking, procedureFlow(serviceKey, minutes), procedure.timing, rest)
          return
        }
        case ACTIONS.assign: {
          const { serviceKey, minutes, rest } = unpackChoice(cb.extra)
          const { date, time } = unpackSlot(rest)
          const b = await assignProcedure(cb.bookingId, serviceKey, minutes, date, time)
          await showCard(ctx, b)
          await ctx.answerCallbackQuery('Процедуру призначено.')
          logger.info({ bookingId: cb.bookingId, service: serviceKey }, 'Procedure assigned')
          return
        }
        case ACTIONS.move: {
          const { date, time } = unpackSlot(cb.extra)
          const b = await rescheduleBooking(cb.bookingId, date, time)
          await showCard(ctx, b)
          await ctx.answerCallbackQuery('Перенесено.')
          logger.info({ bookingId: cb.bookingId }, 'Booking rescheduled')
          return
        }
        case ACTIONS.back: {
          await showCard(ctx, booking)
          await ctx.answerCallbackQuery()
          return
        }
      }
    } catch (err) {
      if (err instanceof ActionError) {
        await ctx.answerCallbackQuery({ text: FAILURE_TEXT[err.reason], show_alert: true })
        /* Put the card back in step with the database */
        const fresh = await loadLean(cb.bookingId)
        if (fresh) await showCard(ctx, fresh).catch(() => undefined)
        return
      }
      throw err
    }
  })

  bot.catch((err) => {
    const e = err.error instanceof Error ? err.error : new Error(String(err.error))
    logger.error({ errName: e.name, errMessage: e.message }, 'Telegram update failed')
  })

  const notifier: MasterNotifier = {
    async bookingCreated(bookingId) {
      const b = await loadLean(bookingId)
      if (!b) throw new Error('Booking not found')
      const msg = await bot.api.sendMessage(master, cardText(b), { ...HTML, reply_markup: cardKeyboard(key, b) })
      await Booking.updateOne({ _id: bookingId }, { $set: { telegramMessageId: msg.message_id } })
    },
  }

  return { bot, notifier, webhookSecret: config.webhookSecret }
}
