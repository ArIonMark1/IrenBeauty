import type { Types } from 'mongoose'
import { shortId } from '../telegram/format.js'
import type { CalendarEventInput } from './gateway.js'

type EventSource = {
  _id: Types.ObjectId
  clientName: string
  serviceNameSnapshot: string
  phone: string
  email: string
  comment?: string | null
  startsAt: Date
  occupiedEndsAt: Date
}

/*
  Spec §8: title "Client — Service"; description with phone, email, comment and the booking number;
  starts at the visit and ends when the service plus the artist's buffer ends, so the buffer blocks
  the calendar too.
*/
export function eventFor(b: EventSource): CalendarEventInput {
  const id = b._id.toString()
  const lines = [
    `Заявка №${shortId(b)}`,
    `Телефон: ${b.phone}`,
    `Email: ${b.email}`,
  ]
  if (b.comment) lines.push(`Коментар: ${b.comment}`)
  lines.push('', `ID заявки: ${id}`)
  return {
    bookingId: id,
    title: `${b.clientName} — ${b.serviceNameSnapshot}`,
    description: lines.join('\n'),
    startsAt: b.startsAt,
    endsAt: b.occupiedEndsAt,
  }
}
