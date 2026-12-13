import { emailConfig, siteUrl, type Env } from '../config/env.js'
import { logger } from '../logger.js'
import { setMailer } from './gateway.js'
import { connectResend } from './resend.js'
import { setEmailSiteUrl } from './notify.js'

/*
  Connects Resend when EMAIL_PROVIDER_API_KEY and EMAIL_FROM are set. Without them bookings work as
  before and clients simply get no emails.
*/
export async function setupEmail(env: Env): Promise<void> {
  setEmailSiteUrl(siteUrl(env))
  const config = emailConfig(env)
  if (!config) {
    logger.warn('Email is not configured: clients get no emails')
    return
  }
  setMailer(await connectResend(config))
  logger.info('Client emails via Resend enabled')
}

export { emailClient, emailsSettled, retryFailedEmails } from './notify.js'
