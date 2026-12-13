import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import { DateTime } from 'luxon'
import { Booking } from '../src/models/Booking.js'
import { SlotLock } from '../src/models/SlotLock.js'
import { setCalendar } from '../src/calendar/gateway.js'
import { ActionError, cancelBooking, confirmBooking, rescheduleBooking } from '../src/booking/actions.js'
import { bookingBody, resetDb, serviceId, startDb, testApp, upcomingWorkday } from './helpers.js'
import { FakeCalendar } from './fakeCalendar.js'

let stop: () => Promise<void>
let cal: FakeCalendar
const app = testApp()

beforeAll(async () => {
  stop = await startDb()
})
afterAll(async () => {
  await stop()
})
beforeEach(async () => {
  await resetDb()
  cal = new FakeCalendar()
  setCalendar(cal)
})
afterEach(() => setCalendar(null))

const rome = (date: string, time: string) => DateTime.fromISO(`${date}T${time}`, { zone: 'Europe/Rome' }).toJSDate()

async function pending(time = '10:00', date = upcomingWorkday(), service = 'pmu') {
  const res = await request(app).post('/api/bookings').send(bookingBody(await serviceId(service), date, time)).expect(201)
  return res.body.bookingId as string
}

const reason = async (p: Promise<unknown>) => {
  try {
    await p
  } catch (err) {
    return err instanceof ActionError ? err.reason : `unexpected: ${String(err)}`
  }
  return 'no error'
}

describe('busy time from the artist\'s calendar', () => {
  it('a manual event hides the slots it touches and refuses a booking over it', async () => {
    const date = upcomingWorkday()
    cal.manual.push({ start: rome(date, '10:00'), end: rome(date, '12:00') })
    const pmu = await serviceId('pmu')

    const res = await request(app).get('/api/availability').query({ serviceId: pmu, month: date.slice(0, 7) }).expect(200)
    const slots: string[] = res.body.days.find((d: { date: string }) => d.date === date).slots
    expect(slots).toContain('08:00')
    expect(slots).not.toContain('09:00') // 90 + 30 min would run into 10:00
    expect(slots).not.toContain('11:30')
    expect(slots).toContain('12:00')

    const taken = await request(app).post('/api/bookings').send(bookingBody(pmu, date, '10:30')).expect(409)
    expect(taken.body.error).toBe('slot_taken')
    expect(await Booking.countDocuments()).toBe(0)
    await request(app).post('/api/bookings').send(bookingBody(pmu, date, '12:00')).expect(201)
  })

  it('if Google is down, clients still get slots from the database', async () => {
    cal.failing = true
    const pmu = await serviceId('pmu')
    const date = upcomingWorkday()
    const res = await request(app).get('/api/availability').query({ serviceId: pmu, month: date.slice(0, 7) }).expect(200)
    expect(res.body.days.length).toBeGreaterThan(0)
    await request(app).post('/api/bookings').send(bookingBody(pmu, date, '10:00')).expect(201)
  })
})

