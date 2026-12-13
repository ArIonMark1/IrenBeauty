import type { calendar_v3 } from 'googleapis'
import { DateTime } from 'luxon'
import type { Interval } from '../availability/slots.js'
import { TIMEZONE } from '../config/schedule.js'
import { CalendarError, type CalendarEventInput, type CalendarGateway } from './gateway.js'

export type GoogleConfig = {
  clientId: string
  clientSecret: string
  refreshToken: string
  calendarId: string
}

type EventsApi = Pick<calendar_v3.Calendar, 'events'>

const PAGE_SIZE = 250
const REQUEST_TIMEOUT_MS = 10_000

/* HTTP status of a failed Google call (googleapis puts it in `code` and `response.status`) */
function statusOf(err: unknown): number | undefined {
  const e = err as { code?: unknown; status?: unknown; response?: { status?: unknown } }
  for (const v of [e?.response?.status, e?.status, e?.code]) {
    const n = typeof v === 'string' ? Number(v) : v
    if (typeof n === 'number' && Number.isFinite(n)) return n
  }
  return undefined
}

/* A timed event has dateTime; an all-day event has date (end is exclusive) in the calendar's day */
function instant(t: calendar_v3.Schema$EventDateTime | undefined): Date | null {
  if (t?.dateTime) {
    const d = new Date(t.dateTime)
    return Number.isNaN(d.getTime()) ? null : d
  }
  if (t?.date) {
    const d = DateTime.fromISO(t.date, { zone: TIMEZONE }).startOf('day')
    return d.isValid ? d.toJSDate() : null
  }
  return null
}

/*
  Event ids are the booking ids. Google allows custom ids of 5-1024 characters from 0-9 and a-v, and a
  24-character hex ObjectId fits, so creating the same booking's event twice cannot make two events.
*/
export function createGoogleCalendar(api: EventsApi, calendarId: string): CalendarGateway {
  const events = api.events

  const wrap = (what: string, err: unknown) =>
    new CalendarError(`Google Calendar: ${what} failed (${statusOf(err) ?? 'no status'})`, { cause: err })

  const bodyOf = (input: CalendarEventInput): calendar_v3.Schema$Event => ({
    summary: input.title,
    description: input.description,
    start: { dateTime: input.startsAt.toISOString(), timeZone: TIMEZONE },
    end: { dateTime: input.endsAt.toISOString(), timeZone: TIMEZONE },
    extendedProperties: { private: { bookingId: input.bookingId } },
    /* A cancelled event can be revived by patching its status */
    status: 'confirmed',
  })

  return {
    async busy(range: Interval, opts: { excludeBookingId?: string } = {}) {
      const result: Interval[] = []
      let pageToken: string | undefined
      try {
        do {
          const res = await events.list(
            {
              calendarId,
              timeMin: range.start.toISOString(),
              timeMax: range.end.toISOString(),
              singleEvents: true,
              maxResults: PAGE_SIZE,
              ...(pageToken ? { pageToken } : {}),
              fields: 'nextPageToken,items(id,status,transparency,start,end,extendedProperties/private)',
            },
            { timeout: REQUEST_TIMEOUT_MS },
          )
          for (const ev of res.data.items ?? []) {
            if (ev.status === 'cancelled') continue
            /* "Show as free" events do not block time (same rule as Google's own free/busy) */
            if (ev.transparency === 'transparent') continue
            if (opts.excludeBookingId && (ev.id === opts.excludeBookingId || ev.extendedProperties?.private?.bookingId === opts.excludeBookingId)) continue
            const start = instant(ev.start ?? undefined)
            const end = instant(ev.end ?? undefined)
            if (start && end && end > start) result.push({ start, end })
          }
          pageToken = res.data.nextPageToken ?? undefined
        } while (pageToken)
      } catch (err) {
        throw wrap('listing events', err)
      }
      return result
    },

    async upsertEvent(input) {
      const eventId = input.bookingId
      const requestBody = bodyOf(input)
      const opts = { timeout: REQUEST_TIMEOUT_MS }
      try {
        await events.patch({ calendarId, eventId, requestBody }, opts)
        return eventId
      } catch (err) {
        if (statusOf(err) !== 404) throw wrap('updating the event', err)
      }
      try {
        await events.insert({ calendarId, requestBody: { ...requestBody, id: eventId } }, opts)
      } catch (err) {
        /* Created in the meantime by a parallel call: take it over */
        if (statusOf(err) !== 409) throw wrap('creating the event', err)
        try {
          await events.patch({ calendarId, eventId, requestBody }, opts)
        } catch (err2) {
          throw wrap('updating the event', err2)
        }
      }
      return eventId
    },

    async deleteEvent(bookingId) {
      try {
        await events.delete({ calendarId, eventId: bookingId }, { timeout: REQUEST_TIMEOUT_MS })
      } catch (err) {
        /* 404 not found, 410 already deleted */
        const status = statusOf(err)
        if (status !== 404 && status !== 410) throw wrap('deleting the event', err)
      }
    },
  }
}

/* The real adapter; googleapis is loaded only when Google is configured (it is a large package) */
export async function connectGoogleCalendar(config: GoogleConfig): Promise<CalendarGateway> {
  const { google } = await import('googleapis')
  const auth = new google.auth.OAuth2(config.clientId, config.clientSecret)
  auth.setCredentials({ refresh_token: config.refreshToken })
  return createGoogleCalendar(google.calendar({ version: 'v3', auth }), config.calendarId)
}
