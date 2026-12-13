import { schedule, type ScheduledTask } from 'node-cron'
import { expirePending } from './booking/expire.js'
import type { MasterNotifier } from './telegram/bot.js'
import { logger } from './logger.js'
import { retryFailedEmails } from './email/notify.js'

const errMessage = (err: unknown) => (err instanceof Error ? err.message : String(err))

/* Expires overdue holds and updates their Telegram cards; returns how many expired */
export async function runExpiry(notifier: MasterNotifier | null, now = new Date()): Promise<number> {
  const ids = await expirePending(now)
  if (ids.length > 0) logger.info({ count: ids.length }, 'Expired pending bookings')
  if (notifier) {
    for (const id of ids) {
      await notifier.bookingChanged(id).catch((err) => {
        logger.warn({ bookingId: String(id), errMessage: errMessage(err) }, 'Could not update Telegram card')
      })
    }
  }
  return ids.length
}

/*
  Background jobs. Expiry is also enforced whenever a booking is created or availability is read,
  so a sleeping host does not leave slots blocked; this job tidies the database and refreshes the
  artist's cards, which a sleeping host can only do once it wakes up.
*/
export function startJobs(notifier: MasterNotifier | null): ScheduledTask[] {
  const expiry = schedule('* * * * *', async () => {
    try {
      await runExpiry(notifier)
    } catch (err) {
      logger.error({ errMessage: errMessage(err) }, 'Expiry job failed')
    }
  })
  /* Client emails the provider refused or that timed out (spec §9) */
  const emails = schedule('*/5 * * * *', async () => {
    try {
      const sent = await retryFailedEmails()
      if (sent > 0) logger.info({ count: sent }, 'Retried client emails sent')
    } catch (err) {
      logger.error({ errMessage: errMessage(err) }, 'Email retry job failed')
    }
  })
  return [expiry, emails]
}
