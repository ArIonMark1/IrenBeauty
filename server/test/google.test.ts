import { describe, expect, it } from 'vitest'
import type { calendar_v3 } from 'googleapis'
import { createGoogleCalendar } from '../src/calendar/google.js'
import { CalendarError } from '../src/calendar/gateway.js'

/* A stand-in for googleapis' events resource that records calls and replays scripted answers */
type Call = { method: string; params: Record<string, unknown> }

function stub(script: {
  list?: Array<calendar_v3.Schema$Events | Error>
  patch?: Array<unknown | Error>
  insert?: Array<unknown | Error>
  delete?: Array<unknown | Error>
}) {
  const calls: Call[] = []
  const next = (key: keyof typeof script, params: Record<string, unknown>) => {
    calls.push({ method: key, params })
    const answer = script[key]?.shift()
    if (answer instanceof Error) throw answer
    return Promise.resolve({ data: answer ?? {} })
  }
  const events = {
    list: (p: Record<string, unknown>) => next('list', p),
    patch: (p: Record<string, unknown>) => next('patch', p),
    insert: (p: Record<string, unknown>) => next('insert', p),
    delete: (p: Record<string, unknown>) => next('delete', p),
  }
  return { api: { events } as unknown as Pick<calendar_v3.Calendar, 'events'>, calls }
}

const httpError = (status: number) => Object.assign(new Error(`HTTP ${status}`), { code: status })
const ID = '0123456789abcdef01234567'
const range = { start: new Date('2027-03-15T00:00:00Z'), end: new Date('2027-03-16T00:00:00Z') }
const input = {
  bookingId: ID,
  title: 'Anna — Мікронідлінг',
  description: 'Телефон: +39',
  startsAt: new Date('2027-03-15T09:00:00Z'),
  endsAt: new Date('2027-03-15T10:30:00Z'),
}

describe('busy intervals', () => {
  it('reads timed and all-day events, skips cancelled, free ("transparent") and the excluded booking, follows pages', async () => {
    const { api, calls } = stub({
      list: [
        {
          nextPageToken: 'p2',
          items: [
            { id: 'a', start: { dateTime: '2027-03-15T10:00:00+01:00' }, end: { dateTime: '2027-03-15T11:00:00+01:00' } },
            { id: 'b', status: 'cancelled', start: { dateTime: '2027-03-15T12:00:00+01:00' }, end: { dateTime: '2027-03-15T13:00:00+01:00' } },
            { id: 'c', transparency: 'transparent', start: { dateTime: '2027-03-15T14:00:00+01:00' }, end: { dateTime: '2027-03-15T15:00:00+01:00' } },
          ],
        },
        {
          items: [
            /* All-day event on the 16th (end is exclusive), in Rome time */
            { id: 'd', start: { date: '2027-03-16' }, end: { date: '2027-03-17' } },
            { id: ID, start: { dateTime: '2027-03-15T16:00:00+01:00' }, end: { dateTime: '2027-03-15T17:00:00+01:00' } },
            { id: 'e', extendedProperties: { private: { bookingId: ID } }, start: { dateTime: '2027-03-15T18:00:00+01:00' }, end: { dateTime: '2027-03-15T19:00:00+01:00' } },
            { id: 'f', start: { dateTime: '2027-03-15T20:00:00+01:00' }, end: { dateTime: '2027-03-15T20:00:00+01:00' } },
          ],
        },
      ],
    })
    const busy = await createGoogleCalendar(api, 'primary').busy(range, { excludeBookingId: ID })
    expect(busy).toEqual([
      { start: new Date('2027-03-15T09:00:00Z'), end: new Date('2027-03-15T10:00:00Z') },
      { start: new Date('2027-03-15T23:00:00Z'), end: new Date('2027-03-16T23:00:00Z') },
    ])
    expect(calls).toHaveLength(2)
    expect(calls[0]!.params).toMatchObject({ calendarId: 'primary', singleEvents: true, timeMin: range.start.toISOString(), timeMax: range.end.toISOString() })
    expect(calls[1]!.params.pageToken).toBe('p2')
  })

  it('wraps a Google failure in CalendarError without leaking details', async () => {
    const { api } = stub({ list: [httpError(401)] })
    const err = await createGoogleCalendar(api, 'primary').busy(range).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(CalendarError)
    expect((err as Error).message).toBe('Google Calendar: listing events failed (401)')
  })
})

describe('events', () => {
  it('updates the existing event with the booking id as event id', async () => {
    const { api, calls } = stub({ patch: [{}] })
    expect(await createGoogleCalendar(api, 'cal@example.com').upsertEvent(input)).toBe(ID)
    expect(calls.map((c) => c.method)).toEqual(['patch'])
    expect(calls[0]!.params).toMatchObject({ calendarId: 'cal@example.com', eventId: ID })
    expect(calls[0]!.params.requestBody).toEqual({
      summary: input.title,
      description: input.description,
      start: { dateTime: '2027-03-15T09:00:00.000Z', timeZone: 'Europe/Rome' },
      end: { dateTime: '2027-03-15T10:30:00.000Z', timeZone: 'Europe/Rome' },
      extendedProperties: { private: { bookingId: ID } },
      status: 'confirmed',
    })
  })

  it('creates the event with that id when there is none yet', async () => {
    const { api, calls } = stub({ patch: [httpError(404)], insert: [{}] })
    await createGoogleCalendar(api, 'primary').upsertEvent(input)
    expect(calls.map((c) => c.method)).toEqual(['patch', 'insert'])
    expect((calls[1]!.params.requestBody as { id: string }).id).toBe(ID)
  })

  it('takes over an event created in parallel (insert answers 409)', async () => {
    const { api, calls } = stub({ patch: [httpError(404), {}], insert: [httpError(409)] })
    await createGoogleCalendar(api, 'primary').upsertEvent(input)
    expect(calls.map((c) => c.method)).toEqual(['patch', 'insert', 'patch'])
  })

  it('reports other failures', async () => {
    const { api } = stub({ patch: [httpError(500)] })
    await expect(createGoogleCalendar(api, 'primary').upsertEvent(input)).rejects.toBeInstanceOf(CalendarError)
  })

  it('delete ignores 404 and 410 but not other errors', async () => {
    const cal = (script: Parameters<typeof stub>[0]) => createGoogleCalendar(stub(script).api, 'primary')
    await expect(cal({ delete: [httpError(404)] }).deleteEvent(ID)).resolves.toBeUndefined()
    await expect(cal({ delete: [httpError(410)] }).deleteEvent(ID)).resolves.toBeUndefined()
    await expect(cal({ delete: [httpError(403)] }).deleteEvent(ID)).rejects.toBeInstanceOf(CalendarError)
  })
})
