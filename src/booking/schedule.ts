/*
  Working schedule used by the booking form's date & time picker.
  Change hours or days off here; the calendar and the time list follow automatically.
*/

/* Days of the week the artist does not work (0 = Sunday … 6 = Saturday) */
export const CLOSED_DAYS = [0]

/* Bookable time slots: from the first one to the last one, every STEP minutes */
const FIRST_SLOT = 8 * 60 // 08:00
const LAST_SLOT = 18 * 60 + 30 // 18:30 (the studio closes at 19:00)
const STEP = 30

/* How far ahead a client can pick a date */
export const MAX_DAYS_AHEAD = 90

const pad = (n: number) => String(n).padStart(2, '0')

export const TIME_SLOTS: string[] = Array.from(
  { length: (LAST_SLOT - FIRST_SLOT) / STEP + 1 },
  (_, i) => {
    const minutes = FIRST_SLOT + i * STEP
    return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
  },
)

/* YYYY-MM-DD in local time (toISOString would shift the day by the time zone) */
export const toDateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const addDays = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days)
