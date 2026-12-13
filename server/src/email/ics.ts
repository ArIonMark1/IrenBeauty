import ical, { ICalCalendarMethod } from 'ical-generator'
import { STUDIO } from '../config/studio.js'

/*
  The .ics attached to "confirmed" and "rescheduled" emails (spec §9): the procedure itself, without the
  artist's buffer. The UID stays the same for a booking and SEQUENCE grows with every reschedule, so a
  calendar that already has the visit updates it instead of adding a second one.
*/
export function icsFor(b: { bookingId: string; service: string; startsAt: Date; endsAt: Date; sequence: number }): string {
  const cal = ical({ name: STUDIO.name, prodId: { company: 'IrenBeauty', product: 'booking', language: 'EN' }, method: ICalCalendarMethod.PUBLISH })
  cal.createEvent({
    id: `${b.bookingId}@irenbeauty`,
    sequence: b.sequence,
    start: b.startsAt,
    end: b.endsAt,
    summary: `${STUDIO.name}: ${b.service}`,
    location: STUDIO.address,
    description: `${STUDIO.phoneDisplay}\n${STUDIO.whatsapp}\n${STUDIO.instagram}`,
  })
  return cal.toString()
}
