import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import { DateTime } from 'luxon'
import { Booking, TOPICS } from '../src/models/Booking.js'
import { eventFor } from '../src/calendar/event.js'
import { cardText } from '../src/telegram/format.js'
import { SlotLock } from '../src/models/SlotLock.js'
import { BlockedPeriod } from '../src/models/BlockedPeriod.js'
import { createPendingBooking } from '../src/booking/createPending.js'
import { expirePending } from '../src/booking/expire.js'
import { SITE_ORIGIN, bookingBody, resetDb, serviceId, startDb, testApp, upcomingSunday, upcomingWorkday } from './helpers.js'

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

describe('GET /api/services', () => {
  it('lists the consultation and the six treatments with durations', async () => {
    const res = await request(app).get('/api/services').expect(200)
    expect(res.body.services).toHaveLength(7)
    const pmu = res.body.services.find((s: { key: string }) => s.key === 'pmu')
    expect(pmu).toMatchObject({ durationMinutes: 90, bufferMinutes: 30 })
  })
})

describe('GET /api/availability', () => {
  it('returns free days for the month and hides a booked slot', async () => {
    const pmu = await serviceId('pmu')
    const date = upcomingWorkday()
    const month = date.slice(0, 7)

    const before = await request(app).get('/api/availability').query({ serviceId: pmu, month }).expect(200)
    const day = before.body.days.find((d: { date: string }) => d.date === date)
    expect(day.slots).toContain('10:00')
    expect(day.slots.at(-1)).toBe('16:00')

    await request(app).post('/api/bookings').send(bookingBody(pmu, date, '10:00')).expect(201)

    const after = await request(app).get('/api/availability').query({ serviceId: pmu, month }).expect(200)
    const slots: string[] = after.body.days.find((d: { date: string }) => d.date === date).slots
    /* 10:00–12:00 is held: PMU (120 min occupied) cannot start from 08:30 to 11:30 */
    expect(slots).toContain('08:00')
    expect(slots).not.toContain('08:30')
    expect(slots).not.toContain('11:30')
    expect(slots).toContain('12:00')
  })

  it('never lists Sundays', async () => {
    const pmu = await serviceId('pmu')
    const sunday = upcomingSunday()
    const res = await request(app).get('/api/availability').query({ serviceId: pmu, month: sunday.slice(0, 7) }).expect(200)
    expect(res.body.days.map((d: { date: string }) => d.date)).not.toContain(sunday)
  })

  it('hides a day covered by a blocked period', async () => {
    const pmu = await serviceId('pmu')
    const date = upcomingWorkday()
    const start = DateTime.fromISO(`${date}T00:00`, { zone: 'Europe/Rome' })
    await BlockedPeriod.create({ startsAt: start.toJSDate(), endsAt: start.plus({ days: 1 }).toJSDate(), reason: 'holiday' })
    const res = await request(app).get('/api/availability').query({ serviceId: pmu, month: date.slice(0, 7) }).expect(200)
    expect(res.body.days.map((d: { date: string }) => d.date)).not.toContain(date)
  })

  it('rejects bad queries and unknown services', async () => {
    await request(app).get('/api/availability').query({ serviceId: 'x', month: '2027-01' }).expect(400)
    await request(app).get('/api/availability').query({ serviceId: '0123456789abcdef01234567', month: '2027-01' }).expect(404)
  })
})

