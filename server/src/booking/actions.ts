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
import { isDuplicateKey } from './locks.js'
import { CONSULTATION_NOTE, PROCEDURE_ASSIGNED } from './audit.js'
import { findProcedure } from './procedures.js'

/*
  The artist's decisions on a booking (spec §7): confirm, reject, reschedule, plus cancel for a
  confirmed booking and turning a consultation into a procedure (owner's decisions). Every change is conditional on the status the booking had,
  so a double tap or two concurrent taps cannot apply the same change twice.
*/
export type BookingLean = BookingAttrs & { _id: Types.ObjectId }

export type ActionFailure =
  | 'not_found'
  | 'wrong_status' // the booking is no longer in a state this action applies to
  | 'expired' // closed by the system (old records, undelivered cards)
  | 'past_time' // the requested time is already over, so it cannot be confirmed as is
  | 'no_procedure' // no such treatment or duration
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

/*
  Best effort undo of a calendar change after the database refused the booking change: the event goes back to
  what the database says now. A concurrent tap may have changed the booking meanwhile, so the copy loaded at
  the start of the action must not be used.
*/
async function restoreEvent(id: Types.ObjectId): Promise<void> {
  const calendar = getCalendar()
  if (!calendar) return
  try {
    const b = await load(id)
    if (b.status === 'confirmed') await calendar.upsertEvent(eventFor(b))
    else await calendar.deleteEvent(String(id))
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
  Confirm (spec §7 "Підтвердження"): claim the booking, check its time is still ahead, then in one
  transaction set `confirmed` on the booking and its locks. The request may be any number of hours old.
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
    if (claimed.startsAt <= now) throw new ActionError('past_time')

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
          { $set: { status: 'confirmed' } },
          { session },
        )
        /* Part of the time is not held by this booking: it may belong to someone else */
        if (locks.modifiedCount !== expected) throw new Abort('slot_taken')
      })
    } catch (err) {
      await restoreEvent(bookingId)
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
        $set: { status: to, processingUntil: null },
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

/* Loads a booking the artist can still move: pending or confirmed */
async function loadMovable(id: string): Promise<BookingLean> {
  const b = await load(id)
  if (b.status !== 'pending' && b.status !== 'confirmed') {
    throw new ActionError(b.status === 'expired' ? 'expired' : 'wrong_status')
  }
  return b
}

/*
  Reschedule (spec §7 "Перенесення"): a pending or confirmed booking moves to a new date and time and
  ends up confirmed (owner's decision: the artist agreed the time with the client).
*/
export async function rescheduleBooking(id: string, date: string, time: string, now = new Date()): Promise<BookingLean> {
  const current = await loadMovable(id)
  const slot = resolveSlot(timingOf(current), date, time, now)
  if (!slot) throw new ActionError('slot_unavailable')
  if (slot.startsAt.getTime() === current.startsAt.getTime()) throw new ActionError('same_time')

  await moveBooking(current, slot, {}, { action: 'rescheduled' }, now)
  /* Spec §7 step 5: the new time with an updated .ics */
  emailClient('rescheduled', current._id)
  return load(current._id)
}

/*
  Assign a procedure (owner's decision): once the artist and the client have agreed on a treatment, the same
  booking becomes that treatment at the chosen time and length, confirmed. The consultation is replaced, so
  its time is freed and its calendar event moves. Also changes the treatment or length of such a booking.
*/
export async function assignProcedure(
  id: string,
  serviceKey: string,
  durationMinutes: number,
  date: string,
  time: string,
  now = new Date(),
): Promise<BookingLean> {
  const current = await loadMovable(id)
  const procedure = await findProcedure(serviceKey, durationMinutes)
  if (!procedure) throw new ActionError('no_procedure')
  const { service, timing } = procedure
  const slot = resolveSlot(timing, date, time, now)
  if (!slot) throw new ActionError('slot_unavailable')
  if (
    String(service._id) === String(current.serviceId) &&
    slot.startsAt.getTime() === current.startsAt.getTime() &&
    slot.appointmentEndsAt.getTime() === current.appointmentEndsAt.getTime()
  ) {
    throw new ActionError('same_time')
  }

  await moveBooking(
    current,
    slot,
    { serviceId: service._id as Types.ObjectId, serviceNameSnapshot: service.name, topic: null },
    { action: PROCEDURE_ASSIGNED, note: current.topic ? `${CONSULTATION_NOTE}${current.topic}` : current.serviceNameSnapshot },
    now,
  )
  emailClient('procedure', current._id)
  return load(current._id)
}

/*
  Shared by reschedule and assign: puts the booking on a new slot and confirms it. In one transaction the old
  locks are dropped and the new ones inserted, so if the new time is taken nothing changes.
*/
async function moveBooking(
  current: BookingLean,
  slot: ResolvedSlot,
  changes: Partial<Pick<BookingLean, 'serviceId' | 'serviceNameSnapshot' | 'topic'>>,
  audit: { action: string; note?: string },
  now: Date,
): Promise<void> {
  /* The booking's own calendar event is ignored: moving onto part of its old time is fine */
  const calendar = getCalendar()
  const range = { start: slot.startsAt, end: slot.occupiedEndsAt }
  const external = await viaCalendar(() => loadExternalBusy(range, { excludeBookingId: current._id, strict: true }))
  if (external.some((b) => overlaps(range, b))) throw new ActionError('slot_taken')

  /* Move (or create, for a pending booking) the event first; undo it if the database then refuses */
  const eventId = calendar ? await viaCalendar(() => calendar.upsertEvent(eventFor({ ...current, ...changes, ...slot }))) : null

  try {
    await run(async (session) => {
      const blocked = await BlockedPeriod.exists({ startsAt: { $lt: slot.occupiedEndsAt }, endsAt: { $gt: slot.startsAt } }).session(session)
      if (blocked) throw new Abort('slot_taken')

      /* Matches only the booking exactly as it was loaded, so a concurrent tap cannot apply on top of another */
      const res = await Booking.updateOne(
        {
          _id: current._id,
          status: current.status,
          serviceId: current.serviceId,
          startsAt: current.startsAt,
          occupiedEndsAt: current.occupiedEndsAt,
        },
        {
          $set: {
            ...changes,
            status: 'confirmed',
            startsAt: slot.startsAt,
            appointmentEndsAt: slot.appointmentEndsAt,
            occupiedEndsAt: slot.occupiedEndsAt,
            processingUntil: null,
            reminderSentAt: null,
            ...(eventId ? { googleCalendarEventId: eventId } : {}),
          },
          $push: { auditHistory: { at: now, by: 'master', from: current.startsAt, to: slot.startsAt, ...audit } },
        },
        { session },
      )
      if (res.modifiedCount !== 1) throw new Abort('busy')

      await SlotLock.deleteMany({ bookingId: current._id }, { session })
      await SlotLock.insertMany(
        chunkStarts(slot).map((slotStartsAt) => ({
          calendarId: MASTER_CALENDAR_ID,
          bookingId: current._id,
          slotStartsAt,
          status: 'confirmed',
        })),
        { session },
      )
    })
  } catch (err) {
    await restoreEvent(current._id)
    throw err
  }
}