describe('confirm', () => {
  it('creates exactly one event with the title, description and times from the spec', async () => {
    const date = upcomingWorkday()
    const id = await pending('10:00', date)
    expect(cal.events.size).toBe(0) // a pending booking is not on the calendar

    await confirmBooking(id)
    expect(cal.events.size).toBe(1)
    const ev = cal.events.get(id)!
    expect(ev.title).toBe('Anna Test — Перманентний макіяж')
    expect(ev.description).toContain('+39 392 114 5460')
    expect(ev.description).toContain('anna@example.com')
    expect(ev.description).toContain('Prima visita')
    expect(ev.description).toContain(id)
    expect(ev.startsAt).toEqual(rome(date, '10:00'))
    expect(ev.endsAt).toEqual(rome(date, '12:00')) // service 90 min + buffer 30 min
    expect((await Booking.findById(id).lean())!.googleCalendarEventId).toBe(id)

    await confirmBooking(id) // repeated tap
    expect(cal.events.size).toBe(1)
  })

  it('a manual event that appeared meanwhile stops the confirmation', async () => {
    const date = upcomingWorkday()
    const id = await pending('10:00', date)
    cal.manual.push({ start: rome(date, '11:00'), end: rome(date, '11:30') })
    expect(await reason(confirmBooking(id))).toBe('slot_taken')
    expect((await Booking.findById(id).lean())!.status).toBe('pending')
    expect(cal.events.size).toBe(0)
  })

  it('if Google fails, nothing changes and a retry works', async () => {
    const id = await pending()
    cal.failing = true
    expect(await reason(confirmBooking(id))).toBe('calendar_failed')
    const b = await Booking.findById(id).lean()
    expect(b!.status).toBe('pending')
    expect(b!.processingUntil).toBeNull()

    cal.failing = false
    await confirmBooking(id)
    expect((await Booking.findById(id).lean())!.status).toBe('confirmed')
    expect(cal.events.size).toBe(1)
  })

  it('removes the event again if the hold had run out underneath', async () => {
    const id = await pending()
    /* Another booking took over the expired chunks between the check and the commit */
    await SlotLock.updateMany({ bookingId: id }, { $set: { expiresAt: new Date(Date.now() - 1000) } })
    await Booking.updateOne({ _id: id }, { $set: { holdExpiresAt: new Date(Date.now() + 60_000) } })
    await SlotLock.deleteOne({ bookingId: id })
    expect(await reason(confirmBooking(id))).toBe('expired')
    expect(cal.events.size).toBe(0)
  })
})

describe('reschedule and cancel', () => {
  it('moves the same event; the booking\'s own old time does not block the move', async () => {
    const date = upcomingWorkday()
    const id = await pending('10:00', date)
    await confirmBooking(id)

    await rescheduleBooking(id, date, '10:30')
    expect(cal.events.size).toBe(1)
    expect(cal.events.get(id)!.startsAt).toEqual(rome(date, '10:30'))
    expect(cal.events.get(id)!.endsAt).toEqual(rome(date, '12:30'))
  })

  it('moving a pending booking creates its event', async () => {
    const date = upcomingWorkday()
    const id = await pending('10:00', date)
    await rescheduleBooking(id, date, '14:00')
    expect(cal.events.get(id)!.startsAt).toEqual(rome(date, '14:00'))
    expect((await Booking.findById(id).lean())!.googleCalendarEventId).toBe(id)
  })

  it('a time taken in the database undoes the calendar change', async () => {
    const date = upcomingWorkday()
    const a = await pending('10:00', date)
    await pending('14:00', date)
    await confirmBooking(a)
    /* 13:30 is free on the calendar but its buffer overlaps the 14:00 booking only in the database */
    expect(await reason(rescheduleBooking(a, date, '13:30'))).toBe('slot_taken')
    expect(cal.events.get(a)!.startsAt).toEqual(rome(date, '10:00'))
    expect((await Booking.findById(a).lean())!.startsAt).toEqual(rome(date, '10:00'))
  })

  it('a pending booking whose move fails leaves no event behind', async () => {
    const date = upcomingWorkday()
    const a = await pending('10:00', date)
    await pending('14:00', date)
    expect(await reason(rescheduleBooking(a, date, '13:30'))).toBe('slot_taken')
    expect(cal.events.has(a)).toBe(false)
  })

  it('a manual event on the new time blocks the move', async () => {
    const date = upcomingWorkday()
    const id = await pending('10:00', date)
    await confirmBooking(id)
    cal.manual.push({ start: rome(date, '15:00'), end: rome(date, '16:00') })
    expect(await reason(rescheduleBooking(id, date, '15:00'))).toBe('slot_taken')
    expect(cal.events.get(id)!.startsAt).toEqual(rome(date, '10:00'))
  })

  it('cancel deletes the event; if Google fails the booking stays confirmed', async () => {
    const id = await pending()
    await confirmBooking(id)

    cal.failing = true
    expect(await reason(cancelBooking(id))).toBe('calendar_failed')
    expect((await Booking.findById(id).lean())!.status).toBe('confirmed')
    expect(await SlotLock.countDocuments({ bookingId: id })).toBe(4)

    cal.failing = false
    await cancelBooking(id)
    expect((await Booking.findById(id).lean())!.status).toBe('cancelled')
    expect(cal.events.size).toBe(0)
    expect(await SlotLock.countDocuments()).toBe(0)
  })
})
