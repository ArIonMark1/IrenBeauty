import mongoose, { Types } from 'mongoose'
import { Booking, type BookingAttrs, type BookingStatus } from '../models/Booking.js'
import { SlotLock } from '../models/SlotLock.js'
import { BlockedPeriod } from '../models/BlockedPeriod.js'
import { chunkStarts, overlaps, resolveSlot, timingOf } from '../availability/slots.js'
import { loadExternalBusy } from '../availability/busy.js'
import { MASTER_CALENDAR_ID } from '../config/schedule.js'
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

    /* External calendars (Google, phase 3) are re-checked before the booking is fixed */
    const range = { start: claimed.startsAt, end: claimed.occupiedEndsAt }
    const external = await loadExternalBusy(range)
    if (external.some((b) => overlaps(range, b))) throw new ActionError('slot_taken')

    /* Phase 3: create or find the Google Calendar event here (idempotent by bookingId) */

    const expected = chunkStarts(claimed).length
    await run(async (session) => {
      const res = await Booking.updateOne(
        { _id: bookingId, status: 'pending' },
        {
          $set: { status: 'confirmed', holdExpiresAt: null, processingUntil: null },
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
    await Booking.updateOne({ _id: bookingId, status: 'pending' }, { $set: { processingUntil: null } })
    throw err
  }
  return { booking: await load(bookingId), already: false }
}

/* Moves a booking from one status to another and frees its time (reject, cancel) */
async function closeBooking(
  id: string,
  from: BookingStatus,
  to: BookingStatus,
  action: string,
  now: Date,
): Promise<BookingLean> {
  const current = await load(id)
  if (current.status === to) return current
  if (current.status !== from) throw new ActionError(current.status === 'expired' ? 'expired' : 'wrong_status')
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
export const rejectBooking = (id: string, now = new Date()) => closeBooking(id, 'pending', 'rejected', 'rejected', now)

/* Cancel a confirmed booking after talking to the client */
export const cancelBooking = (id: string, now = new Date()) => closeBooking(id, 'confirmed', 'cancelled', 'cancelled', now)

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
  const slot = resolveSlot(timingOf(current), date, time, now)
  if (!slot) throw new ActionError('slot_unavailable')
  if (slot.startsAt.getTime() === current.startsAt.getTime()) throw new ActionError('same_time')

  /* Phase 3: the Google provider must ignore this booking's own event here */
  const range = { start: slot.startsAt, end: slot.occupiedEndsAt }
  const external = await loadExternalBusy(range)
  if (external.some((b) => overlaps(range, b))) throw new ActionError('slot_taken')

  const chunks = chunkStarts(slot)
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
  /* Phase 3: move the Google Calendar event; phase 4: email the client the new time with .ics */
  return load(current._id)
}
