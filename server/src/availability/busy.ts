import type { ClientSession, Types } from 'mongoose'
import { BlockedPeriod } from '../models/BlockedPeriod.js'
import { SlotLock } from '../models/SlotLock.js'
import { MASTER_CALENDAR_ID, SLOT_STEP_MINUTES } from '../config/schedule.js'
import { getCalendar } from '../calendar/gateway.js'
import { logger } from '../logger.js'
import type { Interval } from './slots.js'

/*
  Busy time comes from three places: our own slot locks (confirmed bookings and requests waiting for the artist),
  manual BlockedPeriods, and the artist's Google Calendar (events she created by hand).
*/

/* `excludeBookingId`: when moving a booking, its own current time does not count as busy */
export async function loadInternalBusy(
  range: Interval,
  opts: { session?: ClientSession; excludeBookingId?: Types.ObjectId } = {},
): Promise<Interval[]> {
  const { session, excludeBookingId } = opts
  const step = SLOT_STEP_MINUTES * 60_000
  const [locks, blocks] = await Promise.all([
    SlotLock.find({
      calendarId: MASTER_CALENDAR_ID,
      slotStartsAt: { $gte: new Date(range.start.getTime() - step), $lt: range.end },
      ...(excludeBookingId ? { bookingId: { $ne: excludeBookingId } } : {}),
    })
      .select({ slotStartsAt: 1 })
      .session(session ?? null)
      .lean(),
    BlockedPeriod.find({ startsAt: { $lt: range.end }, endsAt: { $gt: range.start } })
      .select({ startsAt: 1, endsAt: 1 })
      .session(session ?? null)
      .lean(),
  ])
  return [
    ...locks.map((l) => ({ start: l.slotStartsAt, end: new Date(l.slotStartsAt.getTime() + step) })),
    ...blocks.map((b) => ({ start: b.startsAt, end: b.endsAt })),
  ]
}

/*
  Google Calendar busy time. `strict` is for the artist's final checks (confirm, reschedule): a calendar
  failure throws, so nothing is fixed without looking at the calendar. Lists shown to clients are lenient:
  if Google is down they fall back to the database, and the artist's confirm step still re-checks.
*/
export async function loadExternalBusy(
  range: Interval,
  opts: { excludeBookingId?: Types.ObjectId; strict?: boolean } = {},
): Promise<Interval[]> {
  const calendar = getCalendar()
  if (!calendar) return []
  try {
    return await calendar.busy(range, opts.excludeBookingId ? { excludeBookingId: String(opts.excludeBookingId) } : {})
  } catch (err) {
    if (opts.strict) throw err
    logger.warn({ errMessage: err instanceof Error ? err.message : String(err) }, 'Google Calendar busy lookup failed; using the database only')
    return []
  }
}

export async function loadBusy(
  range: Interval,
  opts: { excludeBookingId?: Types.ObjectId } = {},
): Promise<Interval[]> {
  const [internal, external] = await Promise.all([loadInternalBusy(range, opts), loadExternalBusy(range, opts)])
  return [...internal, ...external]
}
