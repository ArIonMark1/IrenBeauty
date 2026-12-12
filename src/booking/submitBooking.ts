import type { Lang } from '../i18n/translations'

/*
  Address of the booking API (server/). Empty until the API is deployed; the form will be
  switched to its endpoints (/api/services, /api/availability, /api/bookings) in the frontend phase.
*/
const BOOKING_URL = ''

/* Заявка з форми запису */
export type BookingRequest = {
  name: string
  phone: string
  /* Required; the artist can answer by email as well */
  email: string
  /* Назва послуги українською (однаково незалежно від мови сайту) або порожньо */
  service: string
  /* Preferred day as YYYY-MM-DD (local date) or empty */
  date: string
  /* Preferred time as HH:MM, or empty for "any time" */
  time: string
  message: string
  /* Мова, якою клієнтка заповнювала форму: майстриня знає, якою мовою відповідати */
  lang: Lang
  /* Приховане поле-пастка для ботів; людина лишає його порожнім */
  website: string
}

/* Кидає помилку, якщо заявка не дійшла: тоді форма показує formError, а не «Дякуємо!» */
export async function submitBooking(data: BookingRequest): Promise<void> {
  if (!BOOKING_URL) throw new Error('BOOKING_URL is not set')
  const res = await fetch(BOOKING_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(15000),
  })
  if (!res.ok) throw new Error(`Booking failed: ${res.status}`)
}