describe('POST /api/bookings', () => {
  it('creates a pending booking that holds 4 chunks for permanent makeup', async () => {
    const pmu = await serviceId('pmu')
    const date = upcomingWorkday()
    const res = await request(app).post('/api/bookings').set('Origin', SITE_ORIGIN).send(bookingBody(pmu, date, '10:00')).expect(201)

    expect(res.headers['access-control-allow-origin']).toBe(SITE_ORIGIN)
    expect(res.body).toMatchObject({ ok: true, status: 'pending' })
    const booking = await Booking.findById(res.body.bookingId).lean()
    expect(booking).toMatchObject({ status: 'pending', serviceNameSnapshot: 'Перманентний макіяж', locale: 'it', timezone: 'Europe/Rome' })
    expect(booking!.occupiedEndsAt.getTime() - booking!.startsAt.getTime()).toBe(120 * 60_000)
    expect(booking!.holdExpiresAt!.getTime() - Date.now()).toBeGreaterThan(29 * 60_000)
    expect(await SlotLock.countDocuments({ bookingId: booking!._id, status: 'pending' })).toBe(4)
  })

  it('refuses the same slot and an overlapping start', async () => {
    const pmu = await serviceId('pmu')
    const skin = await serviceId('skincare')
    const date = upcomingWorkday()
    await request(app).post('/api/bookings').send(bookingBody(pmu, date, '10:00')).expect(201)

    const same = await request(app).post('/api/bookings').send(bookingBody(pmu, date, '10:00')).expect(409)
    expect(same.body).toEqual({ ok: false, error: 'slot_taken' })
    /* 60 + 30 from 11:30 overlaps the 11:30–12:00 buffer chunk */
    await request(app).post('/api/bookings').send(bookingBody(skin, date, '11:30')).expect(409)
    /* 08:30–10:00 ends exactly where the PMU starts: allowed */
    await request(app).post('/api/bookings').send(bookingBody(skin, date, '08:30')).expect(201)
    expect(await Booking.countDocuments()).toBe(2)
  })

  it('refuses Sundays, times off the grid and times past 16:00 for PMU', async () => {
    const pmu = await serviceId('pmu')
    const date = upcomingWorkday()
    for (const [d, t] of [[upcomingSunday(), '10:00'], [date, '10:15'], [date, '16:30'], [date, '07:30']] as const) {
      const res = await request(app).post('/api/bookings').send(bookingBody(pmu, d, t)).expect(409)
      expect(res.body.error).toBe('slot_unavailable')
    }
  })

  it('releases an expired hold so the slot can be booked again', async () => {
    const pmu = await serviceId('pmu')
    const date = upcomingWorkday()
    /* A hold created 31 minutes ago has already run out */
    const old = await createPendingBooking(
      { serviceId: pmu, date, time: '10:00', clientName: 'Old', phone: '+39 000 0000', email: 'old@example.com', comment: '', locale: 'uk' },
      { holdMinutes: 30, now: new Date(Date.now() - 31 * 60_000) },
    )
    await request(app).post('/api/bookings').send(bookingBody(pmu, date, '10:00')).expect(201)
    expect((await Booking.findById(old._id).lean())!.status).toBe('expired')
    expect(await SlotLock.countDocuments({ bookingId: old._id })).toBe(0)
  })

  it('expirePending() frees overdue holds', async () => {
    const pmu = await serviceId('pmu')
    const old = await createPendingBooking(
      { serviceId: pmu, date: upcomingWorkday(), time: '12:00', clientName: 'Old', phone: '+39 000 0000', email: 'old@example.com', comment: '', locale: 'en' },
      { holdMinutes: 30, now: new Date(Date.now() - 45 * 60_000) },
    )
    expect(await expirePending()).toHaveLength(1)
    const b = await Booking.findById(old._id).lean()
    expect(b!.status).toBe('expired')
    expect(b!.auditHistory.at(-1)).toMatchObject({ action: 'expired', by: 'system' })
    expect(await SlotLock.countDocuments({ bookingId: old._id })).toBe(0)
  })

  it('honeypot: answers 200 and stores nothing', async () => {
    const pmu = await serviceId('pmu')
    const res = await request(app).post('/api/bookings').send(bookingBody(pmu, upcomingWorkday(), '10:00', { website: 'http://spam' })).expect(200)
    expect(res.body).toEqual({ ok: true })
    expect(await Booking.countDocuments()).toBe(0)
  })

  it('validates input and never leaks a stack trace', async () => {
    const pmu = await serviceId('pmu')
    const date = upcomingWorkday()
    const cases = [
      bookingBody(pmu, date, '10:00', { consent: false }),
      bookingBody(pmu, date, '10:00', { email: 'not-an-email' }),
      bookingBody(pmu, date, '10:00', { phone: 'abc' }),
      bookingBody(pmu, date, '10:00', { clientName: '' }),
      bookingBody(pmu, date, '10:00', { locale: 'de' }),
      bookingBody(pmu, '', '10:00'),
    ]
    for (const body of cases) {
      const res = await request(app).post('/api/bookings').send(body).expect(400)
      expect(res.body).toEqual({ ok: false, error: 'invalid' })
    }
    const broken = await request(app).post('/api/bookings').set('Content-Type', 'application/json').send('{"oops"').expect(400)
    expect(broken.body).toEqual({ ok: false, error: 'invalid_json' })
    expect(JSON.stringify(broken.body)).not.toMatch(/at |stack/i)
  })

  it('unknown service gives 404', async () => {
    const res = await request(app).post('/api/bookings').send(bookingBody('0123456789abcdef01234567', upcomingWorkday(), '10:00')).expect(404)
    expect(res.body.error).toBe('service_not_found')
  })
})

