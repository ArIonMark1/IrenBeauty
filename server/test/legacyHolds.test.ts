import { afterAll, beforeAll, expect, it } from 'vitest'
import { Booking } from '../src/models/Booking.js'
import { SlotLock } from '../src/models/SlotLock.js'
import { removeLegacyHolds } from '../src/booking/legacyHolds.js'
import { createPendingBooking } from '../src/booking/createPending.js'
import { confirmBooking } from '../src/booking/actions.js'
import { resetDb, serviceId, startDb, upcomingWorkday } from './helpers.js'

let stop: () => Promise<void>
beforeAll(async () => {
  stop = await startDb()
  await resetDb()
})
afterAll(async () => {
  await stop()
})

it('requests stored by the version with the 30-minute hold no longer expire', async () => {
  const b = await createPendingBooking({
    serviceId: await serviceId('consultation'), date: upcomingWorkday(), time: '10:00', clientName: 'Old', phone: '+39 000 0000',
    email: 'o@example.com', comment: '', locale: 'uk',
  })
  /* The raw collections: these fields and indexes are not in the schemas any more */
  const soon = new Date(Date.now() + 60_000)
  await Booking.collection.updateOne({ _id: b._id }, { $set: { holdExpiresAt: soon } })
  await Booking.collection.createIndex({ status: 1, holdExpiresAt: 1 })
  await SlotLock.collection.updateMany({}, { $set: { expiresAt: soon } })
  await SlotLock.collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })

  await removeLegacyHolds()
  await removeLegacyHolds() // every start runs it

  expect(await SlotLock.collection.countDocuments({ expiresAt: { $exists: true } })).toBe(0)
  expect(await Booking.collection.countDocuments({ holdExpiresAt: { $exists: true } })).toBe(0)
  const names = async (c: typeof SlotLock.collection) => (await c.indexes()).map((i) => i.name)
  expect(await names(SlotLock.collection)).not.toContain('expiresAt_1')
  expect(await names(SlotLock.collection)).toContain('calendarId_1_slotStartsAt_1')
  expect(await names(Booking.collection)).not.toContain('status_1_holdExpiresAt_1')
  await confirmBooking(String(b._id))
  expect((await Booking.findById(b._id).lean())!.status).toBe('confirmed')
})
