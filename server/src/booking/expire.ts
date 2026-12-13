import mongoose, { type ClientSession, type Types } from 'mongoose'
import { Booking } from '../models/Booking.js'
import { SlotLock } from '../models/SlotLock.js'

/*
  A pending booking the artist did not answer within the hold time becomes `expired`
  and its slot locks are removed (spec §5, §6.10).
*/
export async function expireBookings(
  ids: Types.ObjectId[],
  now: Date,
  session: ClientSession,
  action = 'expired',
): Promise<number> {
  if (ids.length === 0) return 0
  const res = await Booking.updateMany(
    { _id: { $in: ids }, status: 'pending' },
    {
      $set: { status: 'expired', holdExpiresAt: null, processingUntil: null },
      $push: { auditHistory: { at: now, action, by: 'system' } },
    },
    { session },
  )
  await SlotLock.deleteMany({ bookingId: { $in: ids }, status: 'pending' }, { session })
  return res.modifiedCount
}

/* Bookings whose "confirm" is being processed right now are left alone */
const notProcessing = (now: Date) => ({ $or: [{ processingUntil: null }, { processingUntil: { $lte: now } }] })

/* Expires every overdue pending booking. Safe to run at any time; returns the ids it changed. */
export async function expirePending(now = new Date()): Promise<Types.ObjectId[]> {
  const overdue = await Booking.find({ status: 'pending', holdExpiresAt: { $lte: now }, ...notProcessing(now) })
    .select({ _id: 1 })
    .lean()
  if (overdue.length === 0) return []
  const ids = overdue.map((b) => b._id)
  await mongoose.connection.transaction(async (session) => {
    await expireBookings(ids, now, session)
  })
  return ids
}

/* Drops a just-created booking whose Telegram card could not be delivered (the form shows an error) */
export async function discardUndelivered(id: Types.ObjectId, now = new Date()): Promise<void> {
  await mongoose.connection.transaction(async (session) => {
    await expireBookings([id], now, session, 'notify_failed')
  })
}
