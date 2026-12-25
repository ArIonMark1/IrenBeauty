import { DateTime } from 'luxon'
import { InlineKeyboard } from 'grammy'
import type { BookingLean } from '../booking/actions.js'
import { CONSULTATION_NOTE, PROCEDURE_ASSIGNED } from '../booking/audit.js'
import { PROCEDURES, PROCEDURE_DURATIONS } from '../booking/procedures.js'
import type { BookingStatus } from '../models/Booking.js'
import { TIMEZONE } from '../config/schedule.js'
import { TOPIC_TITLES } from '../config/studio.js'
import { ACTIONS, encodeCallback, packDate, packDuration, packProcedure, packTime, type ActionCode } from './callbackData.js'

/* Texts the artist sees in Telegram. Ukrainian, like the old Worker messages. */

export const escapeHtml = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

/* Short human number for a booking: last 6 hex characters of its id */
export const shortId = (b: Pick<BookingLean, '_id'>) => String(b._id).slice(-6).toUpperCase()

const STATUS_LINE: Record<BookingStatus, string> = {
  pending: '🕓 Очікує рішення',
  confirmed: '✅ Підтверджено',
  rejected: '❌ Відхилено',
  expired: '⌛ Заявку закрито, час звільнено',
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
  const consultation = b.auditHistory.find((a) => a.action === PROCEDURE_ASSIGNED && a.note?.startsWith(CONSULTATION_NOTE))
  if (consultation?.from) lines.push('', `Призначено після консультації ${rome(consultation.from).toFormat('dd.MM.yyyy HH:mm')}`)
  /* Only the latest change: an older move says nothing about the current time */
  const moved = b.auditHistory.filter((a) => a.action === 'rescheduled' || a.action === PROCEDURE_ASSIGNED).at(-1)
  if (moved?.action === 'rescheduled' && moved.from) lines.push('', `Перенесено з ${rome(moved.from).toFormat('dd.MM.yyyy HH:mm')}`)
  return lines.join('\n')
}

type Key = Buffer
const id = (b: Pick<BookingLean, '_id'>) => String(b._id)

