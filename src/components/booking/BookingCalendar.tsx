import { useState } from 'react'
import { DayPicker } from '@daypicker/react'
import { uk } from '@daypicker/react/locale/uk'
import { it } from '@daypicker/react/locale/it'
import { enGB } from '@daypicker/react/locale/en-GB'
import '@daypicker/react/style.css'
import type { Lang } from '../../i18n/translations'
import { CLOSED_DAYS, MAX_DAYS_AHEAD, addDays } from '../../booking/schedule'

const LOCALES = { uk, it, en: enGB }

type Props = {
  lang: Lang
  label: string
  selected: Date | undefined
  onSelect: (date: Date) => void
}

/*
  Month calendar for the booking form. Loaded lazily (React.lazy in DateTimeField),
  so the library and its CSS are fetched only when a client opens the picker.
*/
export default function BookingCalendar({ lang, label, selected, onSelect }: Props) {
  /* Earliest bookable day is tomorrow; computed once when the picker is first opened */
  const [first] = useState(() => addDays(new Date(), 1))
  const last = addDays(first, MAX_DAYS_AHEAD)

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
      defaultMonth={selected ?? first}
      startMonth={first}
      endMonth={last}
      disabled={[{ before: first }, { after: last }, { dayOfWeek: CLOSED_DAYS }]}
    />
  )
}
