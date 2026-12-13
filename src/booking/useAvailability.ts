import { useState } from 'react'
import { fetchMonthSlots, type MonthSlots, type ServiceKey } from './api'

export type MonthState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; days: MonthSlots; at: number }

/* Free slots go stale while the page stays open; reopening the calendar after this long asks again */
const FRESH_MS = 60_000

/*
  Free slots of the chosen service, month by month, as the calendar is opened and paged.
  Loading starts only from event handlers (opening the calendar, changing the month, a refused booking),
  never on mount: visitors who do not book make no requests to the API.
*/
export function useAvailability(service: ServiceKey | null) {
  const [cache, setCache] = useState<Record<string, MonthState>>({})
  const keyOf = (s: ServiceKey, month: string) => `${s}|${month}`

  const fetchInto = (s: ServiceKey, month: string) => {
    const key = keyOf(s, month)
    setCache((c) => ({ ...c, [key]: { status: 'loading' } }))
    fetchMonthSlots(s, month).then(
      (days) => setCache((c) => ({ ...c, [key]: { status: 'ready', days, at: Date.now() } })),
      () => setCache((c) => ({ ...c, [key]: { status: 'error' } })),
    )
  }

  return {
    /* State of one month (YYYY-MM) for the current service; undefined until it is asked for */
    month: (month: string): MonthState | undefined => (service ? cache[keyOf(service, month)] : undefined),

    /* Loads a month unless it is already loading or fresh; failed and stale months are asked again */
    load: (month: string) => {
      if (!service) return
      const cur = cache[keyOf(service, month)]
      if (cur?.status === 'loading') return
      if (cur?.status === 'ready' && Date.now() - cur.at < FRESH_MS) return
      fetchInto(service, month)
    },

    /* After a booking (sent or refused) every cached month may be wrong: drop them, reload `month` now */
    refresh: (month?: string) => {
      setCache({})
      if (service && month) fetchInto(service, month)
    },
  }
}

export type Availability = ReturnType<typeof useAvailability>
