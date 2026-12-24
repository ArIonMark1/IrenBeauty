import type { Lang } from '../i18n/translations'

/*
  Client for the booking API (server/).
  The address comes from VITE_BOOKING_API at build time: .env.development points the dev server at
  `npm run dev:memory` (http://localhost:3000); the GitHub Pages build gets it once the API is deployed.
  While it is empty the calendar shows "could not load" and the form shows formError.
*/
const API_BASE = (import.meta.env.VITE_BOOKING_API ?? '').trim().replace(/\/+$/, '')

/*
  What a consultation can be about, in the order the form lists them. Same keys as TOPICS in
  server/src/models/Booking.ts.
*/
export const TOPICS = ['general', 'skincare', 'pmu', 'microneedling', 'acne', 'body', 'removal'] as const
export type Topic = (typeof TOPICS)[number]

/* The only service the site books: a talk. Its length lives in the API catalogue (serviceSeed.ts). */
const CONSULTATION_KEY = 'consultation'

/* Free start times per day of one month: { '2026-12-15': ['08:00', '08:30'], ... }; days without slots are absent */
export type MonthSlots = Record<string, string[]>

/* Why a booking was refused: the time was taken meanwhile, or anything else (network, validation, Telegram) */
export class BookingError extends Error {
  readonly reason: 'slot_taken' | 'failed'
  constructor(reason: 'slot_taken' | 'failed') {
    super(`Booking failed: ${reason}`)
    this.reason = reason
  }
}

const TIMEOUT = 15000

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!API_BASE) throw new Error('VITE_BOOKING_API is not set')
  const res = await fetch(`${API_BASE}${path}`, { ...init, signal: AbortSignal.timeout(TIMEOUT) })
  const body: unknown = await res.json().catch(() => null)
  if (!res.ok) throw Object.assign(new Error(`API ${res.status}`), { status: res.status, body })
  return body as T
}

/* key -> id, fetched once per page; a failed attempt is forgotten so the next one retries */
let servicesPromise: Promise<Map<string, string>> | null = null

function serviceIds(): Promise<Map<string, string>> {
  servicesPromise ??= request<{ services: { id: string; key: string }[] }>('/api/services')
    .then((r) => new Map(r.services.map((s) => [s.key, s.id])))
    .catch((err: unknown) => {
      servicesPromise = null
      throw err
    })
  return servicesPromise
}

async function consultationId(): Promise<string> {
  const id = (await serviceIds()).get(CONSULTATION_KEY)
  if (!id) throw new Error('No consultation service')
  return id
}

/* GET /api/availability for one month (YYYY-MM) */
export async function fetchMonthSlots(month: string): Promise<MonthSlots> {
  const id = await consultationId()
  const r = await request<{ days: { date: string; slots: string[] }[] }>(
    `/api/availability?serviceId=${encodeURIComponent(id)}&month=${encodeURIComponent(month)}`,
  )
  return Object.fromEntries(r.days.map((d) => [d.date, d.slots]))
}

export type BookingInput = {
  topic: Topic
  /* YYYY-MM-DD and HH:MM, one of the free slots from fetchMonthSlots */
  date: string
  time: string
  clientName: string
  phone: string
  email: string
  comment: string
  /* Language the client used: the artist knows which language to answer in */
  locale: Lang
  /* The privacy checkbox; the form cannot be sent without it (required) */
  consent: true
  /* Hidden bot trap; people leave it empty */
  website: string
}

/* POST /api/bookings. Throws BookingError; the form then shows an error instead of "Thank you!" */
export async function createBooking(input: BookingInput): Promise<void> {
  try {
    await request('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...input, serviceId: await consultationId() }),
    })
  } catch (err) {
    /* 409: slot_unavailable (outside hours / already passed) or slot_taken (someone was faster) */
    const status = (err as { status?: number }).status
    throw new BookingError(status === 409 ? 'slot_taken' : 'failed')
  }
}
