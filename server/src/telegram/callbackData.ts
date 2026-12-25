import { createHmac, timingSafeEqual } from 'node:crypto'

/*
  Inline button payloads are signed with a server secret (spec §7), so nobody can craft a callback
  for another booking. Telegram limits callback_data to 64 bytes:
  "<action>:<bookingId 24 hex>:<extra ≤12>:<signature 12>" is at most 52.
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
  /* Assign a procedure: list of treatments */
  pickProcedure: 'p',
  /* Assign: durations (extra = treatment digit) */
  pickDuration: 'u',
  /* Assign: days (extra = treatment digit + duration digit, then optionally the first day YYMMDD) */
  procedureDay: 'q',
  /* Assign: times for a day (extra = treatment + duration + YYMMDD) */
  procedureTime: 'w',
  /* Assign: apply (extra = treatment + duration + YYMMDDHHMM) */
  assign: 'a',
  /* Back to the booking card */
  back: 'b',
} as const

export type ActionCode = (typeof ACTIONS)[keyof typeof ACTIONS]
const CODES = new Set<string>(Object.values(ACTIONS))

export type Callback = { action: ActionCode; bookingId: string; extra: string }

const SIG_LENGTH = 12
const ID_RE = /^[a-f0-9]{24}$/
const EXTRA_RE = /^[0-9]{0,12}$/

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

/*
  One-digit codes for the assign steps. Buttons already sent to the artist keep these digits, so never
  renumber them: add new ones at the end.
*/
const PROCEDURE_CODES = ['pmu', 'skincare', 'microneedling', 'body', 'acne', 'removal']
const DURATION_CODES = [60, 90, 120, 150, 180]

const packCode = <T>(list: T[], value: T): string => {
  const i = list.indexOf(value)
  if (i < 0) throw new Error('No callback code for this choice')
  return String(i + 1)
}
export const packProcedure = (key: string) => packCode(PROCEDURE_CODES, key)
export const unpackProcedure = (s: string) => PROCEDURE_CODES[Number(s) - 1] ?? null
export const packDuration = (minutes: number) => packCode(DURATION_CODES, minutes)
export const unpackDuration = (s: string) => DURATION_CODES[Number(s) - 1] ?? null

/* "2027-03-15" <-> "270315", "10:00" <-> "1000" */
export const packDate = (date: string) => date.slice(2).replaceAll('-', '')
export const unpackDate = (s: string) => (/^\d{6}$/.test(s) ? `20${s.slice(0, 2)}-${s.slice(2, 4)}-${s.slice(4, 6)}` : null)
export const packTime = (time: string) => time.replace(':', '')
export const unpackTime = (s: string) => (/^\d{4}$/.test(s) ? `${s.slice(0, 2)}:${s.slice(2)}` : null)
