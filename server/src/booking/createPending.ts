import mongoose from 'mongoose'
import { Booking, type BookingDoc, type Locale } from '../models/Booking.js'
import { Service } from '../models/Service.js'
import { SlotLock } from '../models/SlotLock.js'
import { BlockedPeriod } from '../models/BlockedPeriod.js'
import { chunkStarts, overlaps, resolveSlot } from '../availability/slots.js'
import { loadExternalBusy } from '../availability/busy.js'
import { MASTER_CALENDAR_ID, TIMEZONE } from '../config/schedule.js'
import { AppError, SlotTakenError } from '../http/errors.js'
import { expireBookings } from './expire.js'

export type PendingInput = {
  serviceId: string
  date: string
  time: string
  clientName: string
  phone: string
  email: string
  comment: string
  locale: Locale
}

/* MongoDB duplicate key, either as a plain error or inside a bulk write error */
function isDuplicateKey(err: unknown): boolean {
  const e = err as { code?: number; writeErrors?: { code?: number }[] }
  return e?.code === 11000 || (Array.isArray(e?.writeErrors) && e.writeErrors.some((w) => w.code === 11000))
}

/*
  Creates a pending booking and holds its time (spec §6.6–6.7).
  Inside one transaction: release stale holds on the same chunks, check manual blocks, insert the booking,
  insert one SlotLock per 30-minute chunk. The unique (calendarId, slotStartsAt) index turns any race
  into a duplicate key error, which becomes 409 slot_taken.
*/
export async function createPendingBooking(
  input: PendingInput,
  opts: { holdMinutes: number; now?: Date },
): Promise<BookingDoc> {
  const now = opts.now ?? new Date()
  const service = await Service.findOne({ _id: input.serviceId, active: true })
  if (!service) throw new AppError('service_not_found', 404)

  const slot = resolveSlot(service, input.date, input.time, now)
  if (!slot) throw new AppError('slot_unavailable', 409)
  const chunks = chunkStarts(slot)
  const holdExpiresAt = new Date(now.getTime() + opts.holdMinutes * 60_000)

  /* External calendars are checked before the transaction: they are not part of it */
  const external = await loadExternalBusy({ start: slot.startsAt, end: slot.occupiedEndsAt })
  if (external.some((b) => overlaps({ start: slot.startsAt, end: slot.occupiedEndsAt }, b))) throw new SlotTakenError()

  let created: BookingDoc | undefined
  try {
    await mongoose.connection.transaction(async (session) => {
      const stale = await SlotLock.find({
        calendarId: MASTER_CALENDAR_ID,
        slotStartsAt: { $in: chunks },
        status: 'pending',
        expiresAt: { $lte: now },
      })
        .select({ bookingId: 1 })
        .session(session)
        .lean()
      await expireBookings(
        stale.map((l) => l.bookingId),
        now,
        session,
      )

      const blocked = await BlockedPeriod.exists({
        startsAt: { $lt: slot.occupiedEndsAt },
        endsAt: { $gt: slot.startsAt },
      }).session(session)
      if (blocked) throw new SlotTakenError()

      const [booking] = await Booking.create(
        [
          {
            serviceId: service._id,
            serviceNameSnapshot: service.name,
            clientName: input.clientName,
            phone: input.phone,
            email: input.email,
            comment: input.comment,
            startsAt: slot.startsAt,
            appointmentEndsAt: slot.appointmentEndsAt,
            occupiedEndsAt: slot.occupiedEndsAt,
            timezone: TIMEZONE,
            status: 'pending',
            holdExpiresAt,
            locale: input.locale,
            auditHistory: [{ at: now, action: 'created', by: 'client', to: slot.startsAt }],
          },
        ],
        { session },
      )
      if (!booking) throw new Error('Booking was not created')

      await SlotLock.insertMany(
        chunks.map((slotStartsAt) => ({
          calendarId: MASTER_CALENDAR_ID,
          bookingId: booking._id,
          slotStartsAt,
          status: 'pending',
          expiresAt: holdExpiresAt,
        })),
        { session },
      )
      created = booking
    })
  } catch (err) {
    if (isDuplicateKey(err)) throw new SlotTakenError()
    throw err
  }
  if (!created) throw new Error('Booking transaction finished without a booking')
  return created
}
