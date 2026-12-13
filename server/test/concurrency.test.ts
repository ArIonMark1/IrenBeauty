import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import { Booking } from '../src/models/Booking.js'
import { SlotLock } from '../src/models/SlotLock.js'
import { bookingBody, resetDb, serviceId, startDb, testApp, upcomingWorkday } from './helpers.js'

let stop: () => Promise<void>
const app = testApp()

beforeAll(async () => {
  stop = await startDb()
})
afterAll(async () => {
  await stop()
})
beforeEach(async () => {
  await resetDb()
})

describe('parallel requests (spec §18: no double booking)', () => {
  it('five parallel requests for the same slot: exactly one wins', async () => {
    const pmu = await serviceId('pmu')
    const date = upcomingWorkday()
    const results = await Promise.all(
      Array.from({ length: 5 }, () => request(app).post('/api/bookings').send(bookingBody(pmu, date, '10:00'))),
    )
    const codes = results.map((r) => r.status).sort()
    expect(codes).toEqual([201, 409, 409, 409, 409])
    expect(await Booking.countDocuments({ status: 'pending' })).toBe(1)
    expect(await SlotLock.countDocuments()).toBe(4)
  })

  it('parallel overlapping starts for different services: exactly one wins', async () => {
    const pmu = await serviceId('pmu')
    const skin = await serviceId('skincare')
    const micro = await serviceId('microneedling')
    const date = upcomingWorkday()
    /* PMU 10:00–12:00, skincare 10:30–12:00, microneedling 11:00–12:30: all share 11:00–11:30 */
    const results = await Promise.all([
      request(app).post('/api/bookings').send(bookingBody(pmu, date, '10:00')),
      request(app).post('/api/bookings').send(bookingBody(skin, date, '10:30')),
      request(app).post('/api/bookings').send(bookingBody(micro, date, '11:00')),
    ])
    expect(results.filter((r) => r.status === 201)).toHaveLength(1)
    expect(results.filter((r) => r.status === 409)).toHaveLength(2)
    expect(await Booking.countDocuments()).toBe(1)
  })
})
