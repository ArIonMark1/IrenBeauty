import { Bot, GrammyError, type BotConfig, type Context, type InlineKeyboard } from 'grammy'
import { Types } from 'mongoose'
import { DateTime } from 'luxon'
import { Booking } from '../models/Booking.js'
import {
  ActionError,
  cancelBooking,
  confirmBooking,
  rejectBooking,
  rescheduleBooking,
  type BookingLean,
} from '../booking/actions.js'
import { loadBusy } from '../availability/busy.js'
import { freeDays, slotsForDay, timingOf } from '../availability/slots.js'
import { TIMEZONE } from '../config/schedule.js'
import { logger } from '../logger.js'
import { ACTIONS, decodeCallback, signingKey, unpackDate, unpackTime } from './callbackData.js'
import {
  FAILURE_TEXT,
  askKeyboard,
  cardKeyboard,
  cardText,
  daysKeyboard,
  pickDayText,
  pickTimeText,
  timesKeyboard,
} from './format.js'

/* What the rest of the server needs from Telegram: tell the artist about bookings */
export interface MasterNotifier {
  /* Sends the card for a new booking and stores its message id; throws if Telegram refused it */
  bookingCreated(bookingId: Types.ObjectId): Promise<void>
  /* Re-renders the card after a change made outside the bot (e.g. expiry) */
  bookingChanged(bookingId: Types.ObjectId): Promise<void>
}

export type TelegramConfig = {
  token: string
  masterChatId: string
  webhookSecret: string
  /* Pre-filled bot info skips the getMe call (tests) */
  botInfo?: BotConfig<Context>['botInfo']
}

export type TelegramBundle = { bot: Bot; notifier: MasterNotifier; webhookSecret: string }

/* Days offered per page when rescheduling */
const DAYS_PER_PAGE = 9

const HTML = { parse_mode: 'HTML' } as const

/* Telegram answers 400 "message is not modified" when the new text equals the old one: not an error */
const notModified = (err: unknown) => err instanceof GrammyError && err.description.includes('message is not modified')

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
          if (booking.status !== 'pending' && booking.status !== 'confirmed') throw new ActionError('wrong_status')
          const now = new Date()
          const from = unpackDate(cb.extra) ?? DateTime.now().setZone(TIMEZONE).toISODate()!
          const busy = await loadBusy(
            { start: now, end: DateTime.now().setZone(TIMEZONE).plus({ days: 92 }).toJSDate() },
            now,
            { excludeBookingId: booking._id },
          )
          const { days, next } = freeDays(timingOf(booking), from, busy, now, DAYS_PER_PAGE)
          if (days.length === 0) {
            await ctx.answerCallbackQuery({ text: 'Немає вільних днів.', show_alert: true })
            return
          }
          await show(ctx, pickDayText(booking), daysKeyboard(key, booking, days.map((d) => d.date), next))
          await ctx.answerCallbackQuery()
          return
        }
        case ACTIONS.pickTime: {
          if (booking.status !== 'pending' && booking.status !== 'confirmed') throw new ActionError('wrong_status')
          const date = unpackDate(cb.extra)
          if (!date) throw new ActionError('slot_unavailable')
          const now = new Date()
          const day = DateTime.fromISO(date, { zone: TIMEZONE })
          const busy = await loadBusy({ start: day.toJSDate(), end: day.plus({ days: 1 }).toJSDate() }, now, {
            excludeBookingId: booking._id,
          })
          const times = slotsForDay(timingOf(booking), date, busy, now)
          if (times.length === 0) throw new ActionError('slot_taken')
          await show(ctx, pickTimeText(booking, date), timesKeyboard(key, booking, date, times))
          await ctx.answerCallbackQuery()
          return
        }
        case ACTIONS.move: {
          const date = unpackDate(cb.extra.slice(0, 6))
          const time = unpackTime(cb.extra.slice(6))
          if (!date || !time) throw new ActionError('slot_unavailable')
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
    async bookingChanged(bookingId) {
      const b = await loadLean(bookingId)
      if (!b?.telegramMessageId) return
      try {
        await bot.api.editMessageText(master, b.telegramMessageId, cardText(b), {
          ...HTML,
          reply_markup: cardKeyboard(key, b) ?? { inline_keyboard: [] },
        })
      } catch (err) {
        if (!notModified(err)) throw err
      }
    },
  }

  return { bot, notifier, webhookSecret: config.webhookSecret }
}
