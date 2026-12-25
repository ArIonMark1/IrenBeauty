import type { Types } from 'mongoose'
import { Booking, type BookingAttrs, type EmailKind } from '../models/Booking.js'
import { Service } from '../models/Service.js'
import { SERVICE_TITLES, TOPIC_TITLES } from '../config/studio.js'
import { logger } from '../logger.js'
import { PROCEDURE_ASSIGNED } from '../booking/audit.js'
import { getMailer } from './gateway.js'
import { renderEmail } from './templates.js'
import { icsFor } from './ics.js'

/*
  Sending client emails without duplicates (spec §9, §17 "email without duplicates").
  Each email has a key (kind + the visit it is about). Before sending, the sender claims the key in
  booking.emails with a conditional update, so a double tap or two servers cannot send it twice; the
  provider's idempotency key covers a retry after a send that timed out but went through.
  A failed email is retried by the background job while it still matches the booking.
*/

export const MAX_ATTEMPTS = 5
/* A "sending" claim older than this is treated as a crash and may be retried */
const STUCK_MS = 10 * 60_000
/* Failed emails older than this are not retried any more */
const RETRY_WINDOW_MS = 24 * 3_600_000

type BookingLean = BookingAttrs & { _id: Types.ObjectId }
type Result = 'sent' | 'skipped' | 'failed'

let site = ''

/* The site address used in the "choose another time" button (first CLIENT_PUBLIC_URL entry) */
export function setEmailSiteUrl(url: string) {
  site = url
}

const errMessage = (err: unknown) => (err instanceof Error ? err.message : String(err))

/* The key this kind of email would have for the booking as it is now */
function keyFor(kind: EmailKind, b: BookingLean): string {
  const start = b.startsAt.toISOString()
  switch (kind) {
    case 'rejected':
      return 'rejected'
    /* With the number of the change, so moving back to an earlier time is still announced */
    case 'rescheduled':
    case 'procedure':
      return `${kind}:${revision(b)}:${start}`
    default:
      return `${kind}:${start}`
  }
}

/* How many times the artist moved the visit or assigned a procedure; also the .ics SEQUENCE */
const revision = (b: BookingLean) =>
  b.auditHistory.filter((a) => a.action === 'rescheduled' || a.action === PROCEDURE_ASSIGNED).length

/* An email is worth sending only while the booking is still in the state it describes */
function stillRelevant(kind: EmailKind, b: BookingLean): boolean {
  switch (kind) {
    case 'received':
      return b.status === 'pending'
    case 'confirmed':
      /* After a move or a new procedure the client gets that email instead */
      return b.status === 'confirmed' && revision(b) === 0
    case 'rescheduled':
    case 'procedure':
      return b.status === 'confirmed'
    case 'rejected':
      return b.status === 'rejected'
  }
}

async function claim(b: BookingLean, kind: EmailKind, key: string, now: Date): Promise<boolean> {
  const fresh = await Booking.updateOne(
    { _id: b._id, 'emails.key': { $ne: key } },
    { $push: { emails: { key, kind, status: 'sending', attempts: 1, at: now, sentAt: null } } },
  )
  if (fresh.modifiedCount === 1) return true
  /* Already there: take it over only if it failed, or a sender died while holding it */
  const retry = await Booking.updateOne(
    {
      _id: b._id,
      emails: {
        $elemMatch: {
          key,
          attempts: { $lt: MAX_ATTEMPTS },
          $or: [{ status: 'failed' }, { status: 'sending', at: { $lte: new Date(now.getTime() - STUCK_MS) } }],
        },
      },
    },
    { $set: { 'emails.$.status': 'sending', 'emails.$.at': now }, $inc: { 'emails.$.attempts': 1 } },
  )
  return retry.modifiedCount === 1
}

const mark = (id: Types.ObjectId, key: string, status: 'sent' | 'failed' | 'dropped', now: Date) =>
  Booking.updateOne(
    { _id: id, 'emails.key': key },
    { $set: { 'emails.$.status': status, ...(status === 'sent' ? { 'emails.$.sentAt': now } : {}) } },
  )

