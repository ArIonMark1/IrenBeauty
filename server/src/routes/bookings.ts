import { Router, type RequestHandler } from 'express'
import { z } from 'zod'
import { createPendingBooking } from '../booking/createPending.js'
import { discardUndelivered } from '../booking/expire.js'
import type { MasterNotifier } from '../telegram/bot.js'
import { LOCALES, TOPICS } from '../models/Booking.js'
import { AppError } from '../http/errors.js'
import { logger } from '../logger.js'
import { emailClient } from '../email/notify.js'

/* Same rule as the phone field on the site (Contact.tsx) */
const PHONE_RE = /^\+?[0-9\s()-]{7,20}$/

const BookingSchema = z.object({
  serviceId: z.string().regex(/^[a-f0-9]{24}$/i),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  clientName: z.string().trim().min(1).max(80),
  phone: z.string().trim().regex(PHONE_RE),
  email: z.string().trim().max(120).pipe(z.email()),
  comment: z.string().trim().max(1000).default(''),
  consent: z.literal(true),
  locale: z.enum(LOCALES),
  topic: z.enum(TOPICS).optional(),
  website: z.string().max(200).optional(),
})

/* POST /api/bookings: creates a pending booking (spec §6, §12) */
export function bookingsRouter(opts: { holdMinutes: number; limiter: RequestHandler; notifier: MasterNotifier | null }) {
  const router = Router()

  router.post('/', opts.limiter, async (req, res) => {
    const body: unknown = req.body

    /* Honeypot: people never see this field; answer like a success and store nothing */
    const trap = (body as { website?: unknown } | null)?.website
    if (typeof trap === 'string' && trap !== '') {
      logger.info('Booking honeypot triggered')
      res.status(200).json({ ok: true })
      return
    }

    const parsed = BookingSchema.safeParse(body)
    if (!parsed.success) {
      /* Field names only, never values */
      logger.info({ fields: parsed.error.issues.map((i) => i.path.join('.')) }, 'Invalid booking request')
      throw new AppError('invalid', 400)
    }
    const { website: _website, consent: _consent, ...input } = parsed.data

    const booking = await createPendingBooking(input, { holdMinutes: opts.holdMinutes })
    logger.info({ bookingId: String(booking._id), service: booking.serviceNameSnapshot }, 'Pending booking created')

    /*
      The artist must see the booking. If Telegram refuses the card, the booking is dropped and its time
      released, and the form shows an error so the client can retry or call (owner's decision).
    */
    if (opts.notifier) {
      try {
        await opts.notifier.bookingCreated(booking._id)
      } catch (err) {
        logger.error({ bookingId: String(booking._id), errMessage: err instanceof Error ? err.message : String(err) }, 'Telegram card not delivered')
        await discardUndelivered(booking._id)
        throw new AppError('notify_failed', 502)
      }
    }

    /* "Request received" (spec §6 step 9), only once the artist has the card */
    emailClient('received', booking._id)

    res.status(201).json({
      ok: true,
      bookingId: String(booking._id),
      status: booking.status,
      startsAt: booking.startsAt.toISOString(),
      holdExpiresAt: booking.holdExpiresAt?.toISOString() ?? null,
    })
  })

  return router
}
