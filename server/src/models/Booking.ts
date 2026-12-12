import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose'

/* Booking lifecycle (spec §5). Rescheduling keeps `confirmed` and adds an auditHistory entry. */
export const BOOKING_STATUSES = ['pending', 'confirmed', 'rejected', 'expired', 'cancelled'] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

export const LOCALES = ['uk', 'en', 'it'] as const
export type Locale = (typeof LOCALES)[number]

const auditEntrySchema = new Schema(
  {
    at: { type: Date, required: true },
    action: { type: String, required: true },
    /* client, master or system */
    by: { type: String, required: true },
    from: { type: Date },
    to: { type: Date },
    note: { type: String },
  },
  { _id: false },
)

const bookingSchema = new Schema(
  {
    serviceId: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
    serviceNameSnapshot: { type: String, required: true },
    clientName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    comment: { type: String, default: '' },
    startsAt: { type: Date, required: true },
    /* End of the procedure itself (what the client sees in the .ics) */
    appointmentEndsAt: { type: Date, required: true },
    /* End of the procedure plus the artist's buffer (what blocks the calendar) */
    occupiedEndsAt: { type: Date, required: true },
    timezone: { type: String, required: true, default: 'Europe/Rome' },
    status: { type: String, enum: BOOKING_STATUSES, required: true, default: 'pending' },
    /* Set while pending; the slot is released after this moment */
    holdExpiresAt: { type: Date, default: null },
    /* Short claim while the artist's "confirm" is being processed, so a double tap runs once */
    processingUntil: { type: Date, default: null },
    googleCalendarEventId: { type: String, default: null },
    telegramMessageId: { type: Number, default: null },
    reminderSentAt: { type: Date, default: null },
    locale: { type: String, enum: LOCALES, required: true },
    auditHistory: { type: [auditEntrySchema], default: [] },
  },
  { timestamps: true },
)

bookingSchema.index({ status: 1, holdExpiresAt: 1 })
bookingSchema.index({ status: 1, startsAt: 1 })

export type BookingAttrs = InferSchemaType<typeof bookingSchema>
export type BookingDoc = HydratedDocument<BookingAttrs>
export const Booking = model('Booking', bookingSchema)
