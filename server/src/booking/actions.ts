import mongoose, { Types } from 'mongoose'
import { Booking, type BookingAttrs, type BookingStatus } from '../models/Booking.js'
import { SlotLock } from '../models/SlotLock.js'
import { BlockedPeriod } from '../models/BlockedPeriod.js'
import { chunkStarts, overlaps, resolveSlot, timingOf, type ResolvedSlot } from '../availability/slots.js'
import { loadExternalBusy } from '../availability/busy.js'
import { MASTER_CALENDAR_ID } from '../config/schedule.js'
import { CalendarError, getCalendar } from '../calendar/gateway.js'
import { eventFor } from '../calendar/event.js'
import { logger } from '../logger.js'
import { emailClient } from '../email/notify.js'
import { isDuplicateKey, releaseStaleLocks } from './locks.js'
import { expireBookings } from './expire.js'

/*
  The artist's decisions on a booking (spec §7): confirm, reject, reschedule, plus cancel for a
  confirmed booking (owner's decision). Every change is conditional on the status the booking had,
  so a double tap or two concurrent taps cannot apply the same change twice.
*/
export type BookingLean = BookingAttrs & { _id: Types.ObjectId }

export type ActionFailure =
  | 'not_found'
  | 'wrong_status' // the booking is no longer in a state this action applies to
  | 'expired' // the 30-minute hold ran out before the artist answered
  | 'busy' // another action on this booking is running
  | 'slot_taken' // the new time overlaps another booking or a block
  | 'slot_unavailable' // the schedule does not allow the new time
  | 'same_time'
  | 'calendar_failed' // Google Calendar did not answer or refused; nothing was changed

export class ActionError extends Error {
  constructor(readonly reason: ActionFailure) {
    super(reason)
    this.name = 'ActionError'
  }
}

/* Thrown inside a transaction to abort it with a known reason */
class Abort extends Error {
  constructor(readonly reason: ActionFailure) {
    super(reason)
  }
}

const PROCESSING_MS = 60_000

async function load(id: string | Types.ObjectId): Promise<BookingLean> {
  if (!Types.ObjectId.isValid(id)) throw new ActionError('not_found')
  const b = await Booking.findById(id).lean<BookingLean>()
  if (!b) throw new ActionError('not_found')
  return b
}

/* A failed Google Calendar call becomes a clear failure the artist sees, instead of a half-done change */
async function viaCalendar<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn()
  } catch (err) {
    if (err instanceof CalendarError) {
      logger.error({ errMessage: err.message }, 'Google Calendar call failed')
      throw new ActionError('calendar_failed')
    }
    throw err
  }
}

/* Best effort undo of a calendar change after the database refused the booking change */
async function undoCalendar(fn: () => Promise<unknown>): Promise<void> {
  try {
    await fn()
  } catch (err) {
    logger.error({ errMessage: err instanceof Error ? err.message : String(err) }, 'Could not undo a Google Calendar change')
  }
}

async function run(fn: (session: mongoose.ClientSession) => Promise<void>): Promise<void> {
  try {
    await mongoose.connection.transaction(fn)
  } catch (err) {
    if (err instanceof Abort) throw new ActionError(err.reason)
    if (isDuplicateKey(err)) throw new ActionError('slot_taken')
    throw err
  }
}

