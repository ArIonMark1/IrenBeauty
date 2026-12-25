import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose'

/*
  Booking lifecycle (spec §5). A pending booking waits for the artist without a time limit; `expired` is left
  for old records and for requests whose Telegram card was not delivered. Rescheduling keeps `confirmed` and adds an auditHistory entry.
*/
export const BOOKING_STATUSES = ['pending', 'confirmed', 'rejected', 'expired', 'cancelled'] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

export const LOCALES = ['uk', 'en', 'it'] as const
export type Locale = (typeof LOCALES)[number]

/* What the client wants to talk about at a consultation; general = "I would like advice" */
export const TOPICS = ['general', 'skincare', 'pmu', 'microneedling', 'acne', 'body', 'removal'] as const
export type Topic = (typeof TOPICS)[number]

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

/* Client emails (spec §9). One entry per email, keyed so a repeat (double tap, retry) never sends twice */
export const EMAIL_KINDS = ['received', 'confirmed', 'rejected', 'rescheduled', 'procedure'] as const
export type EmailKind = (typeof EMAIL_KINDS)[number]

const emailLogSchema = new Schema(
  {
    /* kind plus what it was about, e.g. "confirmed:2026-12-16T12:00:00.000Z"; see keyFor in email/notify.ts */
    key: { type: String, required: true },
    kind: { type: String, enum: EMAIL_KINDS, required: true },
    /* sending: claimed by a sender; failed: the retry job picks it up; sent: done; dropped: outdated, never sent */
    status: { type: String, enum: ['sending', 'sent', 'failed', 'dropped'], required: true },
    attempts: { type: Number, required: true, default: 0 },
    /* Last attempt (claim) */
    at: { type: Date, required: true },
    sentAt: { type: Date, default: null },
  },
  { _id: false },
)

const bookingSchema = new Schema(
  {
    serviceId: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
    serviceNameSnapshot: { type: String, required: true },
    /* Only for consultations */
    topic: { type: String, enum: [...TOPICS, null], default: null },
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
    /* Short claim while the artist's "confirm" is being processed, so a double tap runs once */
    processingUntil: { type: Date, default: null },
    googleCalendarEventId: { type: String, default: null },
    telegramMessageId: { type: Number, default: null },
    reminderSentAt: { type: Date, default: null },
    locale: { type: String, enum: LOCALES, required: true },
    auditHistory: { type: [auditEntrySchema], default: [] },
    emails: { type: [emailLogSchema], default: [] },
  },
  { timestamps: true },
)

bookingSchema.index({ status: 1, startsAt: 1 })
/* The retry job looks for failed or stuck emails */
bookingSchema.index({ 'emails.status': 1 })

export type BookingAttrs = InferSchemaType<typeof bookingSchema>
export type BookingDoc = HydratedDocument<BookingAttrs>
export const Booking = model('Booking', bookingSchema)
