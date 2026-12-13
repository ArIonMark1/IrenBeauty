import { EmailError, type Mailer, type OutgoingEmail } from '../src/email/gateway.js'

/* In-memory stand-in for Resend: keeps what was sent and can be told to fail */
export class FakeMailer implements Mailer {
  readonly sent: OutgoingEmail[] = []
  failing = false
  attempts = 0

  async send(email: OutgoingEmail) {
    this.attempts += 1
    if (this.failing) throw new EmailError('Resend is down (fake)')
    this.sent.push(email)
  }

  /* Subjects in order, handy for asserting which emails went out */
  get subjects() {
    return this.sent.map((e) => e.subject)
  }
}
