import mongoose, { type ClientSession, type Types } from 'mongoose'
import { Booking } from '../models/Booking.js'
import { SlotLock } from '../models/SlotLock.js'

/*
  A pending booking the artist did not answer within the hold time becomes `expired`
  and its slot locks are removed (spec §5, §6.10).
*/
export async function expireBookings(ids: Types.ObjectId[], now: Date, session: ClientSession): Promise<number> {
  if (ids.length === 0) return 0
  const res = await Booking.updateMany(
    { _id: { $in: ids }, status: 'pending' },
    {
      $set: { status: 'expired', holdExpiresAt: null },
      $push: { auditHistory: { at: now, action: 'expired', by: 'system' } },
    },
    { session },
  )
  await SlotLock.deleteMany({ bookingId: { $in: ids }, status: 'pending' }, { session })
  return res.modifiedCount
}

/* Expires every overdue pending booking. Safe to run at any time; returns how many changed. */
export async function expirePending(now = new Date()): Promise<number> {
  const overdue = await Booking.find({ status: 'pending', holdExpiresAt: { $lte: now } })
    .select({ _id: 1 })
    .lean()
  if (overdue.length === 0) return 0
  let count = 0
  await mongoose.connection.transaction(async (session) => {
    count = await expireBookings(
      overdue.map((b) => b._id),
      now,
      session,
    )
  })
  return count
}
