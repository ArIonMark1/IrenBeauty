import type { Interval } from '../src/availability/slots.js'
import { CalendarError, type CalendarEventInput, type CalendarGateway } from '../src/calendar/gateway.js'

/* In-memory stand-in for Google Calendar: the artist's own events plus the events the server creates */
export class FakeCalendar implements CalendarGateway {
  /* Events the server created, by booking id */
  readonly events = new Map<string, CalendarEventInput>()
  /* Events the artist made by hand */
  readonly manual: Interval[] = []
  failing = false
  calls: string[] = []

  private check() {
    if (this.failing) throw new CalendarError('Google Calendar is down (fake)')
  }

  async busy(range: Interval, opts: { excludeBookingId?: string } = {}) {
    this.calls.push('busy')
    this.check()
    const own = [...this.events.values()]
      .filter((e) => e.bookingId !== opts.excludeBookingId)
      .map((e) => ({ start: e.startsAt, end: e.endsAt }))
    return [...this.manual, ...own].filter((i) => i.start < range.end && i.end > range.start)
  }

  async upsertEvent(input: CalendarEventInput) {
    this.calls.push('upsert')
    this.check()
    this.events.set(input.bookingId, input)
    return input.bookingId
  }

  async deleteEvent(bookingId: string) {
    this.calls.push('delete')
    this.check()
    this.events.delete(bookingId)
  }
}
