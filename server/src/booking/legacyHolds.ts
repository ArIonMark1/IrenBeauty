import { Booking } from '../models/Booking.js'
import { SlotLock } from '../models/SlotLock.js'

/* MongoDB: the index or the collection is not there, so there is nothing to drop */
const NOTHING_TO_DROP = new Set([26, 27])

/*
  Requests used to expire after 30 minutes: locks had `expiresAt` with a TTL index, pending bookings had
  `holdExpiresAt`. They now wait for the artist without a limit, so whatever the old version stored is
  cleared at every start (a no-op once done). Raw collections, because the schemas no longer know these fields.
*/
export async function removeLegacyHolds(): Promise<void> {
  const drop = async (model: typeof SlotLock | typeof Booking, index: string) => {
    try {
      await model.collection.dropIndex(index)
    } catch (err) {
      if (!NOTHING_TO_DROP.has((err as { code?: number }).code ?? 0)) throw err
    }
  }
  /* The TTL index first: it is what deletes the locks */
  await drop(SlotLock, 'expiresAt_1')
  await drop(Booking, 'status_1_holdExpiresAt_1')
  await SlotLock.collection.updateMany({ expiresAt: { $exists: true } }, { $unset: { expiresAt: '' } })
  await Booking.collection.updateMany({ holdExpiresAt: { $exists: true } }, { $unset: { holdExpiresAt: '' } })
}
