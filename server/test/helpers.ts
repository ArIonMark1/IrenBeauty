import { MongoMemoryReplSet } from 'mongodb-memory-server'
import { DateTime } from 'luxon'
import mongoose from 'mongoose'
import { connectDb } from '../src/db.js'
import { seedServices } from '../src/booking/serviceSeed.js'
import { Service } from '../src/models/Service.js'
import { Booking } from '../src/models/Booking.js'
import { SlotLock } from '../src/models/SlotLock.js'
import { BlockedPeriod } from '../src/models/BlockedPeriod.js'
import { createApp } from '../src/app.js'

export const SITE_ORIGIN = 'https://arionmark1.github.io'

/* One-member replica set with wiredTiger, so transactions work as on Atlas */
export async function startDb() {
  const replSet = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } })
  await connectDb(replSet.getUri(), 'irenbeauty-test')
  return async () => {
    await mongoose.disconnect()
    await replSet.stop()
  }
}

export async function resetDb() {
  await Promise.all([Booking.deleteMany({}), SlotLock.deleteMany({}), BlockedPeriod.deleteMany({}), Service.deleteMany({})])
  await seedServices()
}

export async function serviceId(key: string): Promise<string> {
  const s = await Service.findOne({ key }).lean()
  if (!s) throw new Error(`No service ${key}`)
  return String(s._id)
}

export function testApp(limit = 1000) {
  return createApp({
    env: { CLIENT_PUBLIC_URL: `${SITE_ORIGIN}/IrenBeauty/` },
    bookingRateLimit: { limit, windowMs: 60_000 },
  })
}

/* A Rome workday (Mon–Sat) at least `minDaysAhead` days from today, as YYYY-MM-DD */
export function upcomingWorkday(minDaysAhead = 3): string {
  let day = DateTime.now().setZone('Europe/Rome').startOf('day').plus({ days: minDaysAhead })
  while (day.weekday === 7) day = day.plus({ days: 1 })
  return day.toISODate()!
}

/* A Rome workday that is already over, and a moment two days before it (when it could still be booked) */
export function pastWorkday(): { date: string; bookedAt: Date } {
  let day = DateTime.now().setZone('Europe/Rome').startOf('day').minus({ days: 3 })
  while (day.weekday === 7) day = day.minus({ days: 1 })
  return { date: day.toISODate()!, bookedAt: day.minus({ days: 2 }).toJSDate() }
}

/* The next Sunday at least 2 days ahead */
export function upcomingSunday(): string {
  let day = DateTime.now().setZone('Europe/Rome').startOf('day').plus({ days: 2 })
  while (day.weekday !== 7) day = day.plus({ days: 1 })
  return day.toISODate()!
}

export function bookingBody(service: string, date: string, time: string, extra: Record<string, unknown> = {}) {
  return {
    serviceId: service,
    date,
    time,
    clientName: 'Anna Test',
    phone: '+39 392 114 5460',
    email: 'anna@example.com',
    comment: 'Prima visita',
    consent: true,
    locale: 'it',
    website: '',
    ...extra,
  }
}
