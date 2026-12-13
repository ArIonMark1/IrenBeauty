import { describe, expect, it } from 'vitest'
import { DateTime } from 'luxon'
import {
  candidateStarts,
  chunkStarts,
  monthDates,
  parseDate,
  resolveSlot,
  slotsForDay,
  type Interval,
} from '../src/availability/slots.js'

const PMU = { durationMinutes: 90, bufferMinutes: 30 }
const SHORT = { durationMinutes: 60, bufferMinutes: 30 }

/* A fixed "now": Wednesday 2027-03-10 12:00 in Rome */
const NOW = DateTime.fromISO('2027-03-10T12:00', { zone: 'Europe/Rome' }).toJSDate()
const rome = (iso: string) => DateTime.fromISO(iso, { zone: 'Europe/Rome' }).toJSDate()

describe('schedule limits', () => {
  it('last start is 16:00 for permanent makeup and 16:30 for 60-minute services', () => {
    const pmu = slotsForDay(PMU, '2027-03-15', [], NOW)
    const short = slotsForDay(SHORT, '2027-03-15', [], NOW)
    expect(pmu[0]).toBe('08:00')
    expect(pmu.at(-1)).toBe('16:00')
    expect(short[0]).toBe('08:00')
    expect(short.at(-1)).toBe('16:30')
    expect(pmu).toHaveLength(17)
    expect(short).toHaveLength(18)
  })

  it('offers nothing on Sunday, today, in the past or beyond 90 days', () => {
    expect(slotsForDay(SHORT, '2027-03-14', [], NOW)).toEqual([]) // Sunday
    expect(slotsForDay(SHORT, '2027-03-10', [], NOW)).toEqual([]) // today
    expect(slotsForDay(SHORT, '2027-03-01', [], NOW)).toEqual([]) // past
    expect(slotsForDay(SHORT, '2027-06-09', [], NOW)).toEqual([]) // 91 days ahead
    expect(slotsForDay(SHORT, '2027-06-08', [], NOW).length).toBeGreaterThan(0) // 90 days ahead
    expect(slotsForDay(SHORT, '2027-03-11', [], NOW).length).toBeGreaterThan(0) // tomorrow
  })

  it('rejects malformed or impossible dates and months', () => {
    expect(parseDate('2027-02-30')).toBeNull()
    expect(parseDate('27-02-01')).toBeNull()
    expect(monthDates('2027-13')).toBeNull()
    expect(monthDates('2028-02')).toHaveLength(29)
  })
})

describe('busy time and buffer', () => {
  it('a 10:00 PMU booking (occupied until 12:00) blocks starts that would overlap it', () => {
    const busy: Interval[] = [{ start: rome('2027-03-15T10:00'), end: rome('2027-03-15T12:00') }]
    const slots = slotsForDay(SHORT, '2027-03-15', busy, NOW)
    /* 60 + 30 min: 08:30 ends 10:00 (fits), 09:00 would end 10:30 (overlaps) */
    expect(slots).toContain('08:30')
    expect(slots).not.toContain('09:00')
    expect(slots).not.toContain('11:30')
    expect(slots).toContain('12:00')
  })

  it('a blocked period hides every slot that touches it', () => {
    const busy: Interval[] = [{ start: rome('2027-03-15T08:00'), end: rome('2027-03-15T18:00') }]
    expect(slotsForDay(PMU, '2027-03-15', busy, NOW)).toEqual([])
  })

  it('resolveSlot accepts only grid times inside the schedule', () => {
    expect(resolveSlot(PMU, '2027-03-15', '16:00', NOW)).not.toBeNull()
    expect(resolveSlot(PMU, '2027-03-15', '16:30', NOW)).toBeNull()
    expect(resolveSlot(PMU, '2027-03-15', '10:15', NOW)).toBeNull()
    expect(resolveSlot(PMU, '2027-03-15', '07:30', NOW)).toBeNull()
    expect(resolveSlot(PMU, '2027-03-14', '10:00', NOW)).toBeNull()
  })

  it('splits the occupied time into 30-minute chunks', () => {
    const slot = resolveSlot(PMU, '2027-03-15', '10:00', NOW)!
    expect(chunkStarts(slot)).toHaveLength(4)
    expect(slot.appointmentEndsAt.getTime() - slot.startsAt.getTime()).toBe(90 * 60_000)
    expect(slot.occupiedEndsAt.getTime() - slot.startsAt.getTime()).toBe(120 * 60_000)
  })
})

describe('daylight saving time in Europe/Rome', () => {
  it('spring forward (Sunday 2027-03-28): 08:00 is 07:00Z before and 06:00Z after', () => {
    expect(candidateStarts(SHORT, parseDate('2027-03-27')!)[0]!.startsAt.toISOString()).toBe('2027-03-27T07:00:00.000Z')
    expect(candidateStarts(SHORT, parseDate('2027-03-28')!)[0]!.startsAt.toISOString()).toBe('2027-03-28T06:00:00.000Z')
    expect(candidateStarts(SHORT, parseDate('2027-03-29')!)[0]!.startsAt.toISOString()).toBe('2027-03-29T06:00:00.000Z')
    /* Same number of slots on the Monday after the change */
    expect(slotsForDay(SHORT, '2027-03-29', [], NOW)).toHaveLength(18)
  })

  it('fall back (Sunday 2027-10-31): 08:00 is 06:00Z before and 07:00Z after', () => {
    const now = rome('2027-10-20T12:00')
    expect(candidateStarts(SHORT, parseDate('2027-10-30')!)[0]!.startsAt.toISOString()).toBe('2027-10-30T06:00:00.000Z')
    expect(candidateStarts(SHORT, parseDate('2027-11-01')!)[0]!.startsAt.toISOString()).toBe('2027-11-01T07:00:00.000Z')
    expect(slotsForDay(SHORT, '2027-11-01', [], now)).toHaveLength(18)
    expect(slotsForDay(SHORT, '2027-10-31', [], now)).toEqual([])
  })
})
