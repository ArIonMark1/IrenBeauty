import { EmailError, type Mailer, type OutgoingEmail } from './gateway.js'

const TIMEOUT_MS = 15_000

/* Resend adapter. The SDK is loaded lazily, so tests and runs without email never import it. */
export async function connectResend(config: { apiKey: string; from: string }): Promise<Mailer> {
  const { Resend } = await import('resend')
  const resend = new Resend(config.apiKey)

  return {
    async send(email: OutgoingEmail) {
      let timer: NodeJS.Timeout | undefined
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new EmailError('Resend did not answer in time')), TIMEOUT_MS)
      })
      try {
        /* The SDK returns { error } for API refusals instead of throwing */
        const { error } = await Promise.race([
          resend.emails.send(
            {
              from: config.from,
              to: email.to,
              subject: email.subject,
              html: email.html,
              text: email.text,
              attachments: email.attachments?.map((a) => ({ filename: a.filename, content: Buffer.from(a.content, 'utf8'), contentType: a.contentType })),
            },
            { idempotencyKey: email.idempotencyKey },
          ),
          timeout,
        ])
        if (error) throw new EmailError(`Resend refused: ${error.name}: ${error.message}`)
      } catch (err) {
        if (err instanceof EmailError) throw err
        throw new EmailError(err instanceof Error ? err.message : String(err), { cause: err })
      } finally {
        clearTimeout(timer)
      }
    },
  }
}
