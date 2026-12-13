import type { ClientSession } from 'mongoose'
import { SlotLock } from '../models/SlotLock.js'
import { MASTER_CALENDAR_ID } from '../config/schedule.js'
import { expireBookings } from './expire.js'

/* MongoDB duplicate key, either as a plain error or inside a bulk write error */
export function isDuplicateKey(err: unknown): boolean {
  const e = err as { code?: number; writeErrors?: { code?: number }[] }
  return e?.code === 11000 || (Array.isArray(e?.writeErrors) && e.writeErrors.some((w) => w.code === 11000))
}

/*
  Pending holds that already ran out still occupy their unique (calendarId, slotStartsAt) keys until the
  TTL monitor or the cron job removes them. Before taking these chunks, expire such bookings in the same
  transaction so the chunks are free.
*/
export async function releaseStaleLocks(chunks: Date[], now: Date, session: ClientSession): Promise<void> {
  const stale = await SlotLock.find({
    calendarId: MASTER_CALENDAR_ID,
    slotStartsAt: { $in: chunks },
    status: 'pending',
    expiresAt: { $lte: now },
  })
    .select({ bookingId: 1 })
    .session(session)
    .lean()
  await expireBookings(
    stale.map((l) => l.bookingId),
    now,
    session,
  )
}
