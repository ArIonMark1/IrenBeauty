import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import { DateTime } from 'luxon'
import { Booking } from '../src/models/Booking.js'
import { setMailer } from '../src/email/gateway.js'
import { MAX_ATTEMPTS, emailsSettled, retryFailedEmails, sendClientEmail, setEmailSiteUrl } from '../src/email/notify.js'
import { formatVisit, renderEmail } from '../src/email/templates.js'
import { confirmBooking, rejectBooking, rescheduleBooking } from '../src/booking/actions.js'
import { loadEnv } from '../src/config/env.js'
import { bookingBody, resetDb, serviceId, startDb, testApp, upcomingWorkday } from './helpers.js'
import { FakeMailer } from './fakeMailer.js'

let stop: () => Promise<void>
let mail: FakeMailer
const app = testApp()

beforeAll(async () => {
  stop = await startDb()
})
afterAll(async () => {
  await stop()
})
beforeEach(async () => {
  await resetDb()
  mail = new FakeMailer()
  setMailer(mail)
  setEmailSiteUrl('https://arionmark1.github.io/IrenBeauty/')
})
afterEach(async () => {
  await emailsSettled()
  setMailer(null)
})

const rome = (date: string, time: string) => DateTime.fromISO(`${date}T${time}`, { zone: 'Europe/Rome' }).toJSDate()

/* Creates a booking through the API (locale it unless given) and waits for its "received" email */
async function book(time = '10:00', date = upcomingWorkday(), extra: Record<string, unknown> = {}, service = 'pmu') {
  const res = await request(app).post('/api/bookings').send(bookingBody(await serviceId(service), date, time, extra)).expect(201)
  await emailsSettled()
  return res.body.bookingId as string
}

const icsOf = (i: number) => mail.sent[i]!.attachments?.[0]?.content ?? ''

describe('client emails', () => {
  it('a new booking sends "received" in the client\'s language, without .ics', async () => {
    const date = upcomingWorkday()
    const id = await book('10:00', date)
    expect(mail.sent).toHaveLength(1)
    const e = mail.sent[0]!
    expect(e.to).toBe('anna@example.com')
    expect(e.subject).toMatch(/^Richiesta ricevuta: Trucco permanente, /)
    expect(e.text).toContain('Ciao Anna Test,')
    expect(e.text).toContain('10:00')
    expect(e.text).toContain('in attesa di conferma')
    expect(e.attachments).toBeUndefined()
    expect(e.idempotencyKey).toBe(`${id}:received:${rome(date, '10:00').toISOString()}`)
    const b = await Booking.findById(id).lean()
    expect(b!.emails.map((x) => [x.kind, x.status])).toEqual([['received', 'sent']])
  })

  it('confirm sends one "confirmed" email with an .ics of the procedure only (no buffer)', async () => {
    const date = upcomingWorkday()
    const id = await book('10:00', date, { locale: 'en' })
    await confirmBooking(id)
    await confirmBooking(id) // repeated tap
    await emailsSettled()
    expect(mail.subjects).toEqual([expect.stringMatching(/^Request received/), expect.stringMatching(/^Appointment confirmed: Permanent makeup, /)])
    const e = mail.sent[1]!
    expect(e.text).toContain('Duration: 90 min')
    expect(e.attachments![0]!.filename).toBe('irenbeauty.ics')
    const ics = icsOf(1)
    expect(ics).toContain(`UID:${id}@irenbeauty`)
    expect(ics).toContain('SEQUENCE:0')
    expect(ics).toContain('METHOD:PUBLISH')
    const stamp = (d: Date) => DateTime.fromJSDate(d).toUTC().toFormat("yyyyLLdd'T'HHmmss'Z'")
    expect(ics).toContain(`DTSTART:${stamp(rome(date, '10:00'))}`)
    expect(ics).toContain(`DTEND:${stamp(rome(date, '11:30'))}`) // 90 min, the 30-min buffer is not the client's
  })

  it('reject sends a neutral email with a link to the site, once', async () => {
    const id = await book('10:00', upcomingWorkday(), { locale: 'uk' })
    await rejectBooking(id)
    await rejectBooking(id)
    await emailsSettled()
    expect(mail.subjects.slice(1)).toEqual(['Вибраний час недоступний'])
    expect(mail.sent[1]!.html).toContain('href="https://arionmark1.github.io/IrenBeauty/"')
    expect(mail.sent[1]!.attachments).toBeUndefined()
  })

  it('reschedule sends the new time with an .ics that updates the same event', async () => {
    const date = upcomingWorkday()
    const id = await book('10:00', date)
    await confirmBooking(id)
    await rescheduleBooking(id, date, '14:00')
    await emailsSettled()
    expect(mail.sent).toHaveLength(3)
    const e = mail.sent[2]!
    expect(e.subject).toMatch(/^Appuntamento spostato: /)
    expect(e.text).toContain('14:00')
    expect(icsOf(2)).toContain(`UID:${id}@irenbeauty`)
    expect(icsOf(2)).toContain('SEQUENCE:1')
  })

  it('moving back to an earlier time still tells the client', async () => {
    const date = upcomingWorkday()
    const id = await book('10:00', date)
    for (const time of ['14:00', '10:00', '14:00']) {
      await rescheduleBooking(id, date, time)
      await emailsSettled()
    }
    expect(mail.subjects.filter((s) => s.startsWith('Appuntamento spostato'))).toHaveLength(3)
  })

  it('a failed email is retried by the job and still sent only once', async () => {
    mail.failing = true
    const id = await book()
    expect(mail.sent).toHaveLength(0)
    expect((await Booking.findById(id).lean())!.emails[0]!.status).toBe('failed')

    mail.failing = false
    expect(await retryFailedEmails()).toBe(1)
    expect(await retryFailedEmails()).toBe(0)
    expect(mail.sent).toHaveLength(1)
    const entry = (await Booking.findById(id).lean())!.emails[0]!
    expect([entry.status, entry.attempts]).toEqual(['sent', 2])
  })

  it('retries stop after MAX_ATTEMPTS', async () => {
    mail.failing = true
    await book()
    for (let i = 0; i < MAX_ATTEMPTS + 2; i++) await retryFailedEmails()
    expect(mail.attempts).toBe(MAX_ATTEMPTS)
  })

  it('an outdated failed email is dropped, not sent late', async () => {
    const date = upcomingWorkday()
    const id = await book('10:00', date)
    mail.failing = true
    await confirmBooking(id)
    await emailsSettled()
    mail.failing = false
    await rescheduleBooking(id, date, '14:00')
    await emailsSettled()
    await retryFailedEmails()
    expect(mail.sent.map((e) => e.subject.split(':')[0])).toEqual(['Richiesta ricevuta', 'Appuntamento spostato'])
    const kinds = (await Booking.findById(id).lean())!.emails.map((x) => [x.kind, x.status])
    expect(kinds).toEqual([['received', 'sent'], ['confirmed', 'dropped'], ['rescheduled', 'sent']])
  })

  it('without a mailer bookings work and nothing is recorded', async () => {
    setMailer(null)
    const id = await book()
    await confirmBooking(id)
    expect(await sendClientEmail('confirmed', id)).toBe('skipped')
    expect((await Booking.findById(id).lean())!.emails).toEqual([])
  })
})

