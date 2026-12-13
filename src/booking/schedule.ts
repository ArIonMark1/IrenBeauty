/*
  Date helpers for the booking form. Working days and free times come from the booking API
  (GET /api/availability, rules in server/src/config/schedule.ts); the site only limits how far
  the calendar can be paged.
*/

/* How far ahead a client can page the calendar; matches the API's 90-day window */
export const MAX_DAYS_AHEAD = 90

const pad = (n: number) => String(n).padStart(2, '0')

/* YYYY-MM-DD in local time (toISOString would shift the day by the time zone) */
export const toDateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/* YYYY-MM of a date, the unit the availability API works in */
export const toMonthKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`

export const addDays = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days)