describe('consultation requests', () => {
  it('stores the chosen topic and holds one hour (30 min talk + buffer)', async () => {
    const consultation = await serviceId('consultation')
    const date = upcomingWorkday()
    let hour = 8
    for (const topic of TOPICS) {
      const time = `${String(hour++).padStart(2, '0')}:00`
      const res = await request(app).post('/api/bookings').send(bookingBody(consultation, date, time, { topic })).expect(201)
      const b = await Booking.findById(res.body.bookingId).lean()
      expect(b).toMatchObject({ topic, serviceNameSnapshot: 'Консультація' })
      expect(b!.occupiedEndsAt.getTime() - b!.startsAt.getTime()).toBe(60 * 60_000)
    }
  })

  it('defaults to general, refuses unknown topics, and titles the calendar event neutrally', async () => {
    const consultation = await serviceId('consultation')
    const date = upcomingWorkday()
    await request(app).post('/api/bookings').send(bookingBody(consultation, date, '10:00', { topic: 'lips' })).expect(400)
    const res = await request(app).post('/api/bookings').send(bookingBody(consultation, date, '10:00')).expect(201)
    const b = (await Booking.findById(res.body.bookingId).lean())!
    expect(b.topic).toBe('general')
    expect(eventFor(b).title).toBe('Consulenza IrenBeauty')
    expect(cardText(b)).toContain('Запит на консультацію')
    expect(cardText(b)).toContain('<b>Тема:</b> Хочу отримати пораду')
  })
})

describe('security', () => {
  it('gives a foreign origin no CORS headers but allows the site and localhost dev', async () => {
    const foreign = await request(app).get('/api/services').set('Origin', 'https://evil.example').expect(200)
    expect(foreign.headers['access-control-allow-origin']).toBeUndefined()
    const dev = await request(app).get('/api/services').set('Origin', 'http://localhost:5173').expect(200)
    expect(dev.headers['access-control-allow-origin']).toBe('http://localhost:5173')
  })

  it('rate-limits the booking form', async () => {
    const limited = testApp(2)
    const pmu = await serviceId('pmu')
    const date = upcomingWorkday()
    await request(limited).post('/api/bookings').send(bookingBody(pmu, date, '08:00')).expect(201)
    await request(limited).post('/api/bookings').send(bookingBody(pmu, date, '10:00')).expect(201)
    const res = await request(limited).post('/api/bookings').send(bookingBody(pmu, date, '12:00')).expect(429)
    expect(res.body).toEqual({ ok: false, error: 'rate_limited' })
  })

  it('unknown routes answer 404 JSON and helmet headers are set', async () => {
    const res = await request(app).get('/api/nope').expect(404)
    expect(res.body).toEqual({ ok: false, error: 'not_found' })
    expect(res.headers['x-content-type-options']).toBe('nosniff')
    expect(res.headers['x-powered-by']).toBeUndefined()
  })
})