describe('email templates', () => {
  const startsAt = new Date('2026-12-16T12:00:00Z') // 13:00 in Rome

  it('dates are in Rome time and in the client\'s language', () => {
    expect(formatVisit(startsAt, 'uk')).toEqual({ date: 'середа, 16 грудня 2026 р.', time: '13:00' })
    expect(formatVisit(startsAt, 'en')).toEqual({ date: 'Wednesday, 16 December 2026', time: '13:00' })
    expect(formatVisit(startsAt, 'it')).toEqual({ date: 'mercoledì 16 dicembre 2026', time: '13:00' })
  })

  it('escapes what the client typed', () => {
    const { html, text } = renderEmail({
      kind: 'received', locale: 'en', clientName: '<b>Anna</b> & "co"', service: 'Skin care', startsAt, durationMinutes: 60, siteUrl: '',
    })
    expect(html).toContain('&lt;b&gt;Anna&lt;/b&gt; &amp; &quot;co&quot;')
    expect(html).not.toContain('<b>Anna</b>')
    expect(text).toContain('Hello <b>Anna</b> & "co",')
  })
})

describe('email env', () => {
  const base = { MONGODB_URI: 'mongodb://x', CLIENT_PUBLIC_URL: 'https://a.b' }
  it('needs the key and the sender together', () => {
    expect(() => loadEnv({ ...base, EMAIL_PROVIDER_API_KEY: 're_x' })).toThrow(/EMAIL_FROM/)
    expect(() => loadEnv({ ...base, EMAIL_FROM: 'a@b.c' })).toThrow(/EMAIL_PROVIDER_API_KEY/)
    expect(loadEnv({ ...base, EMAIL_PROVIDER_API_KEY: 're_x', EMAIL_FROM: 'IrenBeauty <a@b.c>' }).EMAIL_FROM).toBe('IrenBeauty <a@b.c>')
  })
})