/* Buttons under the card for the booking's current status */
export function cardKeyboard(key: Key, b: BookingLean): InlineKeyboard | undefined {
  const procedure = b.topic ? '💆 Призначити процедуру' : '💆 Змінити процедуру'
  if (b.status === 'pending') {
    return new InlineKeyboard()
      .text('✅ Підтвердити', encodeCallback(key, ACTIONS.confirm, id(b)))
      .text('❌ Відхилити', encodeCallback(key, ACTIONS.askReject, id(b)))
      .row()
      .text('🕓 Перенести', encodeCallback(key, ACTIONS.pickDay, id(b)))
      .row()
      .text(procedure, encodeCallback(key, ACTIONS.pickProcedure, id(b)))
  }
  if (b.status === 'confirmed') {
    return new InlineKeyboard()
      .text('🕓 Перенести', encodeCallback(key, ACTIONS.pickDay, id(b)))
      .text('🚫 Скасувати', encodeCallback(key, ACTIONS.askCancel, id(b)))
      .row()
      .text(procedure, encodeCallback(key, ACTIONS.pickProcedure, id(b)))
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

/* Assign step 1: treatments, one per row (the names are long) */
export function proceduresKeyboard(key: Key, b: BookingLean): InlineKeyboard {
  const kb = new InlineKeyboard()
  for (const p of PROCEDURES) kb.text(p.name, encodeCallback(key, ACTIONS.pickDuration, id(b), packProcedure(p.key))).row()
  return kb.text('← Назад', encodeCallback(key, ACTIONS.back, id(b)))
}

const procedureName = (serviceKey: string) => PROCEDURES.find((p) => p.key === serviceKey)?.name ?? serviceKey

/* Assign step 2: how long it will take; the usual length of the treatment is ticked */
export function durationsKeyboard(key: Key, b: BookingLean, serviceKey: string): InlineKeyboard {
  const usual = PROCEDURES.find((p) => p.key === serviceKey)?.durationMinutes
  const kb = new InlineKeyboard()
  PROCEDURE_DURATIONS.forEach((n, i) => {
    kb.text(`${n === usual ? '✓ ' : ''}${n} хв`, encodeCallback(key, ACTIONS.procedureDay, id(b), packProcedure(serviceKey) + packDuration(n)))
    if (i % 3 === 2) kb.row()
  })
  return kb
    .row()
    .text('← Процедури', encodeCallback(key, ACTIONS.pickProcedure, id(b)))
    .text('← До заявки', encodeCallback(key, ACTIONS.back, id(b)))
}

/* Day and time steps are the same for a reschedule and for a new procedure; only the buttons' data differ */
export type SlotFlow = {
  title: string
  day: ActionCode
  time: ActionCode
  apply: ActionCode
  /* Starts the extra of every button: the treatment and duration chosen so far */
  prefix: string
  /* Where "back" leads from the list of days */
  back: { label: string; action: ActionCode; extra: string }
}

export const RESCHEDULE_FLOW: SlotFlow = {
  title: 'Перенесення',
  day: ACTIONS.pickDay,
  time: ACTIONS.pickTime,
  apply: ACTIONS.move,
  prefix: '',
  back: { label: '← Назад', action: ACTIONS.back, extra: '' },
}

export const procedureFlow = (serviceKey: string, minutes: number): SlotFlow => ({
  title: `${procedureName(serviceKey)}, ${minutes} хв`,
  day: ACTIONS.procedureDay,
  time: ACTIONS.procedureTime,
  apply: ACTIONS.assign,
  prefix: packProcedure(serviceKey) + packDuration(minutes),
  back: { label: '← Тривалість', action: ACTIONS.pickDuration, extra: packProcedure(serviceKey) },
})

/* Days with free time, three per row, with paging */
export function daysKeyboard(key: Key, b: BookingLean, flow: SlotFlow, days: string[], next: string | null): InlineKeyboard {
  const kb = new InlineKeyboard()
  days.forEach((date, i) => {
    kb.text(dayLabel(date), encodeCallback(key, flow.time, id(b), flow.prefix + packDate(date)))
    if (i % 3 === 2) kb.row()
  })
  if (days.length % 3 !== 0) kb.row()
  if (next) kb.text('Далі →', encodeCallback(key, flow.day, id(b), flow.prefix + packDate(next)))
  return kb.text(flow.back.label, encodeCallback(key, flow.back.action, id(b), flow.back.extra))
}

/* Free start times for the chosen day, four per row */
export function timesKeyboard(key: Key, b: BookingLean, flow: SlotFlow, date: string, times: string[]): InlineKeyboard {
  const kb = new InlineKeyboard()
  times.forEach((t, i) => {
    kb.text(t, encodeCallback(key, flow.apply, id(b), flow.prefix + packDate(date) + packTime(t)))
    if (i % 4 === 3) kb.row()
  })
  if (times.length % 4 !== 0) kb.row()
  return kb.text('← Дні', encodeCallback(key, flow.day, id(b), flow.prefix)).text('← До заявки', encodeCallback(key, ACTIONS.back, id(b)))
}

export const pickProcedureText = (b: BookingLean) => `${cardText(b)}\n\n<b>Процедура:</b> оберіть, що робитимете`
export const pickDurationText = (b: BookingLean, serviceKey: string) =>
  `${cardText(b)}\n\n<b>${escapeHtml(procedureName(serviceKey))}:</b> оберіть тривалість (без перерви)`
export const pickDayText = (b: BookingLean, flow: SlotFlow) => `${cardText(b)}\n\n<b>${escapeHtml(flow.title)}:</b> оберіть новий день`
export const pickTimeText = (b: BookingLean, flow: SlotFlow, date: string) =>
  `${cardText(b)}\n\n<b>${escapeHtml(flow.title)}:</b> ${dayLabel(date)}, оберіть час`

/* Short pop-up answers for failed actions */
export const FAILURE_TEXT = {
  not_found: 'Заявку не знайдено.',
  wrong_status: 'Ця дія вже недоступна для заявки.',
  expired: 'Заявку вже закрито, час звільнено.',
  past_time: 'Час заявки вже минув: перенесіть запис або призначте процедуру.',
  no_procedure: 'Такої процедури або тривалості немає.',
  busy: 'Заявка саме обробляється, спробуйте ще раз.',
  slot_taken: 'Цей час уже зайнятий.',
  slot_unavailable: 'Цей час недоступний за графіком.',
  same_time: 'Запис уже на цей час.',
  calendar_failed: 'Не вдалося звернутися до Google Calendar. Нічого не змінено, спробуйте ще раз за хвилину.',
} as const
