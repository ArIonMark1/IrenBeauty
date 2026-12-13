/*
  Outgoing email (spec §9). The rest of the server only knows this interface, so the real adapter
  (resend.ts) can be swapped for a fake in tests.
*/
export type OutgoingEmail = {
  to: string
  subject: string
  html: string
  text: string
  attachments?: { filename: string; content: string; contentType: string }[]
  /* Same key = same email: the provider drops a repeat within 24 h, so a retry never sends twice */
  idempotencyKey: string
}

export interface Mailer {
  send(email: OutgoingEmail): Promise<void>
}

/* The provider did not answer or refused (network, bad key, unverified sender, rate limit) */
export class EmailError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'EmailError'
  }
}

let current: Mailer | null = null

export function setMailer(mailer: Mailer | null) {
  current = mailer
}

export function getMailer(): Mailer | null {
  return current
}
