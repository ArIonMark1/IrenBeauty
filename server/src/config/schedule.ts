/*
  Working schedule (spec §4). All times are wall-clock times in Europe/Rome.
  Keep FIRST_BOOKABLE_DAY_OFFSET and MAX_DAYS_AHEAD in step with src/booking/schedule.ts on the site.
*/
export const TIMEZONE = 'Europe/Rome'

/* Luxon weekdays: 1 = Monday … 7 = Sunday. Sunday is always closed. */
export const WORKDAYS = new Set([1, 2, 3, 4, 5, 6])

/* First possible start, minutes from midnight */
export const DAY_OPEN_MINUTES = 8 * 60 // 08:00

/* The service together with its buffer must end by this time */
export const LATEST_END_MINUTES = 18 * 60 // 18:00

/* Start times are offered on this grid; SlotLocks are cut into chunks of the same size */
export const SLOT_STEP_MINUTES = 30

/* Bookable days start tomorrow (the site's calendar does the same) */
export const FIRST_BOOKABLE_DAY_OFFSET = 1

/* How far ahead a client can book */
export const MAX_DAYS_AHEAD = 90

/* One studio, one calendar: SlotLock unique index is (calendarId, slotStartsAt) */
export const MASTER_CALENDAR_ID = 'master'
