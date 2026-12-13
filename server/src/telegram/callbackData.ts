import { createHmac, timingSafeEqual } from 'node:crypto'

/*
  Inline button payloads are signed with a server secret (spec §7), so nobody can craft a callback
  for another booking. Telegram limits callback_data to 64 bytes:
  "<action>:<bookingId 24 hex>:<extra ≤10>:<signature 12>" is at most 51.
*/
export const ACTIONS = {
  confirm: 'c',
  askReject: 'r',
  reject: 'R',
  askCancel: 'x',
  cancel: 'X',
  /* Reschedule: list of days (extra = first day YYMMDD, optional) */
  pickDay: 's',
  /* Reschedule: times for a day (extra = YYMMDD) */
  pickTime: 'd',
  /* Reschedule: apply (extra = YYMMDDHHMM) */
  move: 't',
  /* Back to the booking card */
  back: 'b',
} as const

export type ActionCode = (typeof ACTIONS)[keyof typeof ACTIONS]
const CODES = new Set<string>(Object.values(ACTIONS))

export type Callback = { action: ActionCode; bookingId: string; extra: string }

const SIG_LENGTH = 12
const ID_RE = /^[a-f0-9]{24}$/
const EXTRA_RE = /^[0-9]{0,10}$/

/* The signing key is derived from TELEGRAM_WEBHOOK_SECRET, so no extra secret is needed */
export function signingKey(webhookSecret: string): Buffer {
  return createHmac('sha256', webhookSecret).update('irenbeauty:callback-data').digest()
}

const sign = (key: Buffer, body: string) => createHmac('sha256', key).update(body).digest('base64url').slice(0, SIG_LENGTH)

export function encodeCallback(key: Buffer, action: ActionCode, bookingId: string, extra = ''): string {
  if (!ID_RE.test(bookingId) || !EXTRA_RE.test(extra)) throw new Error('Bad callback payload')
  const body = `${action}:${bookingId}:${extra}`
  return `${body}:${sign(key, body)}`
}

export function decodeCallback(key: Buffer, data: string): Callback | null {
  const parts = data.split(':')
  if (parts.length !== 4) return null
  const [action, bookingId, extra, sig] = parts as [string, string, string, string]
  if (!CODES.has(action) || !ID_RE.test(bookingId) || !EXTRA_RE.test(extra) || sig.length !== SIG_LENGTH) return null
  const expected = Buffer.from(sign(key, `${action}:${bookingId}:${extra}`))
  const given = Buffer.from(sig)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null
  return { action: action as ActionCode, bookingId, extra }
}

/* "2027-03-15" <-> "270315", "10:00" <-> "1000" */
export const packDate = (date: string) => date.slice(2).replaceAll('-', '')
export const unpackDate = (s: string) => (/^\d{6}$/.test(s) ? `20${s.slice(0, 2)}-${s.slice(2, 4)}-${s.slice(4, 6)}` : null)
export const packTime = (time: string) => time.replace(':', '')
export const unpackTime = (s: string) => (/^\d{4}$/.test(s) ? `${s.slice(0, 2)}:${s.slice(2)}` : null)