/*
  Confirm (spec §7 "Підтвердження"): claim the booking, check the hold is alive, then in one transaction
  set `confirmed` and turn the pending locks into permanent ones.
  Returns { already: true } when the booking was already confirmed (repeated callback).
*/
export async function confirmBooking(
  id: string,
  now = new Date(),
): Promise<{ booking: BookingLean; already: boolean }> {
  const bookingId = (await load(id))._id
  const claimed = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      status: 'pending',
      $or: [{ processingUntil: null }, { processingUntil: { $lte: now } }],
    },
    { $set: { processingUntil: new Date(now.getTime() + PROCESSING_MS) } },
    { returnDocument: 'after' },
  ).lean<BookingLean>()

  if (!claimed) {
    const current = await load(bookingId)
    if (current.status === 'confirmed') return { booking: current, already: true }
    if (current.status === 'pending') throw new ActionError('busy')
    throw new ActionError(current.status === 'expired' ? 'expired' : 'wrong_status')
  }

  try {
    if (!claimed.holdExpiresAt || claimed.holdExpiresAt <= now) {
      await run(async (session) => {
        await expireBookings([bookingId], now, session)
      })
      throw new ActionError('expired')
    }

    /* The artist's Google Calendar is re-checked right before the booking is fixed (spec §7) */
    const calendar = getCalendar()
    const range = { start: claimed.startsAt, end: claimed.occupiedEndsAt }
    const external = await viaCalendar(() => loadExternalBusy(range, { excludeBookingId: bookingId, strict: true }))
    if (external.some((b) => overlaps(range, b))) throw new ActionError('slot_taken')

    /* One event per booking: the event id is the booking id, so a retry cannot create a second one */
    const eventId = calendar ? await viaCalendar(() => calendar.upsertEvent(eventFor(claimed))) : null

    const expected = chunkStarts(claimed).length
    try {
      await run(async (session) => {
        const res = await Booking.updateOne(
          { _id: bookingId, status: 'pending' },
          {
            $set: {
              status: 'confirmed',
              holdExpiresAt: null,
              processingUntil: null,
              ...(eventId ? { googleCalendarEventId: eventId } : {}),
            },
            $push: { auditHistory: { at: now, action: 'confirmed', by: 'master' } },
          },
          { session },
        )
        if (res.modifiedCount !== 1) throw new Abort('wrong_status')
        const locks = await SlotLock.updateMany(
          { bookingId, status: 'pending' },
          { $set: { status: 'confirmed', expiresAt: null } },
          { session },
        )
        /* A lock was taken over after the hold ran out: the time is no longer ours */
        if (locks.modifiedCount !== expected) throw new Abort('expired')
      })
    } catch (err) {
      /* The booking was not confirmed, so its event must not stay on the calendar */
      if (calendar && eventId) await undoCalendar(() => calendar.deleteEvent(String(bookingId)))
      throw err
    }
  } catch (err) {
    await Booking.updateOne({ _id: bookingId, status: 'pending' }, { $set: { processingUntil: null } })
    throw err
  }
  /* Spec §7 step 6: confirmation email with .ics; sent in the background */
  emailClient('confirmed', bookingId)
  return { booking: await load(bookingId), already: false }
}

/* Moves a booking from one status to another and frees its time (reject, cancel) */
async function closeBooking(
  id: string,
  from: BookingStatus,
  to: BookingStatus,
  action: string,
  now: Date,
  /* Runs after the status check and before the change (e.g. remove the calendar event) */
  before?: (b: BookingLean) => Promise<void>,
): Promise<BookingLean> {
  const current = await load(id)
  if (current.status === to) return current
  if (current.status !== from) throw new ActionError(current.status === 'expired' ? 'expired' : 'wrong_status')
  await before?.(current)
  await run(async (session) => {
    const res = await Booking.updateOne(
      { _id: current._id, status: from },
      {
        $set: { status: to, holdExpiresAt: null, processingUntil: null },
        $push: { auditHistory: { at: now, action, by: 'master' } },
      },
      { session },
    )
    if (res.modifiedCount !== 1) throw new Abort('wrong_status')
    await SlotLock.deleteMany({ bookingId: current._id }, { session })
  })
  return load(current._id)
}

/* Reject a pending booking (spec §7 "Відхилення") */
export async function rejectBooking(id: string, now = new Date()): Promise<BookingLean> {
  const b = await closeBooking(id, 'pending', 'rejected', 'rejected', now)
  /* Spec §7: a neutral "the time is not available" email; a repeat tap finds it already sent */
  emailClient('rejected', b._id)
  return b
}

