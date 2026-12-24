import type { Types } from 'mongoose'
import { shortId } from '../telegram/format.js'
import type { CalendarEventInput } from './gateway.js'
import { TOPIC_TITLES } from '../config/studio.js'
import type { Topic } from '../models/Booking.js'

type EventSource = {
  _id: Types.ObjectId
  clientName: string
  serviceNameSnapshot: string
  topic?: Topic | null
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
    ...(b.topic ? [`Ім'я: ${b.clientName}`, `Тема: ${TOPIC_TITLES[b.topic].uk}`] : []),
    `Телефон: ${b.phone}`,
    `Email: ${b.email}`,
  ]
  if (b.comment) lines.push(`Коментар: ${b.comment}`)
  lines.push('', `ID заявки: ${id}`)
  return {
    bookingId: id,
    /* A consultation title carries nothing about the client or the topic */
    title: b.topic ? 'Consulenza IrenBeauty' : `${b.clientName} — ${b.serviceNameSnapshot}`,
    description: lines.join('\n'),
    startsAt: b.startsAt,
    endsAt: b.occupiedEndsAt,
  }
}
