import { DateTime } from 'luxon'
import {
  DAY_OPEN_MINUTES,
  FIRST_BOOKABLE_DAY_OFFSET,
  LATEST_END_MINUTES,
  MAX_DAYS_AHEAD,
  SLOT_STEP_MINUTES,
  TIMEZONE,
  WORKDAYS,
} from '../config/schedule.js'

/*
  Pure scheduling maths, no database. Everything is computed in Europe/Rome wall-clock time
  and returned as UTC Dates. Wall-clock times are built with DateTime.fromObject, never by adding
  minutes to midnight: on DST days midnight + 480 min is not 08:00.
*/

/* Half-open interval [start, end) */
export type Interval = { start: Date; end: Date }

export type ServiceTiming = { durationMinutes: number; bufferMinutes: number }

export type ResolvedSlot = {
  startsAt: Date
  appointmentEndsAt: Date
  occupiedEndsAt: Date
}

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/
const MONTH_RE = /^(\d{4})-(0[1-9]|1[0-2])$/

/* "2027-03-28" -> start of that day in Rome, or null if the string is not a real date */
export function parseDate(date: string): DateTime | null {
  const m = DATE_RE.exec(date)
  if (!m) return null
  const day = DateTime.fromObject(
    { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) },
    { zone: TIMEZONE },
  )
  return day.isValid && day.toISODate() === date ? day : null
}

/* Wall-clock time on a given Rome day */
function at(day: DateTime, minutes: number): DateTime {
  return DateTime.fromObject(
    { year: day.year, month: day.month, day: day.day, hour: Math.floor(minutes / 60), minute: minutes % 60 },
    { zone: TIMEZONE },
  )
}

export const toLocalTime = (d: Date) => DateTime.fromJSDate(d, { zone: TIMEZONE }).toFormat('HH:mm')
export const toLocalDate = (d: Date) => DateTime.fromJSDate(d, { zone: TIMEZONE }).toISODate() ?? ''

/* First and last bookable days (Rome calendar dates) relative to `now` */
export function bookableRange(now: Date): { first: DateTime; last: DateTime } {
  const today = DateTime.fromJSDate(now, { zone: TIMEZONE }).startOf('day')
  return {
    first: today.plus({ days: FIRST_BOOKABLE_DAY_OFFSET }),
    last: today.plus({ days: MAX_DAYS_AHEAD }),
  }
}

/* Workday inside the bookable range */
export function isBookableDay(day: DateTime, now: Date): boolean {
  if (!WORKDAYS.has(day.weekday)) return false
  const { first, last } = bookableRange(now)
  return day >= first && day <= last
}

/* Every start time the schedule allows for this service on this day, ignoring other bookings */
export function candidateStarts(service: ServiceTiming, day: DateTime): ResolvedSlot[] {
  const occupied = service.durationMinutes + service.bufferMinutes
  const result: ResolvedSlot[] = []
  for (let m = DAY_OPEN_MINUTES; m + occupied <= LATEST_END_MINUTES; m += SLOT_STEP_MINUTES) {
    const start = at(day, m)
    result.push({
      startsAt: start.toJSDate(),
      appointmentEndsAt: start.plus({ minutes: service.durationMinutes }).toJSDate(),
      occupiedEndsAt: start.plus({ minutes: occupied }).toJSDate(),
    })
  }
  return result
}

export const overlaps = (a: Interval, b: Interval) => a.start < b.end && b.start < a.end

/* Free start times ("HH:MM") for one day */
export function slotsForDay(service: ServiceTiming, date: string, busy: Interval[], now: Date): string[] {
  const day = parseDate(date)
  if (!day || !isBookableDay(day, now)) return []
  return candidateStarts(service, day)
    .filter((s) => s.startsAt > now)
    .filter((s) => !busy.some((b) => overlaps({ start: s.startsAt, end: s.occupiedEndsAt }, b)))
    .map((s) => toLocalTime(s.startsAt))
}

/* Turns the client's date + time into exact instants, or null if the schedule does not allow it */
export function resolveSlot(service: ServiceTiming, date: string, time: string, now: Date): ResolvedSlot | null {
  const day = parseDate(date)
  if (!day || !isBookableDay(day, now) || !TIME_RE.test(time)) return null
  const slot = candidateStarts(service, day).find((s) => toLocalTime(s.startsAt) === time)
  return slot && slot.startsAt > now ? slot : null
}

/* The 30-minute chunk starts covered by [startsAt, occupiedEndsAt) */
export function chunkStarts(slot: Pick<ResolvedSlot, 'startsAt' | 'occupiedEndsAt'>): Date[] {
  const chunks: Date[] = []
  const step = SLOT_STEP_MINUTES * 60_000
  for (let t = slot.startsAt.getTime(); t < slot.occupiedEndsAt.getTime(); t += step) chunks.push(new Date(t))
  return chunks
}

/* Duration and buffer of an existing booking, read from its stored times */
export function timingOf(b: { startsAt: Date; appointmentEndsAt: Date; occupiedEndsAt: Date }): ServiceTiming {
  return {
    durationMinutes: (b.appointmentEndsAt.getTime() - b.startsAt.getTime()) / 60_000,
    bufferMinutes: (b.occupiedEndsAt.getTime() - b.appointmentEndsAt.getTime()) / 60_000,
  }
}

/* Up to `limit` bookable days from `from` (inclusive) that have at least one free start */
export function freeDays(
  service: ServiceTiming,
  from: string,
  busy: Interval[],
  now: Date,
  limit: number,
): { days: { date: string; slots: string[] }[]; next: string | null } {
  const { first, last } = bookableRange(now)
  const start = parseDate(from)
  let day = start && start > first ? start : first
  const days: { date: string; slots: string[] }[] = []
  while (day <= last && days.length < limit) {
    const date = day.toISODate() ?? ''
    const slots = slotsForDay(service, date, busy, now)
    if (slots.length > 0) days.push({ date, slots })
    day = day.plus({ days: 1 })
  }
  return { days, next: day <= last ? day.toISODate() : null }
}

/* "2027-03" -> every date of that month as "YYYY-MM-DD", or null if malformed */
export function monthDates(month: string): string[] | null {
  const m = MONTH_RE.exec(month)
  if (!m) return null
  const first = DateTime.fromObject({ year: Number(m[1]), month: Number(m[2]), day: 1 }, { zone: TIMEZONE })
  return Array.from({ length: first.daysInMonth ?? 0 }, (_, i) => first.plus({ days: i }).toISODate() ?? '')
}
