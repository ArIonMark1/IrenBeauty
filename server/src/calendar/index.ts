import type { Env } from '../config/env.js'
import { googleConfig } from '../config/env.js'
import { logger } from '../logger.js'
import { connectGoogleCalendar } from './google.js'
import { getCalendar, setCalendar } from './gateway.js'

/*
  Connects Google Calendar when the four GOOGLE_* variables are set and registers it for the whole server.
  A bad or revoked token does not stop the server: it is logged loudly, availability keeps working from the
  database, and the artist sees "could not update Google Calendar" when she confirms.
*/
export async function setupCalendar(env: Env): Promise<void> {
  const config = googleConfig(env)
  if (!config) {
    logger.warn('Google Calendar is not configured: the artist\'s calendar is not checked and no events are created')
    return
  }
  const gateway = await connectGoogleCalendar(config)
  setCalendar(gateway)
  try {
    const now = new Date()
    await gateway.busy({ start: now, end: new Date(now.getTime() + 3_600_000) })
    logger.info('Google Calendar connected')
  } catch (err) {
    logger.error({ errMessage: err instanceof Error ? err.message : String(err) }, 'Google Calendar check failed: fix GOOGLE_* variables (the token may be revoked or expired)')
  }
}

export { getCalendar }
