import { DateTime } from 'luxon'
import { InlineKeyboard } from 'grammy'
import type { BookingLean } from '../booking/actions.js'
import type { BookingStatus } from '../models/Booking.js'
import { TIMEZONE } from '../config/schedule.js'
import { TOPIC_TITLES } from '../config/studio.js'
import { ACTIONS, encodeCallback, packDate, packTime } from './callbackData.js'

/* Texts the artist sees in Telegram. Ukrainian, like the old Worker messages. */

export const escapeHtml = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

/* Short human number for a booking: last 6 hex characters of its id */
export const shortId = (b: Pick<BookingLean, '_id'>) => String(b._id).slice(-6).toUpperCase()

const STATUS_LINE: Record<BookingStatus, string> = {
  pending: '🕓 Очікує рішення',
  confirmed: '✅ Підтверджено',
  rejected: '❌ Відхилено',
  expired: '⌛ Час на рішення минув, слот звільнено',
  cancelled: '🚫 Скасовано',
}

const LOCALE_NAME = { uk: 'українська', en: 'англійська', it: 'італійська' } as const

const rome = (d: Date) => DateTime.fromJSDate(d, { zone: TIMEZONE }).setLocale('uk')

/* "вівторок, 15.12.2026, 10:00–11:30" */
export function formatWhen(b: Pick<BookingLean, 'startsAt' | 'appointmentEndsAt'>): string {
  const start = rome(b.startsAt)
  return `${start.toFormat('cccc, dd.MM.yyyy, HH:mm')}–${rome(b.appointmentEndsAt).toFormat('HH:mm')}`
}

export function cardText(b: BookingLean): string {
  const duration = (b.appointmentEndsAt.getTime() - b.startsAt.getTime()) / 60_000
  const buffer = (b.occupiedEndsAt.getTime() - b.appointmentEndsAt.getTime()) / 60_000
  const lines = [
    `<b>${b.topic ? 'Запит на консультацію' : 'Заявка'} №${shortId(b)}</b>`,
    STATUS_LINE[b.status],
    '',
    b.topic
      ? `<b>Тема:</b> ${escapeHtml(TOPIC_TITLES[b.topic].uk)}`
      : `<b>Послуга:</b> ${escapeHtml(b.serviceNameSnapshot)}`,
    `<b>Дата і час:</b> ${formatWhen(b)}`,
    `<b>Тривалість:</b> ${duration} хв (+${buffer} хв перерва)`,
    '',
    `<b>Ім'я:</b> ${escapeHtml(b.clientName)}`,
    `<b>Телефон:</b> ${escapeHtml(b.phone)}`,
    `<b>Email:</b> ${escapeHtml(b.email)}`,
    `<b>Мова сайту:</b> ${LOCALE_NAME[b.locale]}`,
  ]
  if (b.comment) lines.push('', `<b>Коментар:</b>\n${escapeHtml(b.comment)}`)
  if (b.status === 'pending' && b.holdExpiresAt) {
    lines.push('', `Слот тримається до ${rome(b.holdExpiresAt).toFormat('HH:mm')}`)
  }
  const moved = b.auditHistory.filter((a) => a.action === 'rescheduled').at(-1)
  if (moved?.from) lines.push('', `Перенесено з ${rome(moved.from).toFormat('dd.MM.yyyy HH:mm')}`)
  return lines.join('\n')
}

type Key = Buffer
const id = (b: Pick<BookingLean, '_id'>) => String(b._id)

/* Buttons under the card for the booking's current status */
export function cardKeyboard(key: Key, b: BookingLean): InlineKeyboard | undefined {
  if (b.status === 'pending') {
    return new InlineKeyboard()
      .text('✅ Підтвердити', encodeCallback(key, ACTIONS.confirm, id(b)))
      .text('❌ Відхилити', encodeCallback(key, ACTIONS.askReject, id(b)))
      .row()
      .text('🕓 Перенести', encodeCallback(key, ACTIONS.pickDay, id(b)))
  }
  if (b.status === 'confirmed') {
    return new InlineKeyboard()
      .text('🕓 Перенести', encodeCallback(key, ACTIONS.pickDay, id(b)))
      .text('🚫 Скасувати', encodeCallback(key, ACTIONS.askCancel, id(b)))
  }
  return undefined
}

/* "Точно?" step before reject or cancel */
export function askKeyboard(key: Key, b: BookingLean, kind: 'reject' | 'cancel'): InlineKeyboard {
  const yes = kind === 'reject' ? ACTIONS.reject : ACTIONS.cancel
  const label = kind === 'reject' ? 'Так, відхилити' : 'Так, скасувати'
  return new InlineKeyboard().text(label, encodeCallback(key, yes, id(b))).text('← Назад', encodeCallback(key, ACTIONS.back, id(b)))
}

const dayLabel = (date: string) => DateTime.fromISO(date, { zone: TIMEZONE }).setLocale('uk').toFormat('ccc dd.MM')

/* Reschedule step 1: days with free time, three per row, with paging */
export function daysKeyboard(key: Key, b: BookingLean, days: string[], next: string | null): InlineKeyboard {
  const kb = new InlineKeyboard()
  days.forEach((date, i) => {
    kb.text(dayLabel(date), encodeCallback(key, ACTIONS.pickTime, id(b), packDate(date)))
    if (i % 3 === 2) kb.row()
  })
  if (days.length % 3 !== 0) kb.row()
  if (next) kb.text('Далі →', encodeCallback(key, ACTIONS.pickDay, id(b), packDate(next)))
  return kb.text('← Назад', encodeCallback(key, ACTIONS.back, id(b)))
}

/* Reschedule step 2: free start times for the chosen day, four per row */
export function timesKeyboard(key: Key, b: BookingLean, date: string, times: string[]): InlineKeyboard {
  const kb = new InlineKeyboard()
  times.forEach((t, i) => {
    kb.text(t, encodeCallback(key, ACTIONS.move, id(b), packDate(date) + packTime(t)))
    if (i % 4 === 3) kb.row()
  })
  if (times.length % 4 !== 0) kb.row()
  return kb.text('← Дні', encodeCallback(key, ACTIONS.pickDay, id(b))).text('Скасувати перенесення', encodeCallback(key, ACTIONS.back, id(b)))
}

export const pickDayText = (b: BookingLean) => `${cardText(b)}\n\n<b>Перенесення:</b> оберіть новий день`
export const pickTimeText = (b: BookingLean, date: string) =>
  `${cardText(b)}\n\n<b>Перенесення:</b> ${dayLabel(date)}, оберіть час`

/* Short pop-up answers for failed actions */
export const FAILURE_TEXT = {
  not_found: 'Заявку не знайдено.',
  wrong_status: 'Ця дія вже недоступна для заявки.',
  expired: 'Час на рішення минув, слот звільнено.',
  busy: 'Заявка саме обробляється, спробуйте ще раз.',
  slot_taken: 'Цей час уже зайнятий.',
  slot_unavailable: 'Цей час недоступний за графіком.',
  same_time: 'Запис уже на цей час.',
  calendar_failed: 'Не вдалося звернутися до Google Calendar. Нічого не змінено, спробуйте ще раз за хвилину.',
} as const
