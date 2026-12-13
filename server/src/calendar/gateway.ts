import type { Interval } from '../availability/slots.js'

/*
  The artist's external calendar (Google Calendar). The rest of the server only knows this interface,
  so the real adapter (google.ts) can be swapped for a fake in tests.
*/
export type CalendarEventInput = {
  /* The booking's id; the event id on the calendar is derived from it, so repeating a call never duplicates */
  bookingId: string
  title: string
  description: string
  startsAt: Date
  endsAt: Date
}

export interface CalendarGateway {
  /* Busy intervals in the range, ignoring the event that belongs to `excludeBookingId` */
  busy(range: Interval, opts?: { excludeBookingId?: string }): Promise<Interval[]>
  /* Creates the booking's event, or moves it if it already exists. Returns the calendar event id. */
  upsertEvent(input: CalendarEventInput): Promise<string>
  /* Removes the booking's event; a missing event is not an error */
  deleteEvent(bookingId: string): Promise<void>
}

/* The calendar did not answer or refused (network, quota, revoked token) */
export class CalendarError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'CalendarError'
  }
}

let current: CalendarGateway | null = null

export function setCalendar(gateway: CalendarGateway | null) {
  current = gateway
}

export function getCalendar(): CalendarGateway | null {
  return current
}
