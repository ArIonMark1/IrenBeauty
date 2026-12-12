import { schedule, type ScheduledTask } from 'node-cron'
import { expirePending } from './booking/expire.js'
import { logger } from './logger.js'

/*
  Background jobs. Expiry is also enforced whenever a booking is created or availability is read,
  so a sleeping host does not leave slots blocked; this job only tidies the database.
*/
export function startJobs(): ScheduledTask[] {
  const expiry = schedule('* * * * *', async () => {
    try {
      const n = await expirePending()
      if (n > 0) logger.info({ count: n }, 'Expired pending bookings')
    } catch (err) {
      logger.error({ errMessage: err instanceof Error ? err.message : String(err) }, 'Expiry job failed')
    }
  })
  return [expiry]
}
