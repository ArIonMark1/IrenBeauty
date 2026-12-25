import mongoose, { type Types } from 'mongoose'
import { Booking } from '../models/Booking.js'
import { SlotLock } from '../models/SlotLock.js'

/*
  Requests wait for the artist without a time limit (owner's decision). The only booking the system closes
  itself is a just-created one whose Telegram card could not be delivered: the form shows an error and the
  time is released.
*/
export async function discardUndelivered(id: Types.ObjectId, now = new Date()): Promise<void> {
  await mongoose.connection.transaction(async (session) => {
    await Booking.updateOne(
      { _id: id, status: 'pending' },
      {
        $set: { status: 'expired', processingUntil: null },
        $push: { auditHistory: { at: now, action: 'notify_failed', by: 'system' } },
      },
      { session },
    )
    await SlotLock.deleteMany({ bookingId: id, status: 'pending' }, { session })
  })
}
