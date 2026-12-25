import { schedule, type ScheduledTask } from 'node-cron'
import { logger } from './logger.js'
import { retryFailedEmails } from './email/notify.js'

const errMessage = (err: unknown) => (err instanceof Error ? err.message : String(err))

/* Background jobs. Requests never expire: they wait until the artist answers. */
export function startJobs(): ScheduledTask[] {
  /* Client emails the provider refused or that timed out (spec §9) */
  const emails = schedule('*/5 * * * *', async () => {
    try {
      const sent = await retryFailedEmails()
      if (sent > 0) logger.info({ count: sent }, 'Retried client emails sent')
    } catch (err) {
      logger.error({ errMessage: errMessage(err) }, 'Email retry job failed')
    }
  })
  return [emails]
}
