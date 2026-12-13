import { DayPicker } from '@daypicker/react'
import { uk } from '@daypicker/react/locale/uk'
import { it } from '@daypicker/react/locale/it'
import { enGB } from '@daypicker/react/locale/en-GB'
import '@daypicker/react/style.css'
import type { Lang } from '../../i18n/translations'
import type { MonthSlots } from '../../booking/api'
import { toDateKey } from '../../booking/schedule'

const LOCALES = { uk, it, en: enGB }

type Props = {
  lang: Lang
  label: string
  selected: Date | undefined
  onSelect: (date: Date) => void
  /* Displayed month (controlled: the parent loads its free slots) */
  month: Date
  onMonthChange: (month: Date) => void
  /* First and last month the client can page to */
  first: Date
  last: Date
  /* Free slots of the displayed month, or null while they load or after an error */
  days: MonthSlots | null
}

/*
  Month calendar for the booking form. Loaded lazily (React.lazy in DateTimeField),
  so the library and its CSS are fetched only when a client opens the picker.
  Only days with at least one free slot (from the API) can be picked.
*/
export default function BookingCalendar({ lang, label, selected, onSelect, month, onMonthChange, first, last, days }: Props) {
  return (
    <DayPicker
      mode="single"
      required
      autoFocus
      aria-label={label}
      locale={LOCALES[lang]}
      weekStartsOn={1}
      selected={selected}
      onSelect={onSelect}
      month={month}
      onMonthChange={onMonthChange}
      startMonth={first}
      endMonth={last}
      disabled={(day: Date) => !days?.[toDateKey(day)]?.length}
    />
  )
}
