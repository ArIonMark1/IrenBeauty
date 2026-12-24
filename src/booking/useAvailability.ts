import { useState } from 'react'
import { fetchMonthSlots, type MonthSlots } from './api'

export type MonthState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; days: MonthSlots; at: number }

/* Free slots go stale while the page stays open; reopening the calendar after this long asks again */
const FRESH_MS = 60_000

/*
  Free consultation slots, month by month, as the calendar is opened and paged. The topic does not
  matter: every consultation takes the same time.
  Loading starts only from event handlers (opening the calendar, changing the month, a refused booking),
  never on mount: visitors who do not book make no requests to the API.
*/
export function useAvailability() {
  const [cache, setCache] = useState<Record<string, MonthState>>({})

  const fetchInto = (month: string) => {
    setCache((c) => ({ ...c, [month]: { status: 'loading' } }))
    fetchMonthSlots(month).then(
      (days) => setCache((c) => ({ ...c, [month]: { status: 'ready', days, at: Date.now() } })),
      () => setCache((c) => ({ ...c, [month]: { status: 'error' } })),
    )
  }

  return {
    /* State of one month (YYYY-MM); undefined until it is asked for */
    month: (month: string): MonthState | undefined => cache[month],

    /* Loads a month unless it is already loading or fresh; failed and stale months are asked again */
    load: (month: string) => {
      const cur = cache[month]
      if (cur?.status === 'loading') return
      if (cur?.status === 'ready' && Date.now() - cur.at < FRESH_MS) return
      fetchInto(month)
    },

    /* After a booking (sent or refused) every cached month may be wrong: drop them, reload `month` now */
    refresh: (month?: string) => {
      setCache({})
      if (month) fetchInto(month)
    },
  }
}

export type Availability = ReturnType<typeof useAvailability>