/*
  Cancel a confirmed booking after talking to the client. The calendar event goes first: if Google
  fails, the booking stays confirmed and the artist can tap again; an event left behind would keep
  blocking the time on the site.
*/
export const cancelBooking = (id: string, now = new Date()) =>
  closeBooking(id, 'confirmed', 'cancelled', 'cancelled', now, async (b) => {
    const calendar = getCalendar()
    if (calendar) await viaCalendar(() => calendar.deleteEvent(String(b._id)))
  })

/*
  Reschedule (spec §7 "Перенесення"): a pending or confirmed booking moves to a new date and time and
  ends up confirmed (owner's decision: the artist agreed the time with the client). In one transaction the
  old locks are dropped and the new ones inserted, so if the new time is taken nothing changes.
*/
export async function rescheduleBooking(id: string, date: string, time: string, now = new Date()): Promise<BookingLean> {
  const current = await load(id)
  if (current.status !== 'pending' && current.status !== 'confirmed') {
    throw new ActionError(current.status === 'expired' ? 'expired' : 'wrong_status')
  }
  const resolved = resolveSlot(timingOf(current), date, time, now)
  if (!resolved) throw new ActionError('slot_unavailable')
  /* A const of the non-null type, so the nested function below keeps the narrowing */
  const slot: ResolvedSlot = resolved
  if (slot.startsAt.getTime() === current.startsAt.getTime()) throw new ActionError('same_time')

  /* The booking's own calendar event is ignored: moving onto part of its old time is fine */
  const calendar = getCalendar()
  const range = { start: slot.startsAt, end: slot.occupiedEndsAt }
  const external = await viaCalendar(() => loadExternalBusy(range, { excludeBookingId: current._id, strict: true }))
  if (external.some((b) => overlaps(range, b))) throw new ActionError('slot_taken')

  /* Move (or create, for a pending booking) the event first; undo it if the database then refuses */
  const eventId = calendar
    ? await viaCalendar(() => calendar.upsertEvent(eventFor({ ...current, startsAt: slot.startsAt, occupiedEndsAt: slot.occupiedEndsAt })))
    : null

  const chunks = chunkStarts(slot)
  try {
    await moveBooking()
  } catch (err) {
    if (calendar && eventId) {
      await undoCalendar(() =>
        current.googleCalendarEventId ? calendar.upsertEvent(eventFor(current)) : calendar.deleteEvent(String(current._id)),
      )
    }
    throw err
  }
  /* Spec §7 step 5: the new time with an updated .ics */
  emailClient('rescheduled', current._id)
  return load(current._id)

  async function moveBooking() {
    await run(async (session) => {
      await releaseStaleLocks(chunks, now, session)
      const blocked = await BlockedPeriod.exists({ startsAt: { $lt: slot.occupiedEndsAt }, endsAt: { $gt: slot.startsAt } }).session(session)
      if (blocked) throw new Abort('slot_taken')

      const res = await Booking.updateOne(
        { _id: current._id, status: current.status, startsAt: current.startsAt },
        {
          $set: {
            status: 'confirmed',
            startsAt: slot.startsAt,
            appointmentEndsAt: slot.appointmentEndsAt,
            occupiedEndsAt: slot.occupiedEndsAt,
            holdExpiresAt: null,
            processingUntil: null,
            reminderSentAt: null,
            ...(eventId ? { googleCalendarEventId: eventId } : {}),
          },
          $push: { auditHistory: { at: now, action: 'rescheduled', by: 'master', from: current.startsAt, to: slot.startsAt } },
        },
        { session },
      )
      if (res.modifiedCount !== 1) throw new Abort('busy')

      await SlotLock.deleteMany({ bookingId: current._id }, { session })
      await SlotLock.insertMany(
        chunks.map((slotStartsAt) => ({
          calendarId: MASTER_CALENDAR_ID,
          bookingId: current._id,
          slotStartsAt,
          status: 'confirmed',
          expiresAt: null,
        })),
        { session },
      )
    })
  }
}