/*
  Sends one client email unless it was sent already or the booking moved on. Never throws: email is a
  courtesy, and a failure must not undo the artist's decision.
*/
export async function sendClientEmail(kind: EmailKind, bookingId: Types.ObjectId | string, now = new Date()): Promise<Result> {
  const mailer = getMailer()
  if (!mailer) return 'skipped'
  try {
    const b = await Booking.findById(bookingId).lean<BookingLean>()
    if (!b || !stillRelevant(kind, b)) return 'skipped'
    const key = keyFor(kind, b)
    if (!(await claim(b, kind, key, now))) return 'skipped'

    const service = await Service.findById(b.serviceId).lean()
    const title = (service && SERVICE_TITLES[service.key]?.[b.locale]) || b.serviceNameSnapshot
    const durationMinutes = Math.round((b.appointmentEndsAt.getTime() - b.startsAt.getTime()) / 60_000)
    const { subject, html, text } = renderEmail({
      kind,
      locale: b.locale,
      clientName: b.clientName,
      service: title,
      topic: b.topic ? TOPIC_TITLES[b.topic][b.locale] : '',
      startsAt: b.startsAt,
      durationMinutes,
      siteUrl: site,
    })
    const withIcs = kind === 'confirmed' || kind === 'rescheduled' || kind === 'procedure'

    try {
      await mailer.send({
        to: b.email,
        subject,
        html,
        text,
        attachments: withIcs
          ? [{
              filename: 'irenbeauty.ics',
              content: icsFor({ bookingId: String(b._id), service: title, startsAt: b.startsAt, endsAt: b.appointmentEndsAt, sequence: revision(b) }),
              contentType: 'text/calendar; charset=utf-8; method=PUBLISH',
            }]
          : undefined,
        idempotencyKey: `${String(b._id)}:${key}`,
      })
    } catch (err) {
      await mark(b._id, key, 'failed', now)
      /* No address or name in the log: the booking id is enough to find it */
      logger.warn({ bookingId: String(b._id), kind, errMessage: errMessage(err) }, 'Client email not sent, will retry')
      return 'failed'
    }
    await mark(b._id, key, 'sent', now)
    logger.info({ bookingId: String(b._id), kind }, 'Client email sent')
    return 'sent'
  } catch (err) {
    logger.error({ bookingId: String(bookingId), kind, errMessage: errMessage(err) }, 'Client email failed unexpectedly')
    return 'failed'
  }
}

/* Emails started in the background, so tests (and a clean shutdown) can wait for them */
const inFlight = new Set<Promise<unknown>>()

/* Starts sending without making the caller (a Telegram button, the booking form) wait for the provider */
export function emailClient(kind: EmailKind, bookingId: Types.ObjectId | string): void {
  const p = sendClientEmail(kind, bookingId).finally(() => inFlight.delete(p))
  inFlight.add(p)
}

export async function emailsSettled(): Promise<void> {
  while (inFlight.size > 0) await Promise.allSettled([...inFlight])
}

/*
  Background retry (jobs.ts): failed emails and stuck claims from the last 24 hours. An email that no longer
  matches its booking (moved, rejected, expired meanwhile) is dropped instead of sent late.
*/
export async function retryFailedEmails(now = new Date()): Promise<number> {
  if (!getMailer()) return 0
  const since = new Date(now.getTime() - RETRY_WINDOW_MS)
  const stuckBefore = new Date(now.getTime() - STUCK_MS)
  const bookings = await Booking.find({
    emails: {
      $elemMatch: {
        attempts: { $lt: MAX_ATTEMPTS },
        at: { $gte: since },
        $or: [{ status: 'failed' }, { status: 'sending', at: { $lte: stuckBefore } }],
      },
    },
  }).lean<BookingLean[]>()

  let sent = 0
  for (const b of bookings) {
    for (const e of b.emails) {
      const due = e.attempts < MAX_ATTEMPTS && e.at >= since && (e.status === 'failed' || (e.status === 'sending' && e.at <= stuckBefore))
      if (!due) continue
      const kind = e.kind as EmailKind
      if (!stillRelevant(kind, b) || keyFor(kind, b) !== e.key) {
        await mark(b._id, e.key, 'dropped', now)
        continue
      }
      if ((await sendClientEmail(kind, b._id, now)) === 'sent') sent += 1
    }
  }
  return sent
}
